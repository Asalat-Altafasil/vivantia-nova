# Public Tracking Guard — Design (PROPOSED, V28)

Status: **PROPOSED — not approved, not wired.** Public tracking is
**not** live and **not** protected in production because of this work.
The prototype page stays a labelled demo that sends and stores
nothing, and `publicTrackingQuery` in `operationsServer.ts` is
unchanged. "Continue build" is not approval to wire or launch it.

## Problem

A public reference lookup is an enumeration target: without abuse
controls, anyone can probe reference codes and learn which ones
exist. The pieces existed separately — the PROPOSED rate-limit policy
(`rateLimit.ts`, V18), the in-memory store adapter
(`rateLimitStore.ts`, V19), coarse-status copy (`trackingContent.ts`,
`operationsServer.ts`) — but nothing composed them, and the store was
deliberately left unwired: the Wasp handler context exposes no client
IP, and keying by the reference would store the very identifier being
protected (and let anyone lock a reference).

## What V28 built (pure, tested, unwired)

`template/app/src/logistics/publicTracking.ts` —
`guardedPublicTracking(deps, { reference, rateLimitKey, nowMs })` with
injected `rateLimitStore` and `lookup(reference)`:

- **Rate limit first.** Every attempt — including malformed input —
  is recorded against the caller-supplied, already
  privacy-minimised/hashed key before any lookup; a blocked attempt
  never reaches the lookup and returns the generic bilingual blocked
  message with `retryAfterSeconds` from the existing policy.
- **Fail closed.** Missing/empty/non-string key or unusable clock →
  blocked outcome, nothing stored, no lookup. There is no fallback
  to keying by the reference, ever. The core never sees a raw IP and
  never uses the raw reference as a rate-limit key.
- **Validation/normalisation.** Trim + uppercase, then the same
  3–32 character `A–Z 0–9 -` shape `validate.ts` enforces at intake.
  Malformed input collapses to the generic outcome; it is never a
  distinct error and never reaches the lookup.
- **Coarse response only.** A found reference returns only a coarse
  status (Received / Preparing / On its way / Delivered, EN/AR —
  internal stages indistinguishable) plus the generic service label
  "VIVANTIA NOVA service / خدمة فيفانتيا نوفا". Never a division,
  address, name, or medical field; the reference is not echoed; the
  lookup record type is minimal and extra row fields are ignored,
  never copied through.
- **No existence leak.** Unknown reference, medical-restricted
  reference, malformed input, exception/on-hold/cancelled state,
  unrecognised state, and lookup failure all return the **identical**
  generic outcome: "We could not find that reference… contact the
  coordinator." Medical information stays Restricted and
  coordinator-only; nothing here implies clinical, hospital,
  pharmacy, or patient-facing services.

Tests: `publicTracking.test.ts`, 11 tests incl. collapse-identity,
field-leak, blocked-never-looks-up, malformed-counts-toward-limit,
and fail-closed probes. Suite 124/124 across 18 files.

## Wiring still owed (mu / Stage 2 decision)

1. **A privacy-minimised key source.** The one real blocker: a hashed
   client identifier from the hosting/proxy layer (e.g. salted hash
   of IP + endpoint, short retention), supplied to the handler
   without storing raw IPs. Options depend on the Stage 2
   hosting decision; do not invent one in the handler.
2. **Shared store for multi-instance deployments** behind the same
   `RateLimitStore` interface (the in-memory adapter is
   single-process only), with retention/pruning per the PDPL map.
3. **Policy confirmation.** Limits in `rateLimit.ts` are PROPOSED
   defaults for mu/security review, not measured production values.
4. **Handler + UI wiring** in `publicTrackingQuery` /
   `PublicTrackingPage`, replacing the demo records, with EN/AR
   blocked/not-found states driven in both languages and e2e run
   against a real database (Postgres; specs to date are written,
   not run).
5. **Contact details** for the coordinator message are still
   REQUIRED company facts — no placeholder may ship as real.

Until all five land, no public tracking endpoint should be exposed.
