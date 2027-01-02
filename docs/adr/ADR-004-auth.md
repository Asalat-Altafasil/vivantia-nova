# ADR-004 — Authentication and admin access
- Status: PROPOSED (mu approves; not approved yet)
- Date: 2026-12-23 · Owner: mu · Review date: REQUIRED
## Context
Open SaaS/Wasp auth supports email and social providers. VIVANTIA NOVA ONE is internal (roughly 50–200 initial users); medical information is Restricted and coordinator-only; authorization must be server-side, never UI-only.
## Decision (proposed)
Email authentication as the baseline, with MFA required for admin accounts where the auth method supports it (document the gap if not). Social providers only if mu approves each one. Admin access: named individuals only, least privilege, all sign-ins/role changes/approvals audited (Stage 6). No shared admin accounts.
## Alternatives
1. Social-only sign-in — rejected for an internal enterprise tool.
2. SSO/SAML — revisit when an identity provider exists (REQUIRED fact).
## Consequences
Stage 6 must implement server-side checks and negative tests (user A cannot read org B; non-admin cannot call admin actions; errors do not leak record existence).
