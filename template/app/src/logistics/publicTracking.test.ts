import assert from "node:assert/strict";
import { test } from "node:test";
import {
  coarsePublicStatus,
  guardedPublicTracking,
  normalizePublicReference,
  type PublicTrackingRecord,
} from "./publicTracking";
import { createInMemoryRateLimitStore } from "./rateLimitStore";
import { RATE_LIMIT_POLICIES } from "./rateLimit";

const NOW = 1_800_000_000_000;
const KEY = "hashed-key-a"; // caller-minimised; never a raw IP/reference

function harness(
  records: Record<string, PublicTrackingRecord> = {},
  opts: { lookupThrows?: boolean; maxAttempts?: number } = {},
) {
  const lookedUp: string[] = [];
  const policies =
    opts.maxAttempts === undefined
      ? RATE_LIMIT_POLICIES
      : {
          ...RATE_LIMIT_POLICIES,
          track: { ...RATE_LIMIT_POLICIES.track, maxAttempts: opts.maxAttempts },
        };
  const store = createInMemoryRateLimitStore(policies);
  return {
    lookedUp,
    store,
    deps: {
      rateLimitStore: store,
      lookup: async (reference: string) => {
        lookedUp.push(reference);
        if (opts.lookupThrows) throw new Error("db down for " + reference);
        return records[reference] ?? null;
      },
    },
  };
}

test("found: coarse status + generic service label only, EN/AR", async () => {
  const h = harness({ "VN-100": { state: "IN_TRANSIT" } });
  const r = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW,
  });
  assert.deepEqual(r, {
    kind: "found",
    service: { en: "VIVANTIA NOVA service", ar: "خدمة فيفانتيا نوفا" },
    status: { en: "On its way", ar: "في الطريق" },
  });
});

test("coarse mapping hides internal stages; non-public states are null", () => {
  assert.deepEqual(coarsePublicStatus("READY"), coarsePublicStatus("ASSIGNED"));
  assert.deepEqual(coarsePublicStatus("DISPATCHED"), coarsePublicStatus("PICKED_UP"));
  assert.deepEqual(coarsePublicStatus("PICKED_UP"), coarsePublicStatus("IN_TRANSIT"));
  assert.equal(coarsePublicStatus("DRAFT")?.en, "Received");
  assert.equal(coarsePublicStatus("DELIVERED")?.ar, "تم التسليم");
  for (const s of ["EXCEPTION", "ON_HOLD", "CANCELLED", "BOGUS", "", null, 42]) {
    assert.equal(coarsePublicStatus(s), null);
  }
});

test("reference normalisation: trim + uppercase, shape enforced", async () => {
  assert.equal(normalizePublicReference("  vn-100 "), "VN-100");
  for (const bad of ["", "  ", "AB", "-VN100", "VN 100", "VN_100", "V".repeat(33), null, 42, {}]) {
    assert.equal(normalizePublicReference(bad), null);
  }
  const h = harness({ "VN-100": { state: "READY" } });
  const r = await guardedPublicTracking(h.deps, {
    reference: " vn-100",
    rateLimitKey: KEY,
    nowMs: NOW,
  });
  assert.equal(r.kind, "found");
  assert.deepEqual(h.lookedUp, ["VN-100"]);
});

test("unknown / restricted / malformed / non-public collapse identically", async () => {
  const h = harness({
    "VN-MED": { state: "IN_TRANSIT", isMedicalRestricted: true },
    "VN-EXC": { state: "EXCEPTION" },
    "VN-HLD": { state: "ON_HOLD" },
    "VN-CAN": { state: "CANCELLED" },
    "VN-BAD": { state: "NOT_A_STATE" },
  });
  const outcomes = [];
  for (const reference of ["VN-UNKNOWN", "VN-MED", "!!bad!!", "", "VN-EXC", "VN-HLD", "VN-CAN", "VN-BAD"]) {
    outcomes.push(
      await guardedPublicTracking(h.deps, { reference, rateLimitKey: KEY, nowMs: NOW }),
    );
  }
  for (const o of outcomes) assert.deepEqual(o, outcomes[0]);
  assert.equal(outcomes[0].kind, "not_found");
  // Malformed input never reaches the lookup.
  assert.ok(!h.lookedUp.includes("!!BAD!!"));
  const json = JSON.stringify(outcomes[0]);
  assert.doesNotMatch(json, /medical|restricted|VN-MED/i);
  if (outcomes[0].kind === "not_found") {
    assert.match(outcomes[0].message.ar, /[؀-ۿ]/);
    assert.match(outcomes[0].message.en, /contact the coordinator/);
  }
});

