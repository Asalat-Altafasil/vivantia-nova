# Stage 8 Design — Documents, Notifications & Reports (PROPOSED)

Status: PROPOSED design only, pending Stage 2 decisions (storage region,
email provider, processors) and ADR approval. Nothing here is configured,
connected, or claimed compliant. Medical information is Restricted and
coordinator-only: never in notifications, never over WhatsApp, never in
public forms, never as an ordinary attachment.

## Documents (proposed)
- S3-compatible private bucket (provider/region REQUIRED — no region
  before the PDPL data-flow map is adviser-reviewed). No public objects.
- Access only via short-lived signed URLs (minutes, single object),
  issued after a server-side permission check (org + division scope;
  cross-org/division access denied, existence not leaked).
- Upload controls: allow-listed types (PDF/images/office docs — final list
  REQUIRED), size limits per type, extension + MIME + magic-byte checks,
  random object keys (no user filenames in keys), malware-scan plan
  (scanner choice REQUIRED; quarantine until scanned clean).
- Every document access/download writes an audit event
  (`DOCUMENT_ACCESSED`); medical documents additionally require the
  Medical Coordinator role and `MEDICAL_RECORD_ACCESSED` audit.
- Retention/deletion rules REQUIRED (PDPL adviser input); legal hold
  process to define before real documents exist.

## Notifications (proposed)
- Bilingual EN/AR email via the chosen provider (REQUIRED; ADR-002/Stage 2).
- Subjects and bodies carry NO sensitive data: no medical details, no
  customer personal data, no document contents — a neutral reference and
  a link back into the authenticated app only.
- Transactional templates EN/AR with RTL; status names from the canonical
  bilingual labels in `src/logistics/shipment.ts`.
- No WhatsApp channel for operational/medical content. Any future channel
  needs its own decision-log entry and PDPL review.
- Delivery failures logged; bounce/complaint handling defined before launch.

## Search, reports, exports (proposed)
- Permission-filtered search: results scoped by org/division/role exactly
  as record access; medical records excluded from general search.
- Reports with defined formulas, stated freshness, and timezone rules:
  store UTC, display Asia/Riyadh; every report names its formula and
  as-of time. No invented KPIs/SLA targets — definitions REQUIRED from mu.
- Exports require the `export:generate` permission and write an
  `EXPORT_GENERATED` audit event (who, what filter, row count).
- CSV formula-injection protection: prefix cells starting with
  `=`, `+`, `-`, `@`, tab or carriage return with a single quote (and
  quote/escape per RFC 4180); test with hostile fixtures.
- Scheduled work via Wasp jobs: idempotent handlers, bounded retries with
  backoff, dead-letter handling + alerting (channel REQUIRED), job audit.

## Acceptance evidence owed at implementation
Cross-org/division file-access denied tests, export-audit test,
CSV-injection test, job failure/dead-letter alerting evidence,
notification template review EN/AR (no sensitive subjects).
