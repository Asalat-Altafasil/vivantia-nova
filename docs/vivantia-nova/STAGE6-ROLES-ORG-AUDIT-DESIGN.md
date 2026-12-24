# Stage 6 Design — Roles, Organizations & Audit (PROPOSED, no schema changes)

Status: PROPOSED design only, pending ADR-001..005 approval and Stage 1/2
inputs. No `schema.prisma` change is made or implied by this document.
Migration protocol when approved: inspect schema → propose migration →
explain locking/rollback → test on disposable DB → mu approval before
anything non-local.

## Model (proposed)
- Organization (the parent enterprise; single org first, multi-org not claimed)
- Division: Logistics, Medical (disabled until licensed scope verified),
  Construction, Contracts — each with `is_operating` false until verified
- Membership: user ↔ organization ↔ division(s), with role per division;
  organisation-wide grants must be representable (nullable division scope
  handled explicitly, uniqueness across NULL scope enforced)
- Role (proposed set, to validate): Owner/Admin, Coordinator,
  Medical Coordinator (Restricted), Dispatcher, Driver/Field Worker,
  Contracts Manager, Viewer/Auditor (read-only)
- AuditEvent: actor, action, entity, before/after summary, timestamp (UTC),
  approval events recorded as events (never silent edits / status alone)

## Authorization rules (proposed)
- Enforced SERVER-SIDE in every Wasp query/action; UI hiding is not security.
- Least privilege per division; cross-division reads denied by default.
- Medical information: Restricted, Medical Coordinator only; never in
  notifications, public forms, WhatsApp, or ordinary attachments.
- Admin actions require MFA (ADR-004) or the gap is documented.
- Error messages must not leak record existence across org/division scope.
- Negative tests required: user A cannot read org/division B; non-admin
  cannot call admin actions; unset scope fails closed.

## Open decision — cross-division fleet assignment (NOT decided)
Options documented for mu (guard SQL follows the choice):
1. Shared fleet: any vehicle/driver assignable to any division's shipment.
2. Division-locked: assignments only within the same division.
3. Shared with coordinator override: cross-division allowed only by a
   coordinator, with an audit event recording the override.
Until decided, no guard is implemented and none is claimed.

## Acceptance evidence owed at implementation
Reviewed migration, authorization test matrix (allowed AND denied paths),
audit coverage for sign-ins/role changes/approvals, disposable-DB test log.
