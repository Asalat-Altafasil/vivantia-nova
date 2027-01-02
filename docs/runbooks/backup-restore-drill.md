# Runbook — Backup & Restore Drill (PROPOSED, not yet performed)

Gate: no production data exists; this procedure is drilled on staging /
disposable databases first. Region/provider REQUIRED (ADR-002, PDPL map).

## Definitions to set with mu (REQUIRED, not invented here)
- RPO (max acceptable data loss): REQUIRED
- RTO (max acceptable restore time): REQUIRED
- Backup retention and legal-hold rules: REQUIRED (PDPL adviser)

## Proposed backup config
- PostgreSQL automated backups + point-in-time recovery if the provider
  supports it; encrypted at rest; access limited to named admins (MFA).
- Object storage versioning for documents; backup of bucket config/IaC.
- Backup success/failure alerting to a named owner (channel REQUIRED);
  a silent backup failure is treated as an incident.

## Restore drill procedure (perform, then record evidence)
1. Pick a restore point; record it and the drill start time (UTC).
2. Restore into a DISPOSABLE database — never over the live one.
3. Verify: schema version, row counts for key tables, a sample shipment
   lifecycle, audit events present, app boots against restored DB.
4. Record duration vs RTO, data-loss window vs RPO, defects found.
5. Destroy the disposable restore; file the drill record with date,
   operator, result. Repeat on a schedule (cadence REQUIRED).
Evidence owed: first drill record. Status today: NOT PERFORMED.
