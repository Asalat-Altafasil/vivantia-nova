# Runbook — Rollback (PROPOSED, not yet tested)

Gate: applies once staging/production exist; production changes need
mu's written approval. No deployment has happened.

## Principles
- Every release is an immutable, identifiable artefact (commit SHA).
- Database migrations use expand/contract: additive first, code tolerates
  both shapes, destructive step only after the new code is proven.
- Rollback = redeploy previous artefact; data rollback only via the
  backup/restore runbook, never ad-hoc edits.

## Procedure
1. Declare rollback (who, why, time UTC); stop new deploys.
2. Redeploy the previous known-good artefact to the affected environment.
3. If a migration shipped: confirm old code tolerates the expanded schema;
   contract step is postponed, not forced.
4. Smoke-check: sign-in, landing EN/AR, shipment list, audit write.
5. Record timeline, root cause, and follow-up; file evidence.
Evidence owed: first rollback test on staging. Status: NOT TESTED.
