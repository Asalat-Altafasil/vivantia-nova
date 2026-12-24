// Fictional demo seed tests (V16) — node:test, zero dependencies.
import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeKpis } from "./kpis";
import { searchShipments } from "./search";
import {
  DEMO_SEED_NOTICE,
  demoSeedAudit,
  demoSeedShipments,
  loadDemoSeed,
} from "./seedDemo";
import { isShipmentState } from "./shipment";

test("seed is fictional-labelled and canonical", () => {
  assert.match(DEMO_SEED_NOTICE.en, /FICTIONAL/);
  assert.ok(/[\u0600-\u06FF]/.test(DEMO_SEED_NOTICE.ar));
  for (const s of demoSeedShipments) {
    assert.match(s.reference, /^DEMO-\d{3}$/);
    assert.ok(isShipmentState(s.state), s.state);
    assert.equal(s.contactEmail, undefined);
  }
  const refs = demoSeedShipments.map((s) => s.reference);
  assert.equal(new Set(refs).size, refs.length);
});

test("medical demo row is flag-only and hidden from non-coordinators", () => {
  const medical = demoSeedShipments.filter((s) => s.medicalRestricted);
  assert.equal(medical.length, 1);
  assert.equal(medical[0]?.division, "MEDICAL");
  const asDispatcher = searchShipments(
    demoSeedShipments.map((s) => ({ ...s, createdAt: new Date(s.createdAt) })),
    {},
    "DISPATCHER",
  );
  assert.ok(!asDispatcher.some((s) => s.medicalRestricted));
  const kpis = summarizeKpis(demoSeedShipments, "OWNER_ADMIN", null);
  assert.equal(kpis.medicalExcluded, true);
  assert.equal(kpis.total, demoSeedShipments.length - 1);
});

test("loader requires explicit local-demo and loads audit", () => {
  const store = loadDemoSeed({ environment: "local-demo" });
  assert.equal(store.get("DEMO-003")?.state, "IN_TRANSIT");
  assert.equal(store.auditLog().length, demoSeedAudit.length);
  assert.throws(
    // @ts-expect-error deliberate wrong environment
    () => loadDemoSeed({ environment: "production" }),
    /local-only/,
  );
});