test("extra record fields never leak into a found outcome", async () => {
  const row = {
    state: "DELIVERED",
    isMedicalRestricted: false,
    division: "MEDICAL",
    originCity: "SecretOrigin",
    destinationAddress: "SecretAddress",
    contactName: "SecretName",
    medicalNotes: "SecretNotes",
  } as PublicTrackingRecord;
  const h = harness({ "VN-200": row });
  const r = await guardedPublicTracking(h.deps, {
    reference: "VN-200",
    rateLimitKey: KEY,
    nowMs: NOW,
  });
  assert.equal(r.kind, "found");
  const json = JSON.stringify(r);
  for (const secret of ["MEDICAL", "SecretOrigin", "SecretAddress", "SecretName", "SecretNotes", "VN-200"]) {
    assert.ok(!json.includes(secret), `leaked ${secret}`);
  }
});

test("blocked after policy limit: generic bilingual, retry-after, no lookup", async () => {
  const h = harness({ "VN-100": { state: "READY" } }, { maxAttempts: 3 });
  for (let i = 0; i < 3; i++) {
    const r = await guardedPublicTracking(h.deps, {
      reference: "VN-100",
      rateLimitKey: KEY,
      nowMs: NOW + i,
    });
    assert.equal(r.kind, "found");
  }
  const blocked = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW + 3,
  });
  assert.equal(blocked.kind, "blocked");
  if (blocked.kind === "blocked") {
    assert.ok(blocked.retryAfterSeconds > 0);
    assert.match(blocked.message.ar, /[؀-ۿ]/);
    assert.doesNotMatch(blocked.message.en, /VN-100|medical|shipment/i);
  }
  assert.equal(h.lookedUp.length, 3); // blocked attempt did not look up
});

test("malformed attempts count toward the limit (enumeration guard)", async () => {
  const h = harness({}, { maxAttempts: 2 });
  for (let i = 0; i < 2; i++) {
    const r = await guardedPublicTracking(h.deps, {
      reference: "!!junk!!",
      rateLimitKey: KEY,
      nowMs: NOW + i,
    });
    assert.equal(r.kind, "not_found");
  }
  const r = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW + 2,
  });
  assert.equal(r.kind, "blocked");
  assert.deepEqual(h.lookedUp, []);
});

test("missing/empty/non-string key fails closed, stores and looks up nothing", async () => {
  for (const rateLimitKey of [undefined, null, "", "   ", 42, {}]) {
    const h = harness({ "VN-100": { state: "READY" } });
    const r = await guardedPublicTracking(h.deps, {
      reference: "VN-100",
      rateLimitKey,
      nowMs: NOW,
    });
    assert.equal(r.kind, "blocked");
    assert.deepEqual(h.lookedUp, []);
    assert.equal(h.store.size(), 0);
  }
});

test("unusable clock fails closed without lookup", async () => {
  const h = harness({ "VN-100": { state: "READY" } });
  const r = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: Number.NaN,
  });
  assert.equal(r.kind, "blocked");
  assert.deepEqual(h.lookedUp, []);
});

test("lookup failure collapses to the same generic outcome, no leak", async () => {
  const h = harness({}, { lookupThrows: true });
  const failed = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW,
  });
  const h2 = harness({});
  const unknown = await guardedPublicTracking(h2.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW,
  });
  assert.deepEqual(failed, unknown);
  assert.ok(!JSON.stringify(failed).includes("db down"));
});

test("keys are isolated: one blocked key does not block another", async () => {
  const h = harness({ "VN-100": { state: "READY" } }, { maxAttempts: 1 });
  await guardedPublicTracking(h.deps, { reference: "VN-100", rateLimitKey: KEY, nowMs: NOW });
  const blocked = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: KEY,
    nowMs: NOW + 1,
  });
  assert.equal(blocked.kind, "blocked");
  const other = await guardedPublicTracking(h.deps, {
    reference: "VN-100",
    rateLimitKey: "hashed-key-b",
    nowMs: NOW + 1,
  });
  assert.equal(other.kind, "found");
});
