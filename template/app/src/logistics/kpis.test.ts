// Stage 7/8 KPI tests. node:test, fictional DEMO data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeKpis, type KpiShipment } from "./kpis";

const rows: KpiShipment[] = [
  { division: "LOGISTICS", state: "DELIVERED" },
  { division: "LOGISTICS", state: "DELIVERED" },
  { division: "LOGISTICS", state: "EXCEPTION" },
  { division: "LOGISTICS", state: "CANCELLED" },
  { division: "CONSTRUCTION", state: "IN_TRANSIT" },
  { division: "MEDICAL", state: "IN_TRANSIT", medicalRestricted: true },
  { division: "MEDICAL", state: "DELIVERED", medicalRestricted: true },
];

test("medical rows excluded for non-coordinator, incl. owner/admin", () => {
  const s = summarizeKpis(rows, "OWNER_ADMIN", null);
  assert.equal(s.total, 5);
  assert.equal(s.byDivision.MEDICAL, 0);
  assert.equal(s.medicalExcluded, true);
  assert.equal(s.byState.DELIVERED, 2);
  assert.equal(s.exceptionRate, 1 / 5);
  assert.equal(s.completionRate, 2 / 3);
});

test("medical coordinator sees restricted rows in scope", () => {
  const s = summarizeKpis(rows, "MEDICAL_COORDINATOR", "MEDICAL");
  assert.equal(s.total, 2);
  assert.equal(s.byDivision.MEDICAL, 2);
  assert.equal(s.medicalExcluded, false);
  assert.equal(s.completionRate, 1);
});

test("division scope and empty input are safe", () => {
  const s = summarizeKpis(rows, "DISPATCHER", "LOGISTICS");
  assert.equal(s.total, 4);
  assert.equal(s.byDivision.CONSTRUCTION, 0);
  const empty = summarizeKpis([], "COORDINATOR", null);
  assert.equal(empty.total, 0);
  assert.equal(empty.exceptionRate, 0);
  assert.equal(empty.completionRate, 0);
});
