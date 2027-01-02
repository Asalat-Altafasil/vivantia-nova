# Runbook — Secrets Management (PROPOSED)

- Secrets live only in the hosting provider's secret store / git-ignored
  `.env.server` / `.env.client` files. Never in git, prompts, docs,
  screenshots, or chat. No secret values exist in this repo today.
- Inventory (names only, values REQUIRED at setup): database URL, auth
  secrets, email provider key, storage keys, any payment keys (ADR-003:
  disabled unless online billing is real).
- Least privilege per environment; staging and production secrets differ;
  admin access MFA-protected (ADR-004).
- Rotation: on staff/role change, on suspected exposure, and on a
  schedule (cadence REQUIRED). Rotation procedure = create new, deploy,
  verify, revoke old, record in audit/decision log.
- Leak response: revoke first, then investigate; secret-scanning in CI
  (Stage 9 workflow) is a backstop, not the control.
