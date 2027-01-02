// Stage 7 operations handler tests. node:test, fictional DEMO data.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assignShipment,
  createInMemoryStore,
  createShipment,
  transitionShipment,
  type Actor,
} from "./operations";
import type { ShipmentInput } from "./validate";

const NOW = new Date("2026-12-24T00:00:00Z");
const coordinator: Actor = { id: "demo-coord", role: "COORDINATOR", division: "LOGISTICS" };
const dispatcher: Actor = { id: "demo-disp", role: "DISPATCHER", division: "LOGISTICS" };
const driver: Actor = { id: "demo-driver", role: "DRIVER", division: "LOGISTICS" };
const medical: Actor = { id: "demo-med", role: "MEDICAL_COORDINATOR", division: "MEDICAL" };
const input: ShipmentInput = {
  reference: "DEMO-501", division: "LOGISTICS", originCity: "City A",
  destinationCity: "City B", weightKg: 80, readyDate: "2026-12-28",
};

function readyStore() {
  const store = createInMemoryStore();
  assert.equal(createShipment(store, coordinator, input, { now: NOW }).ok, true);
  assert.equal(
    transitionShipment(store, coordinator, "DEMO-501", "READY", { now: NOW }).ok,
    true,
  );
  return store;
}

test("create -> approve writes audit events, approval is not a state", () => {
  const store = readyStore();
  assert.equal(store.get("DEMO-501")?.state, "READY");
  assert.deepEqual(
    store.auditLog().map((e) => e.type),
    ["SHIPMENT_CREATED", "APPROVAL_GRANTED"],
  );
});

test("validation and duplicate reference rejected", () => {
  const store = readyStore();
  const bad = createShipment(store, coordinator, { ...input, reference: "x" }, { now: NOW });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.error.code, "VALIDATION");
  const dup = createShipment(store, coordinator, input, { now: NOW });
  assert.equal(dup.ok, false);
  if (!dup.ok) assert.equal(dup.error.code, "ALREADY_EXISTS");
});

test("driver cannot approve; invalid transition rejected", () => {
  const store = createInMemoryStore();
  createShipment(store, coordinator, input, { now: NOW });
  assert.equal(transitionShipment(store, driver, "DEMO-501", "READY", { now: NOW }).ok, false);
  const skip = transitionShipment(store, coordinator, "DEMO-501", "DELIVERED", { now: NOW });
  assert.equal(skip.ok, false);
});

test("exception requires reason and audits EXCEPTION_RAISED", () => {
  const store = readyStore();
  assignShipment(store, dispatcher, "DEMO-501",
    { driverId: "demo-driver", resourceDivision: "LOGISTICS" },
    { now: NOW, fleetPolicy: "DIVISION_LOCKED" });
  assert.equal(
    transitionShipment(store, dispatcher, "DEMO-501", "EXCEPTION", { now: NOW }).ok,
    false,
  );
  const ok = transitionShipment(store, dispatcher, "DEMO-501", "EXCEPTION",
    { now: NOW, reason: "demo delay" });
  assert.equal(ok.ok, true);
  assert.equal(store.auditLog().at(-1)?.type, "EXCEPTION_RAISED");
});

test("fleet policy: locked rejects cross-division, shared allows, override needs coordinator", () => {
  const cross = { driverId: "demo-driver", resourceDivision: "CONSTRUCTION" as const };
  const locked = assignShipment(readyStore(), dispatcher, "DEMO-501", cross,
    { now: NOW, fleetPolicy: "DIVISION_LOCKED" });
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.error.code, "FLEET_POLICY");

  const sharedStore = readyStore();
  assert.equal(assignShipment(sharedStore, dispatcher, "DEMO-501", cross,
    { now: NOW, fleetPolicy: "SHARED" }).ok, true);

  const dispOverride = assignShipment(readyStore(), dispatcher, "DEMO-501", cross,
    { now: NOW, fleetPolicy: "COORDINATOR_OVERRIDE" });
  assert.equal(dispOverride.ok, false);

  const coordStore = readyStore();
  assert.equal(assignShipment(coordStore, coordinator, "DEMO-501", cross,
    { now: NOW, fleetPolicy: "COORDINATOR_OVERRIDE" }).ok, true);
  assert.match(coordStore.auditLog().at(-1)?.summary ?? "", /override=true/);
});

test("medical: non-coordinator rejected, medical coordinator creates, others cannot transition", () => {
  const store = createInMemoryStore();
  const medInput: ShipmentInput = {
    ...input, reference: "DEMO-502", division: "MEDICAL", medicalRestricted: true,
  };
  assert.equal(createShipment(store, coordinator, medInput, { now: NOW }).ok, false);
  assert.equal(createShipment(store, medical, medInput, { now: NOW }).ok, true);
  assert.equal(
    transitionShipment(store, coordinator, "DEMO-502", "READY", { now: NOW }).ok,
    false,
  );
  // Audit summary carries no medical details.
  assert.doesNotMatch(store.auditLog()[0].summary, /diagnosis|patient|treatment/i);
});

test("cross-division actor fails closed; unknown reference NOT_FOUND", () => {
  const store = readyStore();
  const other: Actor = { id: "demo-x", role: "COORDINATOR", division: "CONTRACTS" };
  assert.equal(
    transitionShipment(store, other, "DEMO-501", "ON_HOLD",
      { now: NOW, reason: "demo" }).ok,
    false,
  );
  const missing = transitionShipment(store, coordinator, "DEMO-404", "READY", { now: NOW });
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.error.code, "NOT_FOUND");
});
