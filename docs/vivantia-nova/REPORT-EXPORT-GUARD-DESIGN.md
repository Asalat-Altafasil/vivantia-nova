# Report export guard — design (PROPOSED, V32, 2027-01-01)

Status: PROPOSED. Pure core built and tested; NOT wired into any
Wasp query, action, or route. Report export is NOT live: nothing
reads a database, writes a file, or serves a download because of
this layer. No compliance claim. Arabic copy needs native proof.

## What exists
`template/app/src/logistics/reportExport.ts` —
`guardedReportExport(deps, { actor, payload })` composing the
existing `reportCsv.ts` builder, `rbac.ts` access rules, and
`audit.ts` events, with injected row source and audit sink.

- Actor is server-resolved by the caller (session + DB role and
  division, never client input). The payload may carry only
  `lang` (explicit `en`/`ar`, never guessed); actorId, role,
  division, includeMedicalRestricted, scope, row-limit, or any
  other field is rejected with bilingual EN/AR errors, never
  honoured, and supplied values are never echoed.
- Export requires the rbac `export:generate` permission (Stage 8
  design: Owner/Admin, Coordinator, Contracts Manager). Roles
  without it — including Medical Coordinator, Dispatcher, Driver,
  Viewer/Auditor — receive one generic bilingual denial; the row
  source is not even read.
- Cross-division rows are excluded per rbac `can()`
  `shipment:read` semantics. Malformed stored rows (bad division,
  state, reference, driver, note, or date) are skipped silently;
  values are never echoed. A `medicalRestricted` flag that is
  present and not exactly `false` fails closed to restricted.
- Visible-row cap: 5,000 rows (`MAX_REPORT_EXPORT_ROWS`, a code
  constant, never client-set), enforced after filtering, with a
  bilingual error that states the cap but never the exact count.
- Audit before return: an `EXPORT_GENERATED` event whose summary
  carries lang / row-count / division-scope metadata only — never
  references, driver names, notes, or medical details — is
  recorded before the CSV is returned. Audit failure fails
  closed: no CSV is returned, generic bilingual unavailable.
- The CSV comes from `buildReportCsv` unchanged: formula-injection
  escaping, UTF-8 BOM, CRLF, UTC ISO dates, EN/AR headers.

## Proposed policy for mu: medical rows never export
Medical-restricted rows and MEDICAL-division rows are NEVER in an
export, for any role — including Medical Coordinator and
Owner/Admin. Rationale: export is a bulk-egress surface (a file
that leaves the system, is forwarded, and outlives access
revocation), while coordinator access to Restricted information
stays in-app under the V31 document-access guard. Exclusion is
silent and happens before counting, so neither the CSV nor the
row count nor the cap error leaks restricted volume.

This is a proposed policy, stated plainly because `reportCsv.ts`
has an `includeMedicalRestricted` override (default refuse). This
guard never passes that override, and it must not be wired to any
caller, role, or admin toggle. If mu ever wants a coordinator
export, that is a new decision requiring its own guard, audit
visibility rules, and PDPL review — not a flag flip. Note the
Medical Coordinator also lacks `export:generate` in rbac today,
so coordinator export is denied at the permission gate as well;
the silent exclusion is defence in depth if that ever changes.

`search.ts` and `kpis.ts` are deliberately not composed here:
both correctly let the Medical Coordinator see restricted rows
in-app, which is exactly what bulk export must not do.

## Wiring prerequisites (none done)
1. Mu decisions: who may export which divisions in practice,
   export retention/deletion policy, where generated files may
   be stored or sent, and whether exports are download-only or
   also emailed (never to personal mailboxes by default).
2. Stage 2 / PDPL review: personal data in exports (driver names,
   notes), lawful basis, data-residency/region for any stored
   file, and retention limits. Storage provider/region are the
   same open Stage 2 decisions as V31 documents.
3. Schema + migration for shipments/audit persistence; migration
   currently NOT applied. Emails stay bilingual pending the
   ADR-004 send-path wiring — an export must never be attached
   to email until sender identity and recipient rules are decided.
4. A Wasp action that resolves the actor server-side, scopes the
   row query to the actor, calls this core, and returns the CSV
   only to that authenticated actor; rate limiting and abuse
   controls on the route (exports are expensive and sensitive).
5. Audit persistence with the Stage 6 transaction discipline;
   export audit visibility restricted to roles with `audit:read`.

## Limits
- No download, file storage, scheduled report, or email attachment
  exists; `loadRows`/`recordAudit` are injected and unwired.
- Medical information remains Restricted and coordinator-only
  in-app, never in notifications, public forms, WhatsApp, or
  exports. ZATCA/billing remains simulation-only; an export is
  not an invoice and carries no VAT identity.
- VIVANTIA NOVA ONE remains a planned internal platform; this is
  a prototype guard, not a deployed product feature.
