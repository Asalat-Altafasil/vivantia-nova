# Stage 11 — Handover & Go/No-Go (current assessment: NO-GO)

Status: living handover document. Recommendation today: **NO-GO** for any
production or public launch. The build is a verified-in-parts prototype
set; the blockers below are real and none is waived by this document.

## Deliverable register (honest statuses)
| Deliverable | Status | Evidence / limit |
|---|---|---|
| Landing + Stage 5 corporate pages (standalone) | IN REVIEW | Render-verified EN/AR + mobile; placeholders REQUIRED |
| In-repo Hero/contentSections + Stage 5 Wasp pages | IN REVIEW | Isolated strict tsc passes; routes unwired (ROUTES-PATCH.md) |
| ADR-001..005 + brand tokens | IN REVIEW | All PROPOSED; mu approval owed |
| Stage 1/2 registers (decision log, company info, PDPL map) | BLOCKED - INFORMATION REQUIRED | Drafts exist; facts/decisions/adviser owed |
| Stage 6 roles/org/audit design | IN REVIEW (design only) | No schema change; fleet decision open |
| Stage 7 logistics domain code + tests | IN REVIEW | Pure TS; strict tsc + tests 11/11 (2026-12-23); no UI/API/DB yet; dispatch interview owed |
| Stage 8 documents/notifications/reports design | IN REVIEW (design only) | Pending Stage 2 provider/region decisions |
| Stage 9 CI workflow + quality plan | IN REVIEW (setup staged) | CI file not pushable by the GitHub App (workflows permission); first green run owed |
| Stage 10 runbooks | IN REVIEW (procedures only) | No deployment; restore drill + rollback test NOT performed |
| `wasp compile` | VERIFIED 2026-12-26 | Wasp 0.27 + Node 26.15.1, landed a23affc; re-passed with V19 overlay |
| Auth forms EN/AR (login/signup/reset/verify, Option B) | IN REVIEW | Custom forms on Wasp actions; e2e written not run; landed through V22 at 9e7f658 on PR #1 |
| One-language email send path (V27) | IN REVIEW (pure core, unwired) | sendAuthEmail + 7 tests, suite 113/113; wiring/sender/migration mu decisions, emails stay bilingual; landed 3202f8f on PR #1 with V26 (2026-12-31, mu's push choice) |
| Guarded public-tracking core (V28) | IN REVIEW (pure core, unwired) | guardedPublicTracking: rate-limit-first via injected store + caller-minimised key (fail closed, never keyed by reference), coarse status + generic service label EN/AR only, unknown/restricted/malformed/non-public/lookup-failure collapse identically, +11 tests suite 124/124, compile passed V28 overlay; NOT wired, public tracking NOT live/protected in production, wiring owed privacy-minimised key source (Stage 2); landed c58ce10 on PR #1 (2026-12-31, mu's push choice) |
| Guarded public-intake core (V29) | IN REVIEW (pure core, unwired) | guardedPublicIntake: rate-limit-first via injected store + caller-minimised key (fail closed, never keyed by email/name/IP), honeypot silent-drop, strict bilingual validation, medical details rejected never stored, MEDICAL coordination-only, save failure generic, +12 tests suite 136/136, compile passed V29 overlay; NOT wired, /request remains labelled demo, public intake NOT live; landed 545080e on PR #1 (2026-12-31, mu's push choice) |
| Guarded notification-dispatch core (V30) | IN REVIEW (pure core, unwired) | guardedNotificationDispatch over notify.ts: medical/MEDICAL suppressed every channel, sensitive fields rejected never echoed, en/ar one-language else bilingual fallback, dedupe fail-closed, sender failure generic, +13 tests suite 149/149, compile passed V30 overlay; NOT wired, notifications NOT live, provider/sender mu decisions REQUIRED; landed c1e08c6 on PR #1 (2027-01-01, mu's push choice) |
| Guarded document-access core (V31) | IN REVIEW (pure core, unwired) | guardedDocumentAccess over documents/rbac/audit: server-resolved actor, client actor/classification/storage fields rejected bilingually, unknown/denied-medical (admin included)/cross-division/malformed/lookup-failure collapse identically, classification recomputed (MEDICAL always Restricted, stored flag raises never lowers), audit-before-mint fail-closed, TTL clamped 900/300, +10 tests suite 159/159, compile passed V31 overlay; NOT wired, document download NOT live, no bucket, storage provider/region Stage 2 decisions; landed 66a5294 on PR #1 (2027-01-01, mu's push choice) |
| Guarded report-export core (V32) | IN REVIEW (pure core, unwired) | guardedReportExport over reportCsv/rbac/audit: server-resolved actor, payload lang-only (client actor/role/division/includeMedicalRestricted rejected bilingually), export:generate required (Medical Coordinator denied, no row read), medical-restricted + MEDICAL rows never exported for any role incl. admin (silent exclusion before counting, proposed policy for mu), cross-division excluded, malformed rows skipped, cap 5000 after filtering, EXPORT_GENERATED audit (lang/rows/scope only) before return, audit failure fail-closed, +14 tests suite 173/173, compile passed V32 overlay; NOT wired, report export NOT live, retention/PDPL/storage decisions mu/Stage 2; staged locally, not pushed (landed through V31 at 66a5294) |
| Shared EN/AR language preference (V22) | IN REVIEW | One app-wide store, device-persisted, ?lang= wins; landed 9e7f658 |
| Account stored language + one-language emails (V23) | IN REVIEW | User.preferredLanguage in schema, migration NOT applied (do not deploy schema before it runs); signup stores UI language server-validated; one-language verify/reset/invite builders tested EN/AR/bilingual, tests 95/95, compile passed V23 overlay; Wasp-wired sends stay bilingual (Wasp passes only the link — one-language send path owed, ADR-004); Settings account-saving action built in V24 (landed c02b070); e2e written not run; landed e44ff5a on PR #1 |
| Settings language saves to account (V24) | IN REVIEW | updateMyPreferredLanguage: authenticated, own account only, strict en/ar/null, client-supplied id rejected; Settings status EN/AR beside radios, failed save never claimed; tests 98/98, compile passed V24 overlay; migration still unapplied (save fails honestly until it runs), emails stay bilingual pending ADR-004 send path; e2e written not run; landed c02b070 on PR #1 |
| Account language on login (V25) | IN REVIEW | AccountLanguageSync at app root applies User.preferredLanguage once per login/session restore; precedence ?lang= > account > device > English, in-session toggles never fought, URL not rewritten; tests 101/101, compile passed V25 overlay; migration still unapplied (device choice stands until it runs), emails stay bilingual pending ADR-004 send path; e2e written not run; landed f7e3c7a on PR #1 (2026-12-31) |
| Account language shown + clearable in Settings (V26) | IN REVIEW | Settings shows stored account language (useAuth, strict en/ar else "not set", never guessed) and Clear account language calls updateMyPreferredLanguage({language: null}) — bilingual account emails, device language unchanged, copy EN+AR; disabled when not set/in flight; clearing/cleared/could-not-clear status aria-live, failed clear never claimed, latest action wins (shared seq guard); display updates only on confirmed success; tests 106/106; compile passed V26 overlay (Wasp 0.27/Node 26.15.1); migration still unapplied (reads may show not-set, saves/clears may fail honestly), emails stay bilingual pending ADR-004 send path, one-language emails not claimed; e2e written not run; landed 3202f8f on PR #1 with V27 (2026-12-31, mu's push choice) |
| Full `wasp build` | BLOCKED - INFORMATION REQUIRED | Dummy email sender only; mu decides real sender/provider |

