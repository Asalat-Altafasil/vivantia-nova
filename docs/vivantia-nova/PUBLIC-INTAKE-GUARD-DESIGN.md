# Public Intake Guard — Design (PROPOSED, V29)

Status: **PROPOSED — not approved, not wired.** Public intake is NOT
live: `/request` remains a labelled demo that sends and stores
nothing. This document describes the pure core built in V29 and what
wiring still owes. Nothing here is a compliance, launch, or
production-protection claim.

## Why

The pieces existed separately — the PROPOSED `request` rate-limit
policy (5/hour, V18), the store adapter (V19), the bilingual intake
copy with its medical warning, and shipment validation patterns —
but nothing composed them for the public form. V29 builds that
composition pure and deliberately unwired, mirroring the V28 guarded
public-tracking core: the Wasp handler context exposes no client IP,
and keying by email/name would store personal data as an abuse key.

## What V29 built (pure, tested, unwired)

`src/logistics/publicIntake.ts` — `guardedPublicIntake(deps, input)`
with injected rate-limit store + save:

- Rate-limit attempt recorded first (malformed and honeypot
  submissions count; blocked attempts never validate or save)
  against a caller-supplied already privacy-minimised/hashed key.
  Missing/empty/non-string key or unusable clock fails closed;
  never keyed by email, name, or raw IP (the core never sees one).
- Honeypot (`website` field): filled = identical accepted outcome,
  nothing saved, no signal which check fired.
- Strict validation, bilingual field errors, values never echoed:
  name ≤120, email pattern ≤254 (lowercased), division enum,
  consent must be exactly true; optional organisation/cities ≤80–160,
  message ≤2000, phone pattern; present-but-invalid optional fields
  error rather than being silently dropped/truncated; control
  characters rejected; unknown extra fields ignored, never copied
  (no `isAdmin`/`role` smuggling into the saved request).
- Medical boundary: no medical-details field exists. A MEDICAL
  division request is coordination-only and accepted without details;
  smuggled medical fields (`medicalNotes`, `diagnosis`,
  `patientName`, `medicalRestricted`, …) are rejected with the
  bilingual medical warning, never stripped silently, never stored.
  Nothing implies clinical/hospital/pharmacy/patient-facing services.
- Save failure = generic bilingual unavailable outcome; no error
  text or submitted value leaks. Accepted outcome echoes nothing
  (no id, name, or email).
- +12 tests (suite 136/136, 19 files); strict tsc clean;
  `wasp compile` passed with the V29 overlay (Wasp 0.27/Node 26.15.1).

## Wiring still owed (mu / Stage 2 decisions)

1. **Privacy-minimised key source** — hashed IP + endpoint from the
   hosting/proxy layer (Stage 2 hosting decision), shared with the
   public-tracking guard. Until then there is no safe key.
2. **Real persistence** — where intake requests live (schema/migration
   decision; preferredLanguage migration still NOT applied),
   retention, who may read them (coordinator roles; medical-division
   requests Restricted/coordinator-only), PDPL adviser review.
3. **Spam controls beyond this core** — CAPTCHA/proof-of-work choice,
   shared rate-limit store for multi-instance, policy confirmation
   (limits in `rateLimit.ts` are PROPOSED, not measured).
4. **Facts and legal** — coordinator contact details (REQUIRED),
   privacy notice legal review, consent wording approval.
5. **Page wiring** — IntakePage honeypot field + outcome mapping
   EN/AR, e2e run (needs Postgres), screenshots.

Until all five land, `/request` stays a labelled demo and this core
stays unwired by design.
