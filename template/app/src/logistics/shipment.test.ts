// Stage 7 domain tests. No external deps: node:test + node:assert.
// Run (from a checkout with TypeScript available):
//   tsc shipment.ts rbac.ts audit.ts index.ts shipment.test.ts \
//     --module commonjs --target es2022 --strict --outDir /tmp/logistics-test
//   node --test /tmp/logistics-test/shipment.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SHIPMENT_STATES,
  SHIPMENT_STATE_LABELS,
  canTransition,
  transition,
  approveShipment,
  InvalidTransitionError,
  isShipmentState,
} from "./shipment";
import { can, canRoleTransitionTo, hasPermission } from "./rbac";
import { createAuditEvent, isMedicalAuditEvent } from "./audit";

test("happy path DRAFT to DELIVERED", () => {
  let s = approveShipment("DRAFT");
  assert.equal(s, "READY");
  for (const next of [
    "ASSIGNED",
    "DISPATCHED",
    "PICKED_UP",
    "IN_TRANSIT",
    "DELIVERED",
  ] as const) {
    s = transition(s, next);
  }
  assert.equal(s, "DELIVERED");
});

test("'approved' is an event, not a state", () => {
  assert.equal(isShipmentState("APPROVED"), false);
  assert.equal(isShipmentState("approved"), false);
  assert.equal(SHIPMENT_STATES.length, 10);
  assert.throws(() => approveShipment("READY"), InvalidTransitionError);
  assert.throws(() => approveShipment("DELIVERED"), InvalidTransitionError);
});

test("invalid transitions are rejected", () => {
  assert.equal(canTransition("DRAFT", "DELIVERED"), false);
  assert.equal(canTransition("DRAFT", "ASSIGNED"), false); // no skipping approval
  assert.equal(canTransition("DELIVERED", "IN_TRANSIT"), false); // terminal
  assert.equal(canTransition("CANCELLED", "READY"), false); // terminal
  assert.equal(canTransition("READY", "PICKED_UP"), false);
  assert.throws(() => transition("IN_TRANSIT", "DRAFT"), InvalidTransitionError);
});

test("exception path and resume", () => {
  assert.equal(transition("IN_TRANSIT", "EXCEPTION"), "EXCEPTION");
  assert.equal(transition("EXCEPTION", "IN_TRANSIT"), "IN_TRANSIT");
  assert.equal(transition("DISPATCHED", "EXCEPTION"), "EXCEPTION");
  assert.equal(transition("EXCEPTION", "CANCELLED"), "CANCELLED");
});

test("on-hold path and resume", () => {
  assert.equal(transition("READY", "ON_HOLD"), "ON_HOLD");
  assert.equal(transition("ON_HOLD", "READY"), "READY");
  assert.equal(transition("ASSIGNED", "ON_HOLD"), "ON_HOLD");
  assert.equal(transition("ON_HOLD", "ASSIGNED"), "ASSIGNED");
});

test("cancel paths", () => {
  for (const from of ["DRAFT", "READY", "ASSIGNED", "EXCEPTION", "ON_HOLD"] as const) {
    assert.equal(canTransition(from, "CANCELLED"), true, from);
  }
  assert.equal(canTransition("PICKED_UP", "CANCELLED"), false);
  assert.equal(canTransition("DELIVERED", "CANCELLED"), false);
});

test("bilingual labels present for every state", () => {
  for (const state of SHIPMENT_STATES) {
    const label = SHIPMENT_STATE_LABELS[state];
    assert.ok(label.en.length > 0, `${state} en`);
    assert.ok(/[\u0600-\u06FF]/.test(label.ar), `${state} ar has Arabic script`);
  }
});

test("medical restriction: only Medical Coordinator", () => {
  const ctx = {
    actorDivision: "MEDICAL" as const,
    recordDivision: "MEDICAL" as const,
    medicalRestricted: true,
  };
  assert.equal(can("MEDICAL_COORDINATOR", "medical:read", ctx), true);
  assert.equal(can("MEDICAL_COORDINATOR", "medical:write", ctx), true);
  for (const role of [
    "OWNER_ADMIN",
    "COORDINATOR",
    "DISPATCHER",
    "DRIVER",
    "CONTRACTS_MANAGER",
    "VIEWER_AUDITOR",
  ] as const) {
    assert.equal(can(role, "medical:read", ctx), false, role);
    assert.equal(can(role, "shipment:read", ctx), false, `${role} restricted record`);
  }
  assert.equal(hasPermission("OWNER_ADMIN", "medical:read"), false);
});

test("division scope fails closed; org-wide grant works", () => {
  assert.equal(
    can("DISPATCHER", "shipment:assign", {
      actorDivision: "CONSTRUCTION",
      recordDivision: "LOGISTICS",
    }),
    false,
  );
  assert.equal(
    can("COORDINATOR", "shipment:approve", {
      actorDivision: null,
      recordDivision: "LOGISTICS",
    }),
    true,
  );
  assert.equal(
    can("VIEWER_AUDITOR", "shipment:transition", {
      actorDivision: null,
      recordDivision: "LOGISTICS",
    }),
    false,
  );
});

test("role transition targets", () => {
  assert.equal(canRoleTransitionTo("DRIVER", "DELIVERED"), true);
  assert.equal(canRoleTransitionTo("DRIVER", "READY"), false); // no self-approval
  assert.equal(canRoleTransitionTo("DRIVER", "CANCELLED"), false);
  assert.equal(canRoleTransitionTo("COORDINATOR", "READY"), true);
  assert.equal(canRoleTransitionTo("DISPATCHER", "DISPATCHED"), true);
  assert.equal(canRoleTransitionTo("VIEWER_AUDITOR", "EXCEPTION"), false);
  assert.equal(canRoleTransitionTo("MEDICAL_COORDINATOR", "READY"), false);
});

test("audit events: approval, medical access, backdating guard", () => {
  const now = new Date("2026-12-23T18:00:00Z");
  const approval = createAuditEvent({
    type: "APPROVAL_GRANTED",
    actorId: "user-1",
    entityType: "Shipment",
    entityId: "shp-1",
    summary: "DRAFT -> READY",
    now,
  });
  assert.equal(approval.occurredAt, "2026-12-23T18:00:00.000Z");
  assert.equal(isMedicalAuditEvent(approval), false);

  const med = createAuditEvent({
    type: "MEDICAL_RECORD_ACCESSED",
    actorId: "user-2",
    entityType: "MedicalRecord",
    entityId: "med-1",
    summary: "record opened by coordinator",
    now,
  });
  assert.equal(isMedicalAuditEvent(med), true);

  assert.throws(
    () =>
      createAuditEvent({
        type: "STATUS_CHANGED",
        actorId: "user-1",
        entityType: "Shipment",
        entityId: "shp-1",
        summary: "backdated",
        occurredAt: new Date("2026-12-20T00:00:00Z"),
        now,
      }),
    /backdating/,
  );
  assert.throws(
    () =>
      createAuditEvent({
        type: "STATUS_CHANGED",
        actorId: "user-1",
        entityType: "Shipment",
        entityId: "shp-1",
        summary: "patient diagnosis noted",
        now,
      }),
    /medical details/,
  );
});
