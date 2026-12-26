// VIVANTIA NOVA — public endpoint abuse policy (Stage 9, PROPOSED).
// Pure sliding-window decision for /track and /request. No store, no
// network: caller supplies prior attempt timestamps (epoch ms) for a
// privacy-minimised key (e.g. hashed IP + endpoint; never store raw
// reference codes or medical data). Limits are PROPOSED defaults for
// mu/security review, not measured production values.

export type PublicEndpoint = "track" | "request";

export interface RateLimitPolicy {
  windowMs: number;
  maxAttempts: number;
  /** Extra penalty window after a block, ms. */
  blockMs: number;
}

export const RATE_LIMIT_POLICIES: Record<PublicEndpoint, RateLimitPolicy> = {
  // Tracking lookups: allow normal checking, slow enumeration.
  track: { windowMs: 10 * 60_000, maxAttempts: 20, blockMs: 15 * 60_000 },
  // Intake submissions: far stricter; a person submits rarely.
  request: { windowMs: 60 * 60_000, maxAttempts: 5, blockMs: 60 * 60_000 },
};

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  /** Seconds until retry; 0 when allowed. Generic — reveals no record data. */
  retryAfterSeconds: number;
  message: { en: string; ar: string };
}

const OK = { en: "OK", ar: "حسناً" };
const BLOCKED = {
  en: "Too many attempts. Please wait and try again, or contact the coordinator.",
  ar: "محاولات كثيرة جداً. يرجى الانتظار والمحاولة مجدداً، أو التواصل مع المنسق.",
};

export function checkRateLimit(
  endpoint: PublicEndpoint,
  priorAttemptsMs: readonly number[],
  nowMs: number,
  policy: RateLimitPolicy = RATE_LIMIT_POLICIES[endpoint],
): RateLimitDecision {
  const inWindow = priorAttemptsMs
    .filter((t) => t <= nowMs && nowMs - t < policy.windowMs)
    .sort((a, b) => a - b);
  if (inWindow.length < policy.maxAttempts) {
    return { allowed: true, remaining: policy.maxAttempts - inWindow.length - 1, retryAfterSeconds: 0, message: OK };
  }
  const oldest = inWindow[0];
  const retryMs = Math.max(oldest + policy.windowMs - nowMs, policy.blockMs - (nowMs - inWindow[inWindow.length - 1]));
  return {
    allowed: false,
    remaining: 0,
    retryAfterSeconds: Math.max(1, Math.ceil(retryMs / 1000)),
    message: BLOCKED,
  };
}

/** Exponential-ish backoff hint for repeated blocks (pure). */
export function blockDurationMs(endpoint: PublicEndpoint, consecutiveBlocks: number): number {
  const base = RATE_LIMIT_POLICIES[endpoint].blockMs;
  const factor = Math.min(2 ** Math.max(0, consecutiveBlocks), 8);
  return base * factor;
}
