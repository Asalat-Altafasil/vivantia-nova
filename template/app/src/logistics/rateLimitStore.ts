// VIVANTIA NOVA — public-route rate-limit adapter (Stage 9, PROPOSED).
// Tested pure adapter over the rateLimit.ts policy: an in-memory,
// single-process attempt store a server handler can call before doing
// any lookup. NOT yet wired into publicTrackingQuery: the Wasp handler
// context exposes no client IP, and keying by the reference code would
// store the very identifier being protected (and let anyone lock a
// reference). Wire only once a privacy-minimised key source exists
// (e.g. hashed IP from the hosting/proxy layer; Stage 2 decision).
// Limits stay PROPOSED for mu/security review. Multi-instance
// deployments need a shared store behind this same interface.

import {
  checkRateLimit,
  RATE_LIMIT_POLICIES,
  type PublicEndpoint,
  type RateLimitDecision,
  type RateLimitPolicy,
} from "./rateLimit";

export interface RateLimitStore {
  /**
   * Record one attempt for `key` (already privacy-minimised by the
   * caller — never a raw IP, reference code, or personal data) and
   * return the policy decision for it. Fails closed on an empty key.
   */
  attempt(
    endpoint: PublicEndpoint,
    key: string,
    nowMs: number,
  ): RateLimitDecision;
  /** Drop attempts older than every policy window; returns keys kept. */
  prune(nowMs: number): number;
  /** Number of keys currently tracked (observability/tests only). */
  size(): number;
}

const BLOCKED_NO_KEY: RateLimitDecision = {
  allowed: false,
  remaining: 0,
  retryAfterSeconds: 60,
  message: {
    en: "Too many attempts. Please wait and try again, or contact the coordinator.",
    ar: "محاولات كثيرة جداً. يرجى الانتظار والمحاولة مجدداً، أو التواصل مع المنسق.",
  },
};

export function createInMemoryRateLimitStore(
  policies: Record<PublicEndpoint, RateLimitPolicy> = RATE_LIMIT_POLICIES,
  maxKeys = 10_000,
): RateLimitStore {
  const attempts = new Map<string, number[]>();
  const maxWindowMs = Math.max(
    ...Object.values(policies).map((p) => p.windowMs + p.blockMs),
  );

  function prune(nowMs: number): number {
    for (const [k, list] of attempts) {
      const kept = list.filter((t) => nowMs - t < maxWindowMs);
      if (kept.length === 0) attempts.delete(k);
      else attempts.set(k, kept);
    }
    return attempts.size;
  }

  return {
    attempt(endpoint, key, nowMs) {
      if (!key.trim()) return BLOCKED_NO_KEY; // fail closed, store nothing
      const mapKey = `${endpoint}:${key}`;
      const prior = attempts.get(mapKey) ?? [];
      const decision = checkRateLimit(endpoint, prior, nowMs, policies[endpoint]);
      // Record every attempt, allowed or blocked, so continued
      // enumeration keeps extending its own block instead of probing free.
      const next = [...prior.filter((t) => nowMs - t < maxWindowMs), nowMs];
      if (!attempts.has(mapKey) && attempts.size >= maxKeys) {
        prune(nowMs);
        if (attempts.size >= maxKeys) {
          // Store full of live keys: fail closed rather than evict a
          // tracked abuser to admit an untracked one.
          return { ...BLOCKED_NO_KEY, message: decision.message };
        }
      }
      attempts.set(mapKey, next);
      return decision;
    },
    prune,
    size: () => attempts.size,
  };
}
