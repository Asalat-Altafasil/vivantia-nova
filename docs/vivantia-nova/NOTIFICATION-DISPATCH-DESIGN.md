# Notification dispatch — design (PROPOSED, V30, 2026-12-31)

Status: PROPOSED. Pure core built and tested; NOT wired into any
Wasp action, job, or provider. Notifications are NOT live.
Sender identity/domain: REQUIRED. Provider/channel choice: Stage 2
decision for mu. No compliance claim.

## What exists
`template/app/src/logistics/notificationDispatch.ts` —
`guardedNotificationDispatch(deps, { payload })` composing the
existing `notify.ts` templates with an injected sender and an
optional injected de-duplication store.

- Medical suppression first: `medicalRestricted: true` or
  `division: "MEDICAL"` returns `{ kind: "suppressed" }` and sends
  nothing on any channel (email, in-app, WhatsApp). Medical
  information is Restricted and coordinator-only; it never enters
  a notification.
- Smuggled sensitive fields (medical notes, diagnosis, patient or
  customer name, address, phone, email, free-text body/subject,
  ...) are rejected with bilingual errors, never copied into a
  message and never echoed in an outcome.
- Runtime validation: kind, channel, reference shape (trimmed,
  upper-cased, 3–32 chars), opaque recipient id, and a valid
  canonical state for `status_changed`. Errors are EN/AR pairs.
- Language: stored `preferredLanguage` exact `en`/`ar` sends one
  language; unknown/unset/invalid sends bilingual (EN then AR),
  never a guess — same rule as the V27 email send path.
- De-duplication (optional store): key is an internal composite of
  kind/reference/state/channel/recipient. A duplicate is not
  re-sent. A dedupe-check failure fails closed (nothing sent,
  generic unavailable) so a retry cannot double-send blindly. If
  recording after a successful send fails, the outcome says
  `dedupeRecorded: false` honestly.
- Outcomes carry kind/channel/language mode only — never recipient,
  reference, subject, body, or provider response. Sender failure
  is a generic bilingual unavailable outcome with no leak.

## Wiring prerequisites (none done)
1. Mu decision: notification channels and provider(s), sender
   identity/domain (REQUIRED), and whether WhatsApp is used at all.
2. Stage 2 / PDPL review of recipient data, retention, and the
   dedupe store (shared store for multi-instance; keys contain
   recipient ids and must be treated as internal identifiers).
3. A real event source (operations actions/jobs) passing only the
   known fields above; recipient resolution server-side from the
   account record, never from client input.
4. `preferredLanguage` migration applied before stored language
   can be read (currently NOT applied; bilingual fallback stands).
5. Retry/dead-letter policy and observability that log outcome
   kinds only, never message content or recipient detail.

## Limits
- No provider is integrated; `send` is injected and unwired.
- Templates carry reference + coarse state label only, by design;
  detail stays behind sign-in in VIVANTIA NOVA ONE (planned).
- Arabic copy needs native proof.
