# Stage 7 Design — Logistics MVP (PROPOSED, pending real dispatch interview)

Status: PROPOSED design + pure domain code. The playbook requires interviewing
mu to map the REAL dispatch workflow before building the operational flow;
that interview has not happened, so every workflow detail below is a
hypothesis to validate, not a description of how the company operates.
ONE is a planned internal platform (prototype, logistics-first, ~50–200
initial users, company vehicles and employed drivers). No GPS, live
tracking, or proof-of-delivery capability is claimed; manual status updates
only until a provider and process exist. Medical division stays disabled
until its licensed scope is verified. No real driver/customer data anywhere.

## What exists now (runnable)
`template/app/src/logistics/` — pure TypeScript, no framework/DB imports:
- `shipment.ts` — canonical states (Ultra Pack 15): DRAFT → READY →
  ASSIGNED → DISPATCHED → PICKED_UP → IN_TRANSIT → DELIVERED, plus
  EXCEPTION / ON_HOLD / CANCELLED; bilingual EN/AR labels; transition
  table; `canTransition` / `transition`; approval as an EVENT
  (`APPROVAL_GRANTED`, DRAFT → READY), never a state.
- `rbac.ts` — roles aligned with Stage 6 design; division scope fails
  closed; medical Restricted = Medical Coordinator only (admins excluded);
  per-role transition targets. Cross-division fleet assignment is
  UNDECIDED — no fleet guard is implemented or claimed.
- `audit.ts` — audit event types incl. approval and medical access;
  UTC timestamps; backdating and medical-detail summaries rejected.
- `shipment.test.ts` — node:test suite (happy path, invalid transitions,
  exception/on-hold/cancel, approval event, RBAC medical restriction,
  bilingual labels). Verified 2026-12-23: strict tsc exit 0, tests 11/11.

## Proposed workflow (to validate in interview)
1. Coordinator/dispatcher creates shipment (DRAFT) — origin, destination,
   cargo summary (no medical details), requested window.
2. Coordinator approves (audit event) → READY.
3. Dispatcher assigns vehicle + driver → ASSIGNED. (Fleet scope decision
   pending: shared / division-locked / coordinator override + audit.)
4. Dispatcher dispatches → DISPATCHED; driver confirms pickup → PICKED_UP,
   departure → IN_TRANSIT, arrival/handover → DELIVERED (manual updates).
5. Anyone operational can raise EXCEPTION with a reason code; coordinator
   resumes, holds (ON_HOLD), or cancels (CANCELLED) per transition table.
6. Every transition writes an audit event (actor, from/to, UTC timestamp)
   in the same transaction. No unauthorized backdating.
Open interview questions: who creates shipments in reality, approval
thresholds, assignment rules, exception reason codes, delivery evidence
expectations, working hours/timezone handling (store UTC, display
Asia/Riyadh), Arabic field terminology.

## Entities (proposed)
Organization, Division, Membership/Role (Stage 6), Vehicle, Driver,
Shipment, Assignment, StatusEvent/AuditEvent, Document (Stage 8).
List/create/detail/edit/archive UI with empty/loading/error states is
Stage 7 implementation work after the interview + ADR approval.

## Prisma model draft — NOT APPLIED, do not migrate from this
Illustrative only; schema changes follow the Stage 6 migration protocol
(inspect → propose → locking/rollback → disposable-DB test → mu approval).

```prisma
// DRAFT ONLY — not in schema.prisma, no migration exists.
enum ShipmentStatus {
  DRAFT READY ASSIGNED DISPATCHED PICKED_UP IN_TRANSIT DELIVERED
  EXCEPTION ON_HOLD CANCELLED
}

model Shipment {
  id          String         @id @default(uuid())
  divisionId  String
  status      ShipmentStatus @default(DRAFT)
  vehicleId   String?
  driverId    String?
  createdById String
  createdAt   DateTime       @default(now()) // UTC
  updatedAt   DateTime       @updatedAt
  // origin/destination/cargo fields: REQUIRED — define after interview.
}
```

## Acceptance evidence owed at implementation
Dispatch interview record, Playwright journey (create → delivered),
role test matrix against the real API, disposable-DB migration log.
