import assert from "node:assert/strict";
import { test } from "node:test";
import { blockDurationMs, checkRateLimit } from "./rateLimit";

const NOW = 1_800_000_000_000;
test("allows under limit with remaining count", () => {
  const d = checkRateLimit("track", [NOW - 1000, NOW - 2000], NOW);
  assert.equal(d.allowed, true); assert.equal(d.remaining, 17);
});
test("blocks at limit, generic bilingual message, retryAfter", () => {
  const attempts = Array.from({ length: 20 }, (_, i) => NOW - i * 1000);
  const d = checkRateLimit("track", attempts, NOW);
  assert.equal(d.allowed, false); assert.ok(d.retryAfterSeconds > 0);
  assert.match(d.message.ar, /[\u0600-\u06FF]/);
  assert.doesNotMatch(d.message.en, /DEMO|medical|shipment/i);
});
test("request stricter than track; old attempts expire", () => {
  const five = Array.from({ length: 5 }, (_, i) => NOW - i * 1000);
  assert.equal(checkRateLimit("request", five, NOW).allowed, false);
  assert.equal(checkRateLimit("track", five, NOW).allowed, true);
  const old = Array.from({ length: 30 }, () => NOW - 11 * 60_000);
  assert.equal(checkRateLimit("track", old, NOW).allowed, true);
});
test("future timestamps ignored; backoff capped", () => {
  assert.equal(checkRateLimit("request", [NOW + 999999], NOW).allowed, true);
  assert.equal(blockDurationMs("track", 0), 15 * 60_000);
  assert.equal(blockDurationMs("track", 99), 15 * 60_000 * 8);
});
