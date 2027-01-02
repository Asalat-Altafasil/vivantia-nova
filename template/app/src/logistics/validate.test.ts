// Stage 7 validation tests. node:test, no external deps. Fictional DEMO input.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateShipmentInput, type ShipmentInput } from "./validate";

const NOW = new Date("2026-12-24T00:00:00Z");
const valid: ShipmentInput = {
  reference: "DEMO-401", division: "LOGISTICS", originCity: "Riyadh",
  destinationCity: "Jeddah", weightKg: 120, readyDate: "2026-12-28",
  contactEmail: "demo@example.invalid",
};
const codes = (input: ShipmentInput, role: Parameters<typeof validateShipmentInput>[1]) =>
  validateShipmentInput(input, role, NOW).errors.map((e) => e.code);

test("valid logistics input passes for coordinator", () => {
  assert.equal(validateShipmentInput(valid, "COORDINATOR", NOW).ok, true);
});

test("bad reference, division, weight, past date, email rejected bilingual", () => {
  const r = validateShipmentInput(
    { ...valid, reference: "x", division: "SPACE", weightKg: -1, readyDate: "2020-01-01", contactEmail: "nope" },
    "COORDINATOR", NOW);
  assert.deepEqual(r.errors.map((e) => e.code).sort(),
    ["DIVISION_INVALID", "EMAIL_INVALID", "READY_DATE_PAST", "REFERENCE_INVALID", "WEIGHT_INVALID"]);
  for (const e of r.errors) assert.match(e.message.ar, /[\u0600-\u06FF]/);
});

test("same origin/destination and missing cities rejected", () => {
  assert.ok(codes({ ...valid, destinationCity: "riyadh" }, "DISPATCHER").includes("SAME_CITY"));
  assert.ok(codes({ ...valid, originCity: " " }, "DISPATCHER").includes("ORIGIN_REQUIRED"));
});

test("medical fields rejected for every role except Medical Coordinator", () => {
  const input = { ...valid, medicalRestricted: true, medicalNotes: "DEMO restricted" };
  for (const role of ["OWNER_ADMIN", "COORDINATOR", "DISPATCHER", "DRIVER", "CONTRACTS_MANAGER", "VIEWER_AUDITOR"] as const) {
    assert.ok(codes(input, role).includes("MEDICAL_RESTRICTED"), role);
  }
  assert.equal(validateShipmentInput({ ...input, division: "MEDICAL" }, "MEDICAL_COORDINATOR", NOW).ok, true);
});

test("medical division rejected for non-coordinator even without notes", () => {
  assert.ok(codes({ ...valid, division: "MEDICAL" }, "COORDINATOR").includes("MEDICAL_DIVISION_RESTRICTED"));
});
