import assert from "node:assert/strict";
import { test } from "node:test";
import {
  guardedPublicIntake,
  type PublicIntakeRequest,
} from "./publicIntake";
import { createInMemoryRateLimitStore } from "./rateLimitStore";
import { RATE_LIMIT_POLICIES } from "./rateLimit";

const NOW = 1_800_000_000_000;
const KEY = "hashed-key-a"; // caller-minimised; never raw IP/email/name

const VALID = {
  name: "  Sara Example  ",
  email: "Sara@Example.COM",
  division: "LOGISTICS",
  originCity: "Riyadh",
  destinationCity: "Jeddah",
  message: "Weekly pallets, please quote.",
  consent: true,
};

function harness(opts: { saveThrows?: boolean; maxAttempts?: number } = {}) {
  const saved: PublicIntakeRequest[] = [];
  const policies =
    opts.maxAttempts === undefined
      ? RATE_LIMIT_POLICIES
      : {
          ...RATE_LIMIT_POLICIES,
          request: { ...RATE_LIMIT_POLICIES.request, maxAttempts: opts.maxAttempts },
        };
  return {
    saved,
    deps: {
      rateLimitStore: createInMemoryRateLimitStore(policies),
      save: async (request: PublicIntakeRequest) => {
        if (opts.saveThrows) throw new Error("db down for " + request.email);
        saved.push(request);
        return { id: "internal-id-must-not-echo" };
      },
    },
  };
}

const input = (payload: unknown, key: unknown = KEY, nowMs = NOW) => ({
  payload,
  rateLimitKey: key,
  nowMs,
});

test("accepted: normalised request saved once, generic EN/AR outcome, nothing echoed", async () => {
  const h = harness();
  const r = await guardedPublicIntake(h.deps, input(VALID));
  assert.equal(r.kind, "accepted");
  assert.equal(h.saved.length, 1);
  assert.equal(h.saved[0].name, "Sara Example");
  assert.equal(h.saved[0].email, "sara@example.com");
  assert.equal(h.saved[0].division, "LOGISTICS");
  const text = JSON.stringify(r);
  assert.ok(!text.includes("Sara") && !text.includes("internal-id"));
  if (r.kind === "accepted") assert.ok(r.message.ar.length > 0);
});

test("medical division is coordination-only: accepted with no medical details", async () => {
  const h = harness();
  const r = await guardedPublicIntake(h.deps, input({ ...VALID, division: "MEDICAL" }));
  assert.equal(r.kind, "accepted");
  assert.equal(h.saved[0].division, "MEDICAL");
});

test("smuggled medical details are rejected, never stored or stripped silently", async () => {
  for (const extra of [
    { medicalNotes: "diagnosis text" },
    { diagnosis: "x" },
    { patientName: "x" },
    { medicalRestricted: true },
  ]) {
    const h = harness();
    const r = await guardedPublicIntake(h.deps, input({ ...VALID, ...extra }));
    assert.equal(r.kind, "invalid");
    assert.equal(h.saved.length, 0);
    if (r.kind === "invalid") {
      assert.ok(r.errors.some((e) => e.code === "MEDICAL_DETAILS_FORBIDDEN"));
      assert.ok(!JSON.stringify(r).includes("diagnosis text"));
    }
  }
});

test("honeypot: identical accepted outcome, nothing saved", async () => {
  const h = harness();
  const bot = await guardedPublicIntake(h.deps, input({ ...VALID, website: "http://spam" }));
  const human = await guardedPublicIntake(harness().deps, input(VALID));
  assert.deepEqual(bot, human);
  assert.equal(h.saved.length, 0);
});

test("blocked: rate-limit first — blocked attempt never validates or saves", async () => {
  const h = harness({ maxAttempts: 1 });
  await guardedPublicIntake(h.deps, input(VALID));
  const r = await guardedPublicIntake(h.deps, input({ garbage: true }));
  assert.equal(r.kind, "blocked");
  assert.equal(h.saved.length, 1);
  if (r.kind === "blocked") assert.ok(r.retryAfterSeconds >= 1 && r.message.ar.length > 0);
});

test("missing/empty/non-string key and bad clock fail closed, no save", async () => {
  for (const bad of ["", "   ", null, undefined, 42]) {
    const h = harness();
    const r = await guardedPublicIntake(h.deps, { payload: VALID, rateLimitKey: bad, nowMs: NOW });
    assert.equal(r.kind, "blocked");
    assert.equal(h.saved.length, 0);
  }
  const h = harness();
  assert.equal((await guardedPublicIntake(h.deps, input(VALID, KEY, Number.NaN))).kind, "blocked");
  assert.equal(h.saved.length, 0);
});

test("invalid required fields: bilingual field errors, values never echoed", async () => {
  const h = harness();
  const r = await guardedPublicIntake(h.deps, input({
    name: "", email: "not-an-email", division: "SPACE", consent: false,
  }));
  assert.equal(r.kind, "invalid");
  assert.equal(h.saved.length, 0);
  if (r.kind === "invalid") {
    assert.deepEqual(r.errors.map((e) => e.field).sort(),
      ["consent", "division", "email", "name"]);
    for (const e of r.errors) assert.ok(e.message.en && e.message.ar);
    assert.ok(!JSON.stringify(r).includes("not-an-email"));
  }
});

test("optional fields: blank stays absent, present-but-invalid errors", async () => {
  const h = harness();
  const ok = await guardedPublicIntake(h.deps, input({ ...VALID, organisation: "", phone: "" }));
  assert.equal(ok.kind, "accepted");
  assert.ok(!("organisation" in h.saved[0]) && !("phone" in h.saved[0]));

  const h2 = harness();
  const bad = await guardedPublicIntake(h2.deps, input({ ...VALID, phone: "call me!", message: "x".repeat(2001) }));
  assert.equal(bad.kind, "invalid");
  assert.equal(h2.saved.length, 0);
});

test("valid phone kept; control characters rejected", async () => {
  const h = harness();
  const r = await guardedPublicIntake(h.deps, input({ ...VALID, phone: "+966 55 000 0000" }));
  assert.equal(r.kind, "accepted");
  assert.equal(h.saved[0].phone, "+966 55 000 0000");

  const h2 = harness();
  const bad = await guardedPublicIntake(h2.deps, input({ ...VALID, name: "Sara\u0007Example" }));
  assert.equal(bad.kind, "invalid");
  assert.equal(h2.saved.length, 0);
});

test("unknown extra fields are ignored, never copied into the saved request", async () => {
  const h = harness();
  const r = await guardedPublicIntake(h.deps, input({ ...VALID, isAdmin: true, role: "OWNER_ADMIN" }));
  assert.equal(r.kind, "accepted");
  assert.ok(!("isAdmin" in h.saved[0]) && !("role" in h.saved[0]));
});

test("save failure: generic unavailable, no error text or value leaked", async () => {
  const h = harness({ saveThrows: true });
  const r = await guardedPublicIntake(h.deps, input(VALID));
  assert.equal(r.kind, "unavailable");
  const text = JSON.stringify(r);
  assert.ok(!text.includes("db down") && !text.includes("sara@example.com"));
});

test("non-object payload is invalid, not a crash; attempts still count", async () => {
  const h = harness({ maxAttempts: 1 });
  const r = await guardedPublicIntake(h.deps, input("junk"));
  assert.equal(r.kind, "invalid");
  const second = await guardedPublicIntake(h.deps, input(VALID));
  assert.equal(second.kind, "blocked");
  assert.equal(h.saved.length, 0);
});
