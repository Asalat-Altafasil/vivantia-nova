# ADR-003 — Payments: disabled unless online billing is real
- Status: PROPOSED (mu approves; not approved yet)
- Date: 2026-12-23 · Owner: mu · Review date: REQUIRED
## Context
Open SaaS ships Stripe, Polar.sh and Lemon Squeezy billing. VIVANTIA NOVA is a planned internal-operations enterprise; no online billing model, prices or payment provider has been approved. Saudi e-invoicing (ZATCA) is simulation/test only in prior work — no live integration, VAT identity or compliance is claimed.
## Decision (proposed)
Disable/remove payment checkout, pricing pages and billing webhooks for Release 1. Re-enable only if the business actually bills online, with provider, pricing, tax and ZATCA treatment approved in a superseding ADR. Do not claim ZATCA features exist.
## Alternatives
1. Keep Stripe etc. dormant — dead code and webhook attack surface; rejected.
2. Manual invoicing outside the app — current assumption until facts exist.
## Consequences
No fake pricing/testimonials on the site; smaller security surface; billing becomes a deliberate future project, not template residue.
