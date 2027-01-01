# Playbook Stage Tracker — VIVANTIA NOVA on Open SaaS
Source: `VIVANTIA_NOVA_DeepSeek_OpenSaaS_Playbook.md` (Stages 0–11).
Status vocabulary: NOT STARTED / IN PROGRESS / IN REVIEW / APPROVED /
EXPORTED / VERIFIED / BLOCKED - INFORMATION REQUIRED.
Rule: one stage at a time, stop at each gate for mu's explicit approve.

## V32 (2027-01-01, in-stack only, staged locally, NOT pushed)
Guarded report-export core — Stage 8 composition over
reportCsv.ts + rbac.ts + audit.ts, built pure and deliberately
unwired. New `src/logistics/reportExport.ts`:
guardedReportExport with server-resolved actor + injected row
source and audit sink; payload may carry only explicit en/ar
`lang`, client actor/role/division/includeMedicalRestricted or
any other field rejected bilingually, never honoured or echoed;
export:generate permission required (Medical Coordinator denied
generically, row source not read); medical-restricted and
MEDICAL-division rows NEVER exported for any role incl.
coordinator/admin, excluded silently before counting (proposed
policy for mu in REPORT-EXPORT-GUARD-DESIGN.md — reportCsv's
includeMedicalRestricted override is never passed);
cross-division excluded per can() shipment:read, malformed
stored rows skipped silently, visible-row cap 5000 after
filtering with bilingual error; EXPORT_GENERATED audit
(lang/row-count/division-scope only, no references/driver/
notes) recorded BEFORE the CSV is returned, audit failure
fails closed. search/kpis deliberately not composed (both let
coordinator see restricted rows in-app). +14 tests (suite
173/173, 22 files). Verified: tests 173/173, strict tsc clean
(probe exit 2), `wasp compile` PASSED with V32 overlay (Wasp
0.27/Node 26.15.1). Design + wiring prerequisites in
docs/vivantia-nova/REPORT-EXPORT-GUARD-DESIGN.md (PROPOSED).
NOT wired into any query/action/route; report export NOT live.
Wiring owed mu export/retention decisions + Stage 2 PDPL/
storage-region review, schema/migration (NOT applied),
actor-resolving action, rate limits; emails stay bilingual.
Truth fix: V31 LANDED on PR #1 as 66a5294 on 2027-01-01 on mu's
explicit push choice (head verified c1e08c6 before, 66a5294
after, main untouched); earlier "staged, NOT pushed" notes
under V31 below are history, superseded by this entry.
Landed: through V31 at 66a5294 on PR #1. Staged: V32 locally —
push paths in PUSH-PATHS-V32.md; re-verify head is 66a5294
immediately before any push, raise approval only when mu
explicitly chooses push. Do not touch main.
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V31 (2027-01-01, in-stack only; landed 66a5294 on PR #1, 2027-01-01)
Guarded document-access core — Stage 8 composition over
documents.ts + rbac.ts + audit.ts, built pure and deliberately
unwired. New `src/logistics/documentAccess.ts`:
guardedDocumentAccess with server-resolved actor + injected lookup,
audit sink and signed-URL minter; client-supplied actor/role/
division/classification/storage fields rejected bilingually, never
honoured; unknown/denied (medical-Restricted for everyone except
Medical Coordinator, Owner/Admin included)/cross-division/malformed
record/lookup failure collapse to identical generic bilingual
not-found (no existence leak, values never echoed); classification
recomputed from kind, MEDICAL division always Restricted, stored
flag can raise never lower; audit event (kind/classification only,
no file name/medical details) recorded BEFORE mint, audit failure
fails closed (nothing minted); TTL clamped INTERNAL ≤900s /
RESTRICTED ≤300s, mint failure generic. +10 tests (suite 159/159,
21 files). Verified: tests 159/159, strict tsc clean (probe exit
2), `wasp compile` PASSED with V31 overlay (Wasp 0.27/Node
26.15.1). Design + wiring prerequisites in
docs/vivantia-nova/DOCUMENT-ACCESS-GUARD-DESIGN.md (PROPOSED).
NOT wired into any query/action/route; document download NOT live,
no bucket exists. Wiring owed storage provider/region (Stage 2,
PDPL first), schema/migration, actor-resolving action, rate limits.
Truth fix: V30 LANDED on PR #1 as c1e08c6 on 2027-01-01 on mu's
explicit push choice (head verified 545080e before, c1e08c6 after,
main untouched); earlier "staged, NOT pushed" notes under V30
below are history, superseded by this entry.
Landed: through V30 at c1e08c6 on PR #1. Staged: V31 locally —
push paths in PUSH-PATHS-V31.md; re-verify head is c1e08c6
immediately before any push, raise approval only when mu
explicitly chooses push. Do not touch main.
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V30 (2026-12-31, in-stack only; landed c1e08c6 on PR #1, 2027-01-01)
Guarded notification-dispatch core — Stage 8 composition over the
notify.ts templates, built pure and deliberately unwired. New
`src/logistics/notificationDispatch.ts`: guardedNotificationDispatch
with injected sender + optional dedupe store; medical-restricted or
MEDICAL-division events suppressed on every channel (incl. WhatsApp)
before anything else; smuggled sensitive fields (medical notes,
diagnosis, patient/customer name, address, free-text body/subject)
rejected bilingually, never copied or echoed; runtime validation of
kind/channel/reference/recipient/state; stored en/ar sends one
language, unknown/unset/invalid bilingual fallback, never guessed;
duplicate not re-sent, dedupe-check failure fails closed (nothing
sent), sender failure generic unavailable no leak, outcomes carry
kind/channel/language mode only. +13 tests (suite 149/149, 20
files). Verified: tests 149/149, strict tsc clean (probe exit 2),
`wasp compile` PASSED with V30 overlay (Wasp 0.27/Node 26.15.1).
Design + wiring prerequisites in
docs/vivantia-nova/NOTIFICATION-DISPATCH-DESIGN.md (PROPOSED).
NOT wired into any action/job/provider; notifications NOT live.
Wiring owed provider/channel + sender identity decisions (mu,
REQUIRED), PDPL/retention review, event source, migration.
Truth fix: V29 LANDED on PR #1 as 545080e on 2026-12-31 on mu's
explicit push choice (head verified c58ce10 before, 545080e after,
main untouched); earlier "staged, NOT pushed" notes under V29
below are history, superseded by this entry.
Landed: through V29 at 545080e on PR #1. Staged: V30 locally —
push paths in PUSH-PATHS-V30.md; re-verify head is 545080e
immediately before any push, raise approval only when mu
explicitly chooses push. Do not touch main.
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V29 (2026-12-31, in-stack only; landed 545080e on PR #1, 2026-12-31)
Guarded public-intake core — the /request counterpart to V28's
tracking guard, built pure and deliberately unwired. New
`src/logistics/publicIntake.ts`: guardedPublicIntake with injected
rate-limit store + save; rate-limit attempt recorded first
(malformed/honeypot count, blocked never validates/saves) against a
caller-supplied privacy-minimised key (fail closed, never keyed by
email/name/raw IP); honeypot returns identical accepted outcome,
nothing saved; strict bilingual field validation (values never
echoed, unknown fields ignored never copied, control chars
rejected); MEDICAL division coordination-only accepted without
details, smuggled medical fields rejected with bilingual warning,
never stored; save failure generic unavailable, no leak. +12 tests
(suite 136/136, 19 files). Verified: tests 136/136, strict tsc
clean (probe exit 2), `wasp compile` PASSED with V29 overlay
(Wasp 0.27/Node 26.15.1). Design + wiring prerequisites in
docs/vivantia-nova/PUBLIC-INTAKE-GUARD-DESIGN.md (PROPOSED).
NOT wired into IntakePage/any action; /request remains a labelled
demo, public intake NOT live. Wiring owed privacy-minimised key
source (Stage 2), persistence/retention/PDPL decisions, spam
controls, coordinator facts (REQUIRED), privacy legal review.
Truth fix: V28 LANDED on PR #1 as c58ce10 on 2026-12-31 on mu's
explicit push choice (head verified 3202f8f before, c58ce10 after,
main untouched); earlier "staged, NOT pushed" notes under V28
below are history, superseded by this entry.
Landed: through V28 at c58ce10 on PR #1. Staged: V29 locally —
push paths in PUSH-PATHS-V29.md; re-verify head is c58ce10
immediately before any push, raise approval only when mu
explicitly chooses push. Do not touch main.
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V28 (2026-12-31, in-stack only; landed c58ce10 on PR #1, 2026-12-31)
Guarded public-tracking core — the composition the rate-limit policy
(V18), store adapter (V19) and coarse-status copy were waiting for,
built pure and deliberately unwired. New
`src/logistics/publicTracking.ts`: guardedPublicTracking with
injected rateLimitStore + lookup; rate-limit attempt recorded first
(malformed input counts, blocked attempts never look up) against a
caller-supplied already privacy-minimised/hashed key — missing/
empty/non-string key or unusable clock fails closed, no fallback to
keying by the reference, core never sees a raw IP or uses the raw
reference as a key. Reference trim+uppercase, same 3-32 char shape
as validate.ts. Found = coarse status only (Received/Preparing/
On its way/Delivered EN/AR, internal stages indistinguishable) +
generic service label "VIVANTIA NOVA service / خدمة فيفانتيا نوفا";
never division/address/name/medical, reference never echoed, extra
lookup-row fields ignored. Unknown, medical-restricted, malformed,
exception/on-hold/cancelled, unrecognised state and lookup failure
all collapse to the identical generic not-found outcome (no
existence leak; medical Restricted/coordinator-only). Blocked =
generic bilingual message + retryAfterSeconds from the existing
PROPOSED policy. +11 tests (suite 124/124, 18 files). Verified:
tests 124/124, strict tsc clean on publicTracking + test (probe
exit 2), `wasp compile` PASSED with V28 overlay (Wasp 0.27/
Node 26.15.1). Design + wiring prerequisites in
docs/vivantia-nova/PUBLIC-TRACKING-GUARD-DESIGN.md (PROPOSED).
NOT wired into publicTrackingQuery/PublicTrackingPage; public
tracking is NOT live or protected in production. Wiring owed a
privacy-minimised key source (Stage 2 hosting decision), shared
store for multi-instance, policy confirmation, coordinator contact
facts (REQUIRED).
Truth fix: V26+V27 LANDED on PR #1 as 3202f8f on 2026-12-31 on mu's
explicit push choice (head verified f7e3c7a before, 3202f8f after,
main untouched); earlier "staged, NOT pushed" notes under V26/V27
below are history, superseded by this entry.
Landed: through V27 at 3202f8f on PR #1. Staged: V28 locally —
push paths in PUSH-PATHS-V28.md; re-verify head is 3202f8f
immediately before any push, raise approval only when mu
explicitly chooses push. Do not touch main.
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V27 (2026-12-31, in-stack only; landed 3202f8f on PR #1 with V26, 2026-12-31)
ADR-004 one-language email send path — pure core built, wiring still
mu's decision. New `src/auth/email-and-pass/emailSendPath.ts`:
sendAuthEmail with injected lookupPreferredLanguage + sender; stored
en/ar sends one language via the V23 builders, unknown/unset/invalid
or lookup failure falls back bilingual and still sends, result
metadata mode/lang only (never link/address/stored value), sender
failure generic with no leak. +7 tests (suite 113/113, 17 files).
Verified: tests 113/113, strict tsc clean (probe exit 2), wasp compile PASSED with V26+V27 overlay (Wasp 0.27/Node 26.15.1). Design + wiring options + prerequisites in
docs/vivantia-nova/EMAIL-SEND-PATH-DESIGN.md (PROPOSED). Actual
emails stay bilingual; sender/domain REQUIRED; migration NOT
applied; one-language emails NOT claimed to work in production.
(Historical, superseded by V28 truth fix above: at build time landed
through V25 at f7e3c7a, V26+V27 staged locally; both then landed
3202f8f on PR #1 on mu's push choice, 2026-12-31.)
Handover NO-GO; build/screenshot/CI blockers unchanged.

## V26 (2026-12-31, in-stack only; landed 3202f8f on PR #1 with V27, 2026-12-31)
Account-language chain completed in Settings — the UI gap V23–V25
left. Settings now shows the stored account language, read from the
signed-in user via useAuth (user.preferredLanguage), validated
strictly: only exact 'en'/'ar' count as set; null/undefined/invalid
display "Not set / غير مضبوطة", never guessed from the device. New
"Clear account language / مسح لغة الحساب" control calls the existing
updateMyPreferredLanguage({ language: null }) — back to unknown =
bilingual account emails — and does NOT change this device's
language (radios/UI unchanged; copy says so plainly EN+AR). Clear
is disabled when no account language is set or while a save/clear
is in flight. Status beside the control (clearing / cleared /
could-not-clear, EN+AR, aria-live); a failed clear is never claimed
as cleared. Latest action wins: the languageSaveSeq guard now
covers save and clear, so a slow earlier action cannot overwrite a
newer status or displayed account state. Displayed state updates
truthfully after a successful radio save (saved value) and after a
successful clear (not set); on failure it keeps the last known
stored value. Pure helpers in accountLanguage.ts
(accountLanguageDisplay, accountLanguageSaveOutcome,
accountLanguageClearOutcome — clear succeeds only when the returned
preferredLanguage is null; deviceLanguage modelled "unchanged").
Migration still NOT applied — reads may show not-set and
saves/clears may fail honestly until it runs; device choice stands;
account emails stay bilingual pending the ADR-004 one-language
send path. One-language emails are NOT claimed to work.
Verified: bun test logistics+auth 106/106 across 16 files (+5),
strict tsc clean on touched pure modules (probe exit 2),
`wasp compile` PASSED with V26 overlay (Wasp 0.27,
Node 26.15.1; SettingsPage/useAuth type-checked). E2E Settings account-language specs written
(test.fixme: shown/not-set, clear EN, clear AR, failed clear not
claimed), NOT RUN (Postgres + migration).
(Historical, superseded by V28 truth fix above: at build time landed
through V25 at f7e3c7a, V26 staged locally; V26+V27 then landed
3202f8f on PR #1 on mu's push choice, 2026-12-31. Do not touch main.)
Build/screenshot/CI blockers and mu decisions unchanged; handover
NO-GO.

## V25 (2026-12-30, in-stack only; landed f7e3c7a on PR #1, 2026-12-31)
Account language applied on login — the reading side V23/V24 owed.
New `src/auth/AccountLanguageSync.tsx`, mounted once at the app root
(staged `src/client/App.tsx`, additions-only +2 lines vs the repo
copy): when a signed-in user first appears (fresh login or session
restore) their stored `User.preferredLanguage` becomes the UI
language, so Arabic chosen on one device follows the account.
Precedence in pure `resolveLang` (langPreference.ts): explicit
?lang= wins (shared links), then account, then device-stored, then
English; unknown/invalid account values fall back, never guessed.
Applied once per user id — in-session toggles are never fought;
signing out resets the guard. `applyAccountLanguage` in useLang.ts
persists + syncs <html lang/dir> without rewriting the URL (login
must not add ?lang= or disturb tokens). Settings copy EN/AR now
says the account language is applied automatically on sign-in.
Migration still NOT applied — until it runs there is no stored
value to read and the device choice simply stands; account emails
stay bilingual pending the ADR-004 one-language send path.
Verified: bun test logistics+auth 101/101 across 16 files (+3
precedence tests), strict tsc clean on touched pure modules (probe
exit 2), `wasp compile` PASSED with V25 overlay (Wasp 0.27,
Node 26.15.1; App.tsx/AccountLanguageSync type-checked, AuthUser
carries preferredLanguage). E2E login-language specs written
(test.fixme, seeded user), NOT RUN (Postgres + migration).
Landed: through V24 at c02b070 on PR #1 (mu chose the push
2026-12-30); V25 itself landed f7e3c7a on 2026-12-31 on mu's push
choice (head verified c02b070 before). Push paths were in
PUSH-PATHS-V25.md.
Build/screenshot/CI blockers and mu decisions unchanged; handover
NO-GO.

## V24 (2026-12-30, in-stack only; landed c02b070 on PR #1, 2026-12-30)
Settings language now saves to the signed-in account — the saving
action V23 owed. New `src/auth/accountLanguageServer.ts`:
`updateMyPreferredLanguage`, authenticated only, updates always
`context.user.id` (never a client-supplied id — strict zod schema
and pure `validatePreferredLanguageUpdate` both reject extra
fields), accepts exactly 'en' | 'ar' | null (null clears back to
unknown = bilingual emails), returns the stored value. Spec in new
`src/auth/accountLanguage.wasp.ts` (entities: User only), wired in
main.wasp.ts. Settings radios apply on device immediately and save
to the account; status (saving / saved / could-not-save, EN+AR)
shows beside the radios, latest choice wins, a failed save is
never claimed — device choice still applies. Copy updated honestly:
profile values still demo/unsaved, language is the exception;
account emails remain bilingual until the ADR-004 one-language
send path is decided. Migration still NOT applied — do not deploy
this schema until it runs; saving will fail honestly until then.
Verified: bun test logistics+auth 98/98 across 16 files (+3),
strict tsc clean on touched pure modules (probe exit 2),
`wasp compile` PASSED with V24 overlay (Wasp 0.27, Node 26.15.1;
generated updateMyPreferredLanguage action/route present). E2E
settings-save spec written, NOT RUN (Postgres + migration).
Landed: through V23 at e44ff5a on PR #1 (mu chose the fresh push
2026-12-30); V24 itself landed c02b070 the same day on mu's push
choice. Push paths were in PUSH-PATHS-V24.md.
Build/screenshot/CI blockers and mu decisions unchanged; handover
NO-GO.

## V23 (2026-12-29, in-stack only; landed e44ff5a on PR #1, 2026-12-30)
Account-level stored language (the V20–V22 owed remainder, as far as
it goes without mu decisions): nullable `User.preferredLanguage`
('en'|'ar' validated in code, null = unknown) in schema.prisma —
migration NOT applied, do not deploy this schema (signup writes the
field) until it runs. Pure `src/auth/accountLanguage.ts` +6 tests:
only exact 'en'/'ar' valid, anything else unknown, never guessed;
valid stored language = one-language email, unknown = bilingual
fallback. `emails.ts` gains one-language verify/reset builders +
language-aware invite helper, exercised EN/AR/bilingual in +6 tests;
the bilingual output is byte-identical to V22. Wasp-wired verify/
reset exports stay bilingual: Wasp passes only the link (verified in
generated server code), so wiring one-language sends needs a send
path that can read the user record — owed, ADR-004 decision, not
faked. Signup now carries the current UI language into
preferredLanguage through a real `getEmailUserFields` getter
(staged `src/auth/userSignupFields.ts`, server-validated, grants
nothing; username/isAdmin still recomputed server-side). Settings
copy EN/AR updated honestly: device choice works now, new accounts
store their language, changing it in Settings does not update the
account yet (saving action + migration owed). Compile caught one
real defect: mock-user seed type required the new field — staged
`dbSeeds.ts` sets it null (seed still unwired since V19). E2E
account-language specs added (auth + ONE) — written, NOT RUN
(Postgres + migration). Verified: bun test logistics+auth 95/95
across 16 files, strict tsc exit 0 on touched pure modules (probe
exit 2), `wasp compile` PASSED with V23 overlay (Wasp 0.27,
Node 26.15.1). Landed: through V22 at 9e7f658 on PR #1 (V20+V21+V22
landed together 2026-12-29). Staged: V23 locally — push paths in
PUSH-PATHS-V23.md; re-verify head is 9e7f658 immediately before any
push, raise approval only when mu explicitly chooses push. Build/
screenshot/CI blockers and mu decisions unchanged; handover NO-GO.

## V22 (2026-12-28, in-stack only, staged behind V20+V21, NOT pushed)
Shared EN/AR language preference: one app-wide store in
`src/auth/useLang.ts` (useSyncExternalStore) replaces the per-component
state that reset the choice on every page — landing, corporate pages,
auth forms and ONE now read/toggle the same language. Pure resolution
in `src/auth/langPreference.ts` +7 tests: explicit ?lang= wins (shared
links), then the device-stored choice (localStorage
`vivantia-nova-lang`), then English; invalid values ignored. Toggling
persists, syncs <html lang/dir>, rewrites ?lang= in place preserving
other params (reset/verify tokens survive), and other tabs follow via
the storage event. PageShell's duplicate hook removed (re-exports the
shared one; compile caught the missing local binding, fixed). ONE
Settings language radios are now controlled and apply immediately;
copy updated EN/AR to say the choice is remembered on this device
while profile values stay demo/unsaved. Account-level stored language
for one-language emails still owed (Stage 6 schema). E2E persistence
specs added to vivantiaPagesTests — written, NOT RUN (Postgres).
Verified: bun test logistics+auth 83/83 across 14 files, strict tsc
exit 0 on touched modules (probe exit 2), `wasp compile` PASSED with
V20+V21+V22 overlay (Wasp 0.27, Node 26.15.1).
Landed: through V19 at 15f32d7 on PR #1. Staged: V20+V21 (one combined
13-path push prepared 2026-12-27, awaiting mu's go-ahead; two earlier
approval cards expired in restarts and execute nothing), V22 staged
behind them — push paths in PUSH-PATHS-V22.md; the combined union if
mu pushes everything at once is listed there. Build/screenshot/CI
blockers and mu decisions unchanged; handover NO-GO.

## V21 (2026-12-27, in-stack only, staged behind V20, NOT pushed)
Custom bilingual EN/AR RTL request-reset, reset-password and
email-verify pages/forms (`VivantiaRequestResetForm`,
`VivantiaResetPasswordForm`, `VivantiaVerifyEmail` in
`src/auth/VivantiaAuthForms.tsx` + staged
`src/auth/email-and-pass/{RequestPasswordResetPage,PasswordResetPage,EmailVerificationPage}.tsx`)
on Wasp's `requestPasswordReset`/`resetPassword`/`verifyEmail` client
actions — Wasp owns tokens (single-use verify guarded against double
invoke). Request-reset outcome is ALWAYS the identical generic success
copy (anti-enumeration, even on server error); reset/verify errors map
to safe localized copy, raw server text/reason never shown; missing
token handled bilingually; errors beside fields, feedback follows the
language toggle. Pure validation/mapping extended in `authForm.ts`
+6 tests. No resend-verification action exists in Wasp client auth, so
verify page offers sign-in guidance only (resend copy remains unused).
Stored user language + one-language emails still owed (Stage 6).
E2E reset/verify specs added — written, NOT RUN (Postgres).
Verified: bun test logistics+authForm 76/76 across 13 files, strict
tsc exit 0 on authForm (probe exit 2), `wasp compile` PASSED with
V20+V21 overlay (Wasp 0.27, Node 26.15.1, npm 11.21.3).
Landed: through V19 at 15f32d7 on PR #1. Staged: V20 (push approval
pending with parent; an earlier card expired in a restart and a fresh
one was re-raised 2026-12-27 — V20 not landed until verified on the
branch), V21 staged behind V20 and must push after it. Build/
screenshot/CI blockers and mu decisions unchanged; handover NO-GO.

## V20 (2026-12-26, in-stack only, staged locally, NOT pushed)
Auth-form i18n Option B implemented for login + signup: custom bilingual
EN/AR RTL forms (`src/auth/VivantiaAuthForms.tsx`) on Wasp's generated
`login`/`signup` client actions — Wasp still owns hashing, sessions,
verification/reset tokens; email-only (social configs stay commented
out, ADR-004 PROPOSED; "continue build nonstop" is not approval).
Accessible labels/focus, errors beside fields/form, error feedback
follows the language toggle, login failures always generic (no account-
existence leak), raw server error text never shown. Pure validation/
error-mapping in `src/auth/authForm.ts` + 6 tests. Compile caught a real
defect: Wasp `EmailSignupData` requires userSignupFields keys
(username/isAdmin) — passed as email/false, server getters recompute
them from the email, client values never trusted. NOT done: request-
reset/reset/verify pages still render Wasp English-default forms;
stored user language + one-language emails still owed (Stage 6 schema);
name field not collected (getEmailUserFields has no name). E2E auth
specs written (`template/e2e-tests/tests/vivantiaAuthTests.spec.ts`,
EN+AR, generic-error + toggle-after-error) — NOT RUN (needs app +
Postgres + seeded user). Verified: bun test logistics+authForm 70/70
across 13 files, strict tsc exit 0 on authForm (deliberate-failure
probe exit 2), `wasp compile` PASSED with V20 overlay (Wasp 0.27,
Node 26.15.1, npm 11.21.3). V19 landed on PR #1 at 15f32d7. Build/
screenshot/CI blockers and mu decisions unchanged; handover NO-GO.

## V19 truth update (2026-12-26) — supersedes stale claims below
LANDED on PR #1 branch `stage-04-vivantia-nova-landing`: V18 + compile
fixes at commit `a23affc` (branch head verified 2026-12-26; main
untouched, PR open not merged). `wasp compile` PASSED locally with
Wasp 0.27 + Node 26.15.1 (the template requirement; earlier failures
were Wasp 0.26.2/Node 24), logistics tests 58/58 in-stack. `wasp build`
is blocked ONLY by the Dummy email sender (mu decision: real sender/
provider). App screenshots blocked by no Postgres. CI still unverified
(ci.yml cannot be pushed by the GitHub App). ADRs, logo/palette,
first-revenue, fleet policy, company facts and email sender still
await mu — "continue" is not approval; handover remains honest NO-GO.
Historical V14–V18 paragraphs below describe their state when written
("staged, NOT pushed", "build UNVERIFIED"); V19 supersedes those claims.

V19 (2026-12-26, in-stack only, staged locally, NOT pushed): demo-leftover
audit of landing/client surfaces — staged surfaces were clean except:
(1) clone `SchemaMarkup.tsx` still rendered demo JSON-LD ("Your Open
SaaS App", fake offer) on the landing → converted staged copy
(Organization/WebSite, EN/AR names, no URL/offer/contact until real
domain/facts REQUIRED); (2) `main.wasp.ts` app name/title still
OpenSaaS/"My Open SaaS App" → VivantiaNova / VIVANTIA NOVA title;
(3) template fake-users DB seed (`seedMockUsers`) removed from db
seeds (guarded local-demo seed remains, never a db seed);
(4) dead demo-shaped `testimonials`/`examples` exports removed from
contentSections (nothing imported them; Principles/Divisions are the
real sections). Still wired clone specs (demoAiApp/payment/analytics/
admin/fileUpload) NOT removed: ADR-003/005 disable decisions are
PROPOSED for mu, and removal could break user/nav references.
Next layer: public-route rate-limit adapter
`src/logistics/rateLimitStore.ts` (in-memory attempt store over the
PROPOSED policy, fail-closed empty key/full store, blocked attempts
recorded, prune) + 6 tests — suite 64/64. NOT wired into
publicTrackingQuery: handler context exposes no client IP and keying
by reference would store the protected identifier; wire once a
privacy-minimised key source exists (Stage 2). Verified: bun test
64/64 across 12 files, strict tsc exit 0 on touched pure/schema files
(deliberate-failure probe exit 2), `wasp compile` PASSED again with
V19 files overlaid on the local copy (Wasp 0.27, Node 26.15.1,
npm 11.21.3). Screenshots/build blockers unchanged above.

## Correction (mu, 2026-12-24): same tech stack as source
Source of truth is the Open SaaS/Wasp/React/TypeScript/Tailwind/Prisma app in
`repo-push/template/app/`. Standalone HTML pages + gallery in this pack are
PREVIEW REFERENCE ONLY — no new HTML is built. V14 converted the remaining
HTML-only landing sections to React (Divisions, OneHighlight, Principles,
ContactDemo + staged LandingPage replacing demo ExamplesCarousel/AIReady/
Testimonials), staged gold/green Tailwind v4 tokens in
`src/client/Main.css` (additions-only vs clone), and staged
`src/logistics/operationsServer.ts` (Wasp action handlers, UNCOMPILED).
Tests 45/45, isolated strict tsc exit 0 with stubs.

V15 (2026-12-24, in-stack only, staged locally, NOT pushed): bilingual
FAQ/FeaturesGrid staged copies matching clone components (headings/items
from landingContent faqSection/featureItems/capabilitiesSection; clone
structure/classes kept; duplicate faqSection merged, corrupted Arabic
string fixed); staged template/app/schema.prisma = clone schema +
Organization/Division/UserRole/Shipment/AuditEvent additions ONLY
(diff: 0 lines removed) marked UNAPPLIED MIGRATION, fleet guard omitted;
src/logistics/operations.wasp.ts spec file (template convention) applied
into staged main.wasp.ts (+2 lines: import + operationsSpec in spec list);
bilingual Header/Nav staged copies (NavBar/constants/Announcement:
VIVANTIA NOVA logo+brand, Our Business/Capabilities/FAQ/Contact + ONE/
Dispatch/Driver/Settings, login/menu/aria EN/AR, announcement planned-2027
honest, no Pricing/Docs/Blog/GitHub-star demo). Imports 0 missing,
Arabic pairs 78/78 in landingContent, isolated strict tsc exit 0 with
stubs (probe exit 2), logistics tests 45/45. Wasp build still UNVERIFIED.


V16 (2026-12-24, in-stack only, staged locally, NOT pushed): bilingual
Footer staged React copy matching clone structure/classes/props (headings/
brand/note from landingContent footerContent 16/16 Arabic; footerNavigation
hrefs now wired Stage 5/ONE routes only, no demo links; contact REQUIRED);
ONE app shell src/one/OneShell.tsx+shellContent.ts following template admin
layout conventions (sidebar/NavLink active classes, mobile overlay, EN/AR
RTL; medical link Medical-Coordinator-only, audit link audit:read roles —
link hiding only, server RBAC remains the gate; ONE pages not yet wrapped
in shell); fictional demo seed src/logistics/seedDemo.ts (DEMO-001..007 +
audit, medical flag-only, loader refuses unless environment "local-demo"
explicit) + seedDemo.test.ts — suite 48/48; ENV-EXAMPLE-ADDITIONS.md
(names/REQUIRED only, no secrets: VN_FLEET_POLICY REQUIRED mu decision,
VN_EMAIL_FROM/PROVIDER REQUIRED, payments/AI/social stay unset per ADRs).
Isolated strict tsc exit 0 with stubs (probe exit 2; one real ctx type
error found+fixed), imports 0 missing. Wasp build still UNVERIFIED.

V17 (2026-12-24, in-stack only, staged locally, NOT pushed): ONE internal
pages wrapped in OneShell (dashboard/dispatch/driver/admin-audit/shipment
detail/settings + contracts/construction/medical division pages; demo role
per page until auth wiring resolves role from DB; public /track + /request
deliberately NOT wrapped); Prisma demo seed src/logistics/seedDemoPrisma.ts
guarded local-demo only (VN_DEMO_SEED_ENV + explicit option + production
refusal, structural Prisma subset, UNCOMPILED, not wired into package.json)
+ tests — suite 50/50; .env.server/.env.client example staged copies =
clone + appended VN additions only (VN_FLEET_POLICY/EMAIL/ORG REQUIRED,
demo-seed guard, payments/AI/social stay unset per ADRs, no secrets);
e2e vivantiaOneTests.spec.ts (auth gate redirects, public track/request,
authenticated shell checks fixme owed seeded user) written NOT run.
Isolated strict tsc exit 0 with stubs (probe exit 2). Wasp build UNVERIFIED.

V18 (2026-12-25, in-stack only, staged locally, NOT pushed): auth actor
resolution src/logistics/actor.ts (UserRole grants -> Actor, fail closed:
unauthenticated/no/revoked/ambiguous/unknown role-division/medical
mis-scoped all null) wired into operationsServer resolveActor (findMany +
pure resolver, 401/403); rate-limit/abuse policy src/logistics/rateLimit.ts
(pure sliding window /track 20/10min, /request 5/60min PROPOSED, generic
bilingual block message, capped backoff; no store wired); admin users/roles
prototype src/one/AdminUsersPage.tsx+adminUsersContent.ts bilingual in
OneShell, DEMO grants, actions disabled, route /admin/users authRequired
(+2 lines main.wasp.ts), shell users link OWNER_ADMIN only. Tests 58/58,
strict tsc exit 0 on new pure modules. Wasp build UNVERIFIED.

| Stage | Status | Evidence / what exists | Gate — what mu decides next |
|---|---|---|---|
| 0 Repository Audit (read-only) | IN REVIEW | Repo cloned read-only; HEAD `1d0ecd8`; app root `template/app` (`main.wasp.ts`, `schema.prisma`); Node 26.15.1; MIT licence; landing modules mapped in `../README.md`. KEEP: landing structure, auth, Prisma. ADAPT: branding/RTL/content. DISABLE (proposed): billing, AI demo, fake testimonials/pricing. REMOVE: none yet. | Approve audit + keep/adapt/disable list |
| 1 Founder Discovery & Decision Log | BLOCKED - INFORMATION REQUIRED | Draft `DECISION-LOG.md` created (template + recorded decisions D-001..006, open Q-001..006, assumptions typed); first-revenue activity still unknown, logistics-first a hypothesis only. | Answer ONE question: which activity earns first real revenue? |
| 2 Saudi Readiness & Data Flow Map | BLOCKED - INFORMATION REQUIRED | Draft `COMPANY-INFO-REGISTER.md` (all REQUIRED) + `PDPL-DATA-FLOW-MAP.md` (10 flows, proposed keep/disable, no region chosen) created; needs facts + Saudi adviser review. Not claimed compliant. | Supply CR/licence facts or approve drafting from documents mu holds |
| 3 Adaptation ADRs & Brand Tokens | IN REVIEW | `docs/adr/ADR-001..005` written (all PROPOSED, mu approves): Wasp stack, PostgreSQL 18/no region before PDPL map, payments disabled unless online billing real (no ZATCA claim), auth email+MFA/admin rules, AI demo remove. Brand tokens `docs/brand-tokens.md` + `.json` light/dark with computed WCAG ratios; deep-gold text on light failed AA (2.33:1) and was replaced by gold-text `#8a5a12` (5.42:1). Pushed to PR #1 branch (commit 906de6e). | Decide: gold-on-dark-green logo palette vs Ultra Midnight/Sand; approve ADRs |
| 4 Brand Shell, RTL & i18n | IN REVIEW | Landing shell bilingual EN/AR RTL. In-repo: Hero + contentSections + logo pushed to branch `stage-04-vivantia-nova-landing`, PR #1 open (commit 73d7191; Hero import-path fix 06bd238). Isolated strict tsc passes; `wasp compile` PASSED 2026-12-26 (Wasp 0.27/Node 26.15.1, landed a23affc); `wasp build` blocked only by Dummy email sender (mu decision); screenshots blocked by no Postgres. Bilingual auth copy source `src/auth/authContent.ts` (33 EN/AR pairs, strict tsc pass, no social-login claim per ADR-004, MFA admin note) + `EMAIL-TEMPLATES.md` (verify/reset/invite EN/AR, no sensitive subjects, medical never, alt-safe header, sender/domain REQUIRED) WIRED into staged LoginPage/SignupPage/AuthPageLayout (+useLang hook, gold/green shell, ?lang=ar/toggle; diff vs clone: shell copy only, Wasp LoginForm/SignupForm kept — their internal labels remain Wasp English defaults, custom form/i18n still owed; isolated strict tsc pass with stubs). Social finding: google/gitHub/discord configs exist in auth.wasp.ts but are COMMENTED OUT — only email enabled, no social buttons render; kept as-is, ADR-004 decision for mu (remove dormant code or approve a provider). Bilingual emails WIRED in staged `src/auth/email-and-pass/emails.ts` (verify/reset with Wasp signatures, invite helper unwired — no Wasp invite hook; EN-then-AR in one email because Wasp passes only the link, no user language; text header images-blocked-safe, non-sensitive subjects, medical never, sender/domain REQUIRED; compiled+run in isolation, not sent, no mail-client render). `AUTH-FORM-I18N-DESIGN.md` PROPOSED (custom forms on Wasp actions, Option B) — no auth replacement code. App-wide i18n routing still not done. | Review PR #1; decide email sender so `wasp build` can pass; CI green still owed |
| 5 Corporate Website Pages | IN REVIEW | Home + About, Our Business, Logistics, Medical, Construction, Contracts, Contact, Privacy, Terms built as standalone bilingual EN/AR RTL pages in the pack (render-verified EN/AR + mobile, see pack preview/). Medical page implies no licensed clinical/hospital/pharmacy services; contact form is a labelled demo sending/storing nothing; Privacy/Terms are DRAFT — LEGAL REVIEW REQUIRED. No fake pricing/testimonials/metrics. In-repo Wasp pages built in `template/app/src/landing-page/pages/` (9 pages + PageShell + bilingual pagesContent, isolated strict tsc passes, import paths verified vs clone); routes WIRED in staged `template/app/main.wasp.ts` (additions-only diff vs clone: 9 imports + 9 prerender routes, import paths verified; compile-verified 2026-12-26, landed a23affc). | Confirm launch page scope |
| 6 Roles, Organizations & Audit | IN REVIEW (design only) | `STAGE6-ROLES-ORG-AUDIT-DESIGN.md` PROPOSED (roles/org/audit, medical Restricted, fleet options undecided); no schema changes; needs Stage 1–3 approvals. | Approve Stage 3 ADRs first |
| 7 Logistics MVP | IN REVIEW (domain code) | Pure-TS domain in `template/app/src/logistics/` (canonical states, bilingual labels, transitions, approval event, RBAC medical-Restricted, audit) + `STAGE7-LOGISTICS-MVP-DESIGN.md` PROPOSED; strict tsc + node:test 11/11 verified 2026-12-23. ONE prototype dashboard UI staged `template/app/src/one/` (bilingual, PLANNED/PROTOTYPE, fictional demo shipments, canonical pipeline, medical Restricted notice; strict tsc pass) — route deliberately NOT added to main.wasp.ts (uncompiled); route patch note: add `route("OneDashboardRoute", "/one", page(OneDashboardPage), { authRequired: true })` + import only after a successful wasp build. Dispatch board prototype staged `src/one/DispatchBoardPage.tsx`+`dispatchContent.ts` (dispatcher view, fictional DEMO data, actions disabled, medical-restricted row hidden by RBAC can() — verified 8 visible/1 hidden in isolation; route NOT wired, patch note: `/dispatch` authRequired after successful build). Prisma draft `docs/vivantia-nova/PRISMA-SCHEMA-DRAFT.prisma.txt` (Organization/Division/UserRole/Shipment/AuditEvent, NOT applied, fleet guard omitted undecided, medical restricted flag; syntax eyeball only, no prisma CLI). Driver field view prototype staged `src/one/DriverFieldPage.tsx`+`driverContent.ts` (today DEMO jobs, safety checklist, one-tap disabled, exception demo, offline queue simulated labelled, medical never shown; route NOT wired, patch note `/driver` authRequired after build). Admin/audit viewer prototype staged `src/one/AdminAuditPage.tsx`+`adminContent.ts` (DEMO audit events, medical access events hidden coordinator-only; route NOT wired, `/admin/audit`). Coordinator shipment detail prototype staged `src/one/ShipmentDetailPage.tsx`+`shipmentDetailContent.ts` (canonical timeline, DEMO parties/documents/audit excerpt, exception banner, actions disabled; medical-restricted variant fields render only when RBAC can() passes for Medical Coordinator — demo role switch, server-side check owed; route NOT wired, patch note `/one/shipments/:ref` authRequired after build). Public tracking prototype staged `src/one/PublicTrackingPage.tsx`+`trackingContent.ts` (labelled demo form sends/stores nothing, coarse status + generic service label only, never addresses/names/division/medical; restricted reference returns generic contact-coordinator message; unknown-reference error EN/AR; route NOT wired, patch note `/track` public only after rate-limit/abuse controls). Search/filter util `src/logistics/search.ts` (reference text/state/division/date range, medical-restricted rows excluded unless Medical Coordinator via can(), deterministic sort) with `search.test.ts`. No API/DB/migration; real dispatch interview still needed. No GPS/POD claims. V11: ONE prototype routes WIRED in staged main.wasp.ts additions-only (+22 lines, 0 removed vs V10 staged file; internal /one /dispatch /driver /admin/audit /one/shipments/:ref + division /one/contracts /one/construction /one/medical as page(...,{authRequired:true}) prerender:false — authRequired is a page option in this template, earlier patch notes' route-option form corrected; /track public prerender:true, rate-limit adapter ready V19, wiring owed). New division coordinator prototypes Contracts/Construction/Medical (bilingual DEMO, medical coordination-only Restricted no clinical) in src/one/DivisionPrototypePage.tsx+divisionContent.ts. Validation util src/logistics/validate.ts (bilingual errors, medical fields/division rejected for non-Medical-Coordinator) + tests — suite 31/31, strict tsc exit 0 re-run V11. Compile PASSED 2026-12-26 (see V19 truth update). V12: server operations handlers src/logistics/operations.ts (pure create/transition/assign over injected store interface + in-memory reference store, RBAC+validate+audit in-handler, medical coordinator-only, fleet policy REQUIRED configurable param SHARED/DIVISION_LOCKED/COORDINATOR_OVERRIDE with no default — mu decision still open, override audited) + operations.test.ts — suite 38/38, strict tsc exit 0. Public intake prototype /request (bilingual demo sends/stores nothing, NO medical-details field/upload, medical warning) + settings/profile prototype /one/settings authRequired (demo, role/division read-only, language preference for one-language emails, MFA note) routed additions-only in staged main.wasp.ts (+4 lines vs V11). Handlers wired via operationsSpec; compile PASSED 2026-12-26; DB/migration not applied. V11+V12 pushed PR #1 (d8320e4, 40556df). V13: WASP-ACTIONS-WIRING.md design + staged operations.wasp.ts fragment (NOT applied to main.wasp.ts; auth/actor-resolution/transactional-audit rules, fleet policy still mu decision) + KPI util src/logistics/kpis.ts (state/division counts, exception/completion rates, medical excluded unless Medical Coordinator) with tests — suite 45/45, strict tsc exit 0. | Interview: map the real dispatch workflow |
| 8 Documents, Notifications & Reports | IN REVIEW (design only) | `STAGE8-DOCUMENTS-NOTIFICATIONS-REPORTS.md` PROPOSED (private bucket/signed URLs/limits/malware plan, bilingual notifications no sensitive subjects, CSV formula-injection protection, UTC, jobs retries/dead-letter). Report/notify utils built `src/logistics/reportCsv.ts` (formula-injection escaping, bilingual headers, UTC, medical rows refused) + `notify.ts` (bilingual, non-sensitive subjects, medical never notified any channel incl WhatsApp) with node:test — suite 26/26 with shipment + search tests (V10: node:test via type-stripping + bun transpile of new pages; strict tsc NOT re-run in V10 — no tsc available without install, owed with build verification). V13: documents util src/logistics/documents.ts (kind classification MEDICAL_COORDINATION=RESTRICTED coordinator-only, PDF/JPEG/PNG/WebP + 10MiB validation bilingual, signed-url TTL policy INTERNAL≤900s RESTRICTED≤300s clamped, pure — no bucket/URL exists) + tests. Depends on Stage 2 decisions (storage region, email provider). | Stage 2 decisions |
| 9 Quality, Security & Observability | IN REVIEW (setup staged) | `.github/workflows/ci.yml` written + YAML-validated (wasp install/typecheck/build/audit/secret-scan) but NOT pushable by the GitHub App (workflows permission, 403) — mu adds it manually from the pack; `QUALITY-PLAN.md` Playwright/axe EN/AR plan; Playwright specs written in `template/e2e-tests/tests/vivantiaPagesTests.spec.ts` + `vivantiaA11yTests.spec.ts` (repo convention, transpile-checked, NOT run; `@axe-core/playwright` devDep still to add); first green CI run still owed. | Approve branch work |
| 10 Deployment, Backup & Rollback | IN REVIEW (runbooks only) | `docs/runbooks/` procedures written (backup/restore drill, rollback, secrets, domain/DNS checklist); NO deployment, no region chosen (PDPL first), restore drill + rollback test NOT performed, no production approval sought or given. | Written approval only after Stages 2+9 |
| 11 Handover & Go/No-Go | IN REVIEW | `HANDOVER-GO-NOGO.md`: deliverable register, ADR index, compliance applicability register (PDPL/NCA/ZATCA determined-not-implied), Go/No-Go checklist — current recommendation NO-GO (ADRs unapproved, facts/sender/fleet REQUIRED, CI unverified; compile passed 2026-12-26). | Final gate after 0–10 |

## Next prompt (ready to run, build verification)
```text
[Next gates] Follow the Global Rules. Branch: stage-04-vivantia-nova-landing (PR #1, head 3202f8f through V27; V28 staged locally).
Compile already PASSED (2026-12-26). Remaining: mu decides email sender
(unblocks wasp build), ADRs, palette, first-revenue, fleet, company
facts; add .github/workflows/ci.yml manually for CI; screenshots need
Postgres. Report real results; do not claim a pass for anything not run.
```
