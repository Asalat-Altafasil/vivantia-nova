# Auth form i18n design — VIVANTIA NOVA / فيفانتيا نوفا (Stage 4)

Status: **Option B IMPLEMENTED for login + signup in V20** (2026-12-26,
staged, compile-verified with Wasp 0.27/Node 26.15.1; ADR-004 itself
still PROPOSED for mu). Request-reset/reset/verify pages still use
Wasp English-default forms; stored user language still owed. ADR-004
(PROPOSED): email auth baseline, MFA for admins, no social-login claim.

## Problem

The bilingual shell is wired (staged `LoginPage` / `SignupPage` /
`AuthPageLayout` + `useLang`, `?lang=ar` RTL, copy in
`src/auth/authContent.ts`, 33 EN/AR pairs). But the forms themselves are
Wasp's `LoginForm` / `SignupForm` components, whose internal labels,
placeholders, validation and error messages render in Wasp's English
defaults. An Arabic user sees an Arabic page with an English form —
exactly the half-translated-surface defect class this project keeps
catching. The same applies to `EmailVerificationPage`,
`PasswordResetPage` and `RequestPasswordResetPage` (not yet shelled).

Auth emails are now bilingual (`src/auth/email-and-pass/emails.ts`),
but Wasp's email-content functions receive only the link, so each email
carries EN then AR. One-language-per-send needs a stored user language
passed to the content function — same underlying gap: **language is not
yet a user attribute anywhere in the stack.**

## Options

### A. Keep Wasp forms, accept English internals (status quo)
- Pros: zero risk, no auth code owned, upgrades free.
- Cons: Arabic-first users (the primary audience) get a broken-feeling
  login; fails the bilingual completeness rule; support burden.
- Verdict: acceptable only until first real users; not a launch state.

### B. Custom forms on Wasp auth actions (recommended, PROPOSED)
Build our own login/signup/reset/verify forms (React, `authContent.ts`
copy, RTL, gold/green shell) that call Wasp's generated auth actions /
client APIs instead of rendering `LoginForm`/`SignupForm`. Wasp still
owns password hashing, sessions, verification and reset tokens — we own
only presentation and copy.
- Pros: full EN/AR control incl. validation/errors beside the field;
  accessible labels/focus; no fork of security-critical logic.
- Cons: we own form state, error mapping (server error → localized
  message, without leaking record existence on reset/verify), and must
  re-verify against each Wasp upgrade; needs the real build + e2e.
- Risks: mis-mapping an auth error could lock users out or leak whether
  an account exists; mitigated by generic copy already in
  `authContent.ts` and tests for wrong-password / unknown-email /
  expired-link paths in both languages.

### C. DOM/CSS relabelling of Wasp form internals
- Pros: small diff.
- Cons: brittle across Wasp versions, breaks screen-reader semantics,
  validation messages still English, untranslatable strings remain.
- Verdict: reject.

### D. Replace Wasp auth entirely (custom auth service)
- Cons: owns password storage, token expiry, brute-force defence —
  security surface ADR-001/004 deliberately avoided.
- Verdict: reject unless a future ADR supersedes ADR-004.

## Recommendation (PROPOSED, mu approves)

Option B, sequenced after the first successful `wasp install &&
wasp build`:
1. Add `language` (`en`/`ar`) to the user profile (schema change —
   Stage 6, needs ADR approval; Prisma draft not applied).
2. Custom forms for login, signup, request-reset, reset, verify,
   using `authContent.ts`; `?lang=ar` preselects, choice persists to
   profile on signup/login.
3. Pass stored language into email content → one language per send,
   retiring the combined EN+AR email.
4. E2E (Playwright/axe specs already staged, unrun): each flow EN+AR,
   wrong password, unknown email (no existence leak), expired link,
   language switch after error keeps feedback visible beside the form.
5. MFA enrolment copy for admins added to `authContent.ts` when the
   MFA mechanism is chosen (ADR-004 open detail).

## Open decisions for mu
- Approve Option B (or accept A for an internal-only first release)?
- MFA mechanism for admins (TOTP app assumed, not decided)?
- Social providers: dormant commented-out configs in `auth.wasp.ts` —
  remove, or approve one provider (ADR-004)?
- Sender name/address/domain for auth email: REQUIRED facts.

Nothing here claims clinical/medical functionality; medical
information stays Restricted/coordinator-only and never enters auth
flows, emails, or notifications.
