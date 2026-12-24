// Stage 7/8 search tests. node:test, no external deps. Fictional DEMO rows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { searchShipments, type SearchableShipment } from "./search";

const rows: SearchableShipment[] = [
  { reference: "DEMO-301", division: "LOGISTICS", state: "IN_TRANSIT", createdAt: new Date("2026-12-20T08:00:00Z") },
  { reference: "DEMO-302", division: "LOGISTICS", state: "READY", createdAt: new Date("2026-12-22T08:00:00Z") },
  { reference: "DEMO-303", division: "CONSTRUCTION", state: "IN_TRANSIT", createdAt: new Date("2026-12-22T08:00:00Z") },
  { reference: "DEMO-304", division: "CONTRACTS", state: "DELIVERED", createdAt: new Date("2026-12-10T08:00:00Z") },
  { reference: "DEMO-RESTRICTED", division: "MEDICAL", state: "READY", createdAt: new Date("2026-12-23T08:00:00Z"), medicalRestricted: true },
];

const refs = (list: SearchableShipment[]) => list.map((r) => r.reference);

test("medical-restricted row excluded for every role except Medical Coordinator", () => {
  for (const role of ["OWNER_ADMIN", "COORDINATOR", "DISPATCHER", "DRIVER", "CONTRACTS_MANAGER", "VIEWER_AUDITOR"] as const) {
    assert.ok(!refs(searchShipments(rows, {}, role)).includes("DEMO-RESTRICTED"), role);
  }
  assert.ok(refs(searchShipments(rows, {}, "MEDICAL_COORDINATOR")).includes("DEMO-RESTRICTED"));
});

test("text filter is a trimmed case-insensitive reference substring", () => {
  assert.deepEqual(refs(searchShipments(rows, { text: "  demo-30 " }, "COORDINATOR")), [
    "DEMO-302",
    "DEMO-303",
    "DEMO-301",
    "DEMO-304",
  ]);
  assert.deepEqual(refs(searchShipments(rows, { text: "301" }, "COORDINATOR")), ["DEMO-301"]);
});

test("state and division filters combine; empty lists mean no restriction", () => {
  assert.deepEqual(
    refs(searchShipments(rows, { states: ["IN_TRANSIT"], divisions: ["LOGISTICS"] }, "COORDINATOR")),
    ["DEMO-301"],
  );
  assert.equal(searchShipments(rows, { states: [], divisions: [] }, "COORDINATOR").length, 4);
});

test("date range bounds are inclusive on createdAt", () => {
  const from = new Date("2026-12-20T08:00:00Z");
  const to = new Date("2026-12-22T08:00:00Z");
  assert.deepEqual(refs(searchShipments(rows, { from, to }, "COORDINATOR")), [
    "DEMO-302",
    "DEMO-303",
    "DEMO-301",
  ]);
  assert.deepEqual(refs(searchShipments(rows, { from: to }, "COORDINATOR")), ["DEMO-302", "DEMO-303"]);
});

test("empty result when nothing matches", () => {
  assert.deepEqual(searchShipments(rows, { text: "NOPE" }, "COORDINATOR"), []);
  assert.deepEqual(
    searchShipments(rows, { states: ["CANCELLED"] }, "MEDICAL_COORDINATOR"),
    [],
  );
});

test("deterministic sort: newest first, reference ascending on ties, input unmutated", () => {
  const before = refs(rows);
  assert.deepEqual(refs(searchShipments(rows, {}, "COORDINATOR")), [
    "DEMO-302",
    "DEMO-303",
    "DEMO-301",
    "DEMO-304",
  ]);
  assert.deepEqual(refs(rows), before);
});

test("actor division scope denies cross-division rows", () => {
  assert.deepEqual(
    refs(searchShipments(rows, {}, "DISPATCHER", "LOGISTICS")),
    ["DEMO-302", "DEMO-301"],
  );
});

test("invalid date range rejected", () => {
  assert.throws(
    () =>
      searchShipments(
        rows,
        { from: new Date("2026-12-23T00:00:00Z"), to: new Date("2026-12-20T00:00:00Z") },
        "COORDINATOR",
      ),
    RangeError,
  );
  assert.throws(
    () => searchShipments(rows, { from: new Date("not-a-date") }, "COORDINATOR"),
    RangeError,
  );
});
