import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryRateLimitStore } from "./rateLimitStore";

const NOW = 1_800_000_000_000;

test("allows up to the policy limit, then blocks generically bilingual", () => {
  const store = createInMemoryRateLimitStore();
  for (let i = 0; i < 5; i++) {
    assert.equal(store.attempt("request", "hashed-key-a", NOW + i).allowed, true);
  }
  const blocked = store.attempt("request", "hashed-key-a", NOW + 5);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.match(blocked.message.ar, /[؀-ۿ]/);
  assert.doesNotMatch(blocked.message.en, /reference|shipment|medical/i);
});

test("keys and endpoints are isolated", () => {
  const store = createInMemoryRateLimitStore();
  for (let i = 0; i < 5; i++) store.attempt("request", "key-a", NOW + i);
  assert.equal(store.attempt("request", "key-b", NOW).allowed, true);
  assert.equal(store.attempt("track", "key-a", NOW).allowed, true);
});

test("empty key fails closed and stores nothing", () => {
  const store = createInMemoryRateLimitStore();
  assert.equal(store.attempt("track", "  ", NOW).allowed, false);
  assert.equal(store.size(), 0);
});

test("attempts expire after window + block; prune drops dead keys", () => {
  const store = createInMemoryRateLimitStore();
  for (let i = 0; i < 5; i++) store.attempt("request", "key-a", NOW + i);
  assert.equal(store.attempt("request", "key-a", NOW + 10).allowed, false);
  const later = NOW + 3 * 60 * 60_000; // > 60min window + 60min block
  assert.equal(store.prune(later), 0);
  assert.equal(store.attempt("request", "key-a", later).allowed, true);
});

test("blocked attempts are recorded, extending the block", () => {
  const store = createInMemoryRateLimitStore();
  for (let i = 0; i < 5; i++) store.attempt("request", "key-a", NOW + i);
  const first = store.attempt("request", "key-a", NOW + 30 * 60_000);
  const second = store.attempt("request", "key-a", NOW + 59 * 60_000);
  assert.equal(first.allowed, false);
  assert.equal(second.allowed, false);
  assert.ok(second.retryAfterSeconds >= first.retryAfterSeconds - 29 * 60);
});

test("full store fails closed for new keys, tracked keys still decided", () => {
  const store = createInMemoryRateLimitStore(undefined, 1);
  assert.equal(store.attempt("track", "key-a", NOW).allowed, true);
  assert.equal(store.attempt("track", "key-b", NOW).allowed, false);
  assert.equal(store.attempt("track", "key-a", NOW + 1).allowed, true);
});
