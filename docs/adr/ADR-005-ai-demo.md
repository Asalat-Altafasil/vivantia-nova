# ADR-005 — AI demo app: remove
- Status: PROPOSED (mu approves; not approved yet)
- Date: 2026-12-23 · Owner: mu · Review date: REQUIRED
## Context
Open SaaS includes an OpenAI demo app. It has no approved VIVANTIA NOVA use case, and sending company or personal data to a third-party model without a PDPL data-flow decision (Stage 2) is not acceptable.
## Decision (proposed)
Remove the AI demo app, its routes and its API keys/config for Release 1. Any future AI feature returns via a superseding ADR: server-side abstraction only, no personal or medical data, provider/region/retention documented, mu approval before use.
## Alternatives
1. Keep behind a flag — still ships code, keys and data-flow risk; rejected.
2. Keep with abstraction now — premature without a use case.
## Consequences
Smaller surface, no accidental data egress; AI becomes a deliberate, reviewed decision later.
