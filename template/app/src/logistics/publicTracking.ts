// VIVANTIA NOVA — guarded public-tracking core (Stage 8/9, PROPOSED, V28).
//
// Pure composition of the pieces that already exist: reference
// validation/normalisation, the rateLimit.ts policy via an injected
// rateLimitStore.ts store, an injected lookup, and a response mapper
// that returns ONLY a coarse status + a generic service label (EN/AR).
//
// NOT wired into operationsServer.ts publicTrackingQuery, and public
// tracking is NOT live or protected in production because of this file.
// Wiring is owed a privacy-minimised rate-limit key source: the Wasp
// handler context exposes no client IP, and keying by the reference
// would store the very identifier being protected (and let anyone lock
// a reference). The caller must supply an already-minimised/hashed key
// (e.g. hashed IP + endpoint from the hosting/proxy layer, Stage 2
// decision); this core never sees or stores a raw IP, and never uses
// the raw reference as a rate-limit key. See
// docs/vivantia-nova/PUBLIC-TRACKING-GUARD-DESIGN.md (PROPOSED).
//
// No existence leak: unknown reference, medical-restricted reference,
// malformed input, exception/on-hold/cancelled state, unrecognised
// state, and lookup failure all collapse to the SAME generic outcome.
// Medical information is Restricted and coordinator-only; nothing here
// implies clinical, hospital, pharmacy, or patient-facing services.
// The reference is never echoed back, and no division, address, name,
// or medical field can appear in an outcome — the lookup record type
// is deliberately minimal and any extra fields a caller passes are
// ignored, never copied through.

import type { RateLimitStore } from "./rateLimitStore";
import { isShipmentState, type LocalizedLabel, type ShipmentState } from "./shipment";

/** Same shape validate.ts enforces at intake: 3–32 chars, A–Z 0–9 hyphen. */
const REFERENCE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,31}$/;

/**
 * Normalise a user-typed reference (trim + uppercase) and validate its
 * shape. Returns null for anything malformed — callers must treat null
 * exactly like an unknown reference, never as a distinct error.
 */
export function normalizePublicReference(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const normalized = input.trim().toUpperCase();
  return REFERENCE_PATTERN.test(normalized) ? normalized : null;
}

/**
 * Coarse public status per canonical state — deliberately coarser than
 * SHIPMENT_STATE_LABELS so internal stages (assigned vs picked up…)
 * are not distinguishable publicly. Matches the COARSE map already in
 * operationsServer.ts; EXCEPTION / ON_HOLD / CANCELLED have no public
 * status and collapse to the generic outcome.
 */
const COARSE_PUBLIC_STATUS: Partial<Record<ShipmentState, LocalizedLabel>> = {
  DRAFT: { en: "Received", ar: "تم الاستلام" },
  READY: { en: "Preparing", ar: "قيد التحضير" },
  ASSIGNED: { en: "Preparing", ar: "قيد التحضير" },
  DISPATCHED: { en: "On its way", ar: "في الطريق" },
  PICKED_UP: { en: "On its way", ar: "في الطريق" },
  IN_TRANSIT: { en: "On its way", ar: "في الطريق" },
  DELIVERED: { en: "Delivered", ar: "تم التسليم" },
};

export function coarsePublicStatus(state: unknown): LocalizedLabel | null {
  if (!isShipmentState(state)) return null;
  return COARSE_PUBLIC_STATUS[state] ?? null;
}

/** Generic service label — never a division name. */
export const PUBLIC_TRACKING_SERVICE_LABEL: LocalizedLabel = {
  en: "VIVANTIA NOVA service",
  ar: "خدمة فيفانتيا نوفا",
};

/**
 * The one generic not-found outcome. Unknown, restricted, malformed,
 * and non-public states all return this exact shape and copy, so a
 * caller cannot tell whether a reference exists.
 */
export const PUBLIC_TRACKING_NOT_FOUND_MESSAGE: LocalizedLabel = {
  en: "We could not find that reference. Check the code and try again, or contact the coordinator.",
  ar: "لم نجد ذلك المرجع. تحقق من الرمز وحاول مجدداً، أو تواصل مع المنسق.",
};

const BLOCKED_MESSAGE: LocalizedLabel = {
  en: "Too many attempts. Please wait and try again, or contact the coordinator.",
  ar: "محاولات كثيرة جداً. يرجى الانتظار والمحاولة مجدداً، أو التواصل مع المنسق.",
};

/**
 * Minimal record the injected lookup may return. Anything else on the
 * row (division, addresses, names, medical fields…) must stay server
 * side; this core reads only these two fields and copies neither out.
 */
export interface PublicTrackingRecord {
  state: unknown;
  isMedicalRestricted?: unknown;
}

export interface PublicTrackingDeps {
  /** Injected store (rateLimitStore.ts); key must arrive minimised. */
  rateLimitStore: RateLimitStore;
  /** Injected lookup by normalised reference; null/undefined = unknown. */
  lookup: (
    reference: string,
  ) => Promise<PublicTrackingRecord | null | undefined>;
}

export interface PublicTrackingInput {
  /** Raw user input; validated/normalised here, never echoed or keyed. */
  reference: unknown;
  /**
   * Already privacy-minimised/hashed rate-limit key supplied by the
   * caller. Missing/empty/non-string fails closed (blocked, no lookup).
   */
  rateLimitKey: unknown;
  nowMs: number;
}

export type PublicTrackingOutcome =
  | { kind: "found"; service: LocalizedLabel; status: LocalizedLabel }
  | { kind: "not_found"; message: LocalizedLabel }
  | { kind: "blocked"; message: LocalizedLabel; retryAfterSeconds: number };

function blocked(retryAfterSeconds: number): PublicTrackingOutcome {
  return {
    kind: "blocked",
    message: BLOCKED_MESSAGE,
    retryAfterSeconds: Math.max(1, Math.ceil(retryAfterSeconds)),
  };
}

const NOT_FOUND: PublicTrackingOutcome = {
  kind: "not_found",
  message: PUBLIC_TRACKING_NOT_FOUND_MESSAGE,
};

/**
 * Guarded public tracking lookup.
 *
 * Order matters: the rate-limit attempt is recorded first — including
 * for malformed input, so enumeration with junk codes still counts —
 * and a blocked attempt never reaches the lookup. Only then is the
 * reference validated and looked up.
 */
export async function guardedPublicTracking(
  deps: PublicTrackingDeps,
  input: PublicTrackingInput,
): Promise<PublicTrackingOutcome> {
  // Fail closed on a missing/unusable key or clock: no key source, no
  // lookup. Never fall back to keying by the reference.
  if (typeof input.rateLimitKey !== "string" || !input.rateLimitKey.trim()) {
    return blocked(60);
  }
  if (!Number.isFinite(input.nowMs)) return blocked(60);

  const decision = deps.rateLimitStore.attempt(
    "track",
    input.rateLimitKey,
    input.nowMs,
  );
  if (!decision.allowed) return blocked(decision.retryAfterSeconds);

  const reference = normalizePublicReference(input.reference);
  if (reference === null) return NOT_FOUND;

  let record: PublicTrackingRecord | null | undefined;
  try {
    record = await deps.lookup(reference);
  } catch {
    // Lookup failure reveals nothing: same generic outcome, no error
    // text, reference, or record detail carried out.
    return NOT_FOUND;
  }
  if (!record || record.isMedicalRestricted === true) return NOT_FOUND;

  const status = coarsePublicStatus(record.state);
  if (status === null) return NOT_FOUND;
  return { kind: "found", service: PUBLIC_TRACKING_SERVICE_LABEL, status };
}
