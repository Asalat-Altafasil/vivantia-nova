# ADR-004 One-Language Email Send Path — Design (PROPOSED, V27)

Status: **PROPOSED — not approved, not wired.** Actual verify/reset
emails stay bilingual EN-then-AR until mu approves this path and the
email sender/domain. "Continue build" is not that approval.

## Problem
Wasp's built-in verify/reset send passes only the link to
`getVerificationEmailContent` / `getPasswordResetEmailContent`
(verified in generated server code), so the stored
`User.preferredLanguage` (V23, migration still NOT applied) cannot
choose one language. The one-language builders exist and are tested;
only the send path is missing.

## What V27 built (pure, tested, unwired)
`template/app/src/auth/email-and-pass/emailSendPath.ts` —
`sendAuthEmail(deps, { kind, to, link })` with injected
`lookupPreferredLanguage(email)` and `send(message)`:
- stored `en`/`ar` → one-language email via the V23 builders;
- unknown account, unset/invalid language, or lookup failure →
  bilingual fallback, email still sent, never a guess;
- result metadata is mode/lang/lookupFailed only — never the link,
  address, or stored value; sender failure throws a generic error
  with no link/address embedded;
- address normalized (trim/lowercase) for lookup; empty address or
  link is a generic programmer error, nothing sent.
Tests: `emailSendPath.test.ts`, 7 tests incl. no-leak probes.

## Wiring options for mu (ADR-004 decision)
1. **Custom actions** replacing Wasp's request-reset/signup send
   triggers, calling `sendAuthEmail` with a Prisma lookup
   (`User.preferredLanguage`) and the configured sender. Most
   control; must preserve Wasp token generation/expiry semantics.
2. **Wasp auth hooks** if the pinned Wasp version exposes a
   post-signup / pre-send hook that can read the user record —
   verify against Wasp 0.27 generated code before choosing.
3. **Keep bilingual** — zero risk, no one-language emails.

## Prerequisites before any wiring
- mu approves ADR-004 send path + email sender/provider/domain
  (REQUIRED facts; also unblocks `wasp build` Dummy-sender error).
- `preferredLanguage` migration applied (currently NOT applied;
  do not deploy schema before it runs).
- Rate limiting on request-reset/signup sends (policy + store exist
  from V18/V19, wiring owed a privacy-minimised key source).
- Mail-client render check EN + AR, images blocked (header is text;
  still verify in a real client before production sends).
- Medical information never in auth email; subjects non-sensitive
  (already enforced by the builders).
