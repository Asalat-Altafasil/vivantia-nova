# ADR-002 — Database and hosting
- Status: PROPOSED (mu approves; not approved yet)
- Date: 2026-12-23 · Owner: mu · Review date: REQUIRED
## Context
Open SaaS uses Prisma + PostgreSQL. Saudi PDPL data-flow mapping (Stage 2) is BLOCKED on company facts and adviser review; choosing a region before that map risks a non-compliant deployment.
## Decision (proposed)
PostgreSQL 18 as the default. PostgreSQL 19 only if the chosen provider, Prisma version, required extensions and a restore drill all pass. No hosting region is chosen until the Stage 2 PDPL data-flow map is approved. No production deployment before Stages 2 and 9.
## Alternatives
1. Managed Postgres in-region — pending PDPL map and provider evidence.
2. Self-hosted Postgres — more operational burden; backup/rollback must be proven.
3. SQLite — development only; not for production.
## Consequences
Local development can proceed; any real personal data waits for Stage 2. Backup, restore drill and rollback are Stage 10 gates, not assumptions.