## ADR index
ADR-001 stack (Wasp) · ADR-002 database/hosting (PG18, no region before
PDPL map) · ADR-003 payments (disabled unless online billing real; no
ZATCA claim) · ADR-004 auth (email + MFA admins) · ADR-005 AI demo
(remove). All in `docs/adr/`, all PROPOSED.

## Compliance applicability register (determined, not implied)
| Regime | Applicability | Status |
|---|---|---|
| PDPL (SDAIA) | Expected to apply once personal data is processed; exact duties for the actual entity REQUIRED | Draft flow map only; qualified Saudi adviser review owed; no compliance claimed |
| NCA controls | Applicability depends on entity/sector classification: REQUIRED determination | Not assessed; no claim |
| ZATCA e-invoicing | Applies only if/when the entity is VAT-registered and in scope: REQUIRED determination | Simulation/design only; no live Fatoora connection, no VAT identity claimed |
| Medical licensing | Medical activity restricted to actual approved licensed scope: REQUIRED evidence | Division disabled; no clinical/hospital/pharmacy service implied |
| Trademark (SAIP) | Filing decision parked by mu | Earlier exact-name search is not clearance; adviser owed before launch |

## Go/No-Go checklist
- [ ] ADRs approved by mu
- [ ] Palette decision (logo gold/green vs Ultra Midnight/Sand)
- [ ] First-revenue activity + Gate 1 decisions answered
- [ ] Company facts supplied (CR, licences, contacts) — register filled
- [ ] PDPL map reviewed by a qualified Saudi adviser; region chosen after
- [ ] Full Wasp build green locally/CI; routes wired; CI file added + green
- [ ] Dispatch workflow interview done; Stage 7 UI/API built + Playwright journey
- [ ] Restore drill performed with evidence; rollback tested on staging
- [ ] Penetration test before any external users
- [ ] Privacy/Terms legal review completed; Arabic copy native-proofed
- [ ] No unproven claims anywhere (GPS/POD, licences, clients, metrics)

## Recommendation
NO-GO for production/public launch until every box above is evidenced.
GO for continued branch development and review (PR #1), which is where
the work stands. Next unlocks, in order: mu approves ADRs + palette,
answers first-revenue question, supplies company facts, and someone runs
`wasp install && wasp build` where the network allows it.
