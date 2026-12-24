# Decision Log — VIVANTIA NOVA (Stage 1 draft)

Status: IN REVIEW. Template + decisions already made by mu recorded with
evidence; open questions are NOT answered here. Logistics-first is a
hypothesis only until mu decides. No app code depends on unanswered items.

## Template
| # | Date | Decision | Owner | Evidence / source | Status |
|---|---|---|---|---|---|
| D-000 | YYYY-MM-DD | … | mu | link/quote | DECIDED / OPEN |

## Recorded decisions
| # | Date | Decision | Owner | Evidence / source | Status |
|---|---|---|---|---|---|
| D-001 | 2026-12-10 | Name is VIVANTIA NOVA / فيفانتيا نوفا (working transliteration; legal Arabic form to confirm from registration document). Earlier interim spelling superseded same day. | mu | mu instruction 2026-12-10 | DECIDED (legal form OPEN) |
| D-002 | 2026-12-23 | Official logo supplied by mu (gold gradient mark on dark green #012a1c); tokens follow the logo until mu decides vs Ultra Midnight/Sand + Nexus Fold. | mu | `vivantia_nova_brand_assets.zip` | DECIDED (palette conflict OPEN) |
| D-003 | 2026-12-15 | SAIP/trademark filing work parked ("continue build and skip SAIP"); preliminary search on file, not clearance. | mu | mu instruction 2026-12-15 | DECIDED (parked) |
| D-004 | 2026-12-15/17 | VIVANTIA NOVA ONE is a planned internal platform (logistics first, ~50–200 users, web+iOS+Android, company vehicles/drivers), not a deployed product or external SaaS. | mu | master prompt / Ultra prompt | DECIDED |
| D-005 | 2026-12-23 | Build on the Open SaaS/Wasp repo `Asalat-Altafasil/vivantia-nova`, same landing structure, VIVANTIA NOVA names/logo/prompts, no task skipped; push on a branch + PR, never main. | mu | mu instruction 2026-12-23; PR #1 | DECIDED |
| D-006 | 2026-12-15 | Medical activities restricted to actual approved scope/licences; medical information Restricted, coordinator-only, never in notifications/public forms/WhatsApp. | mu | master prompt | DECIDED |

## Open questions (one at a time, mu decides)
| # | Question | Why it matters | Status |
|---|---|---|---|
| Q-001 | Which activity earns first real revenue? (Logistics-first is a hypothesis.) | Stage 1 gate; sequencing of Stages 6–8 | OPEN |
| Q-002 | Gold-on-dark-green logo palette vs Ultra Midnight/Sand — which is official? | Brand tokens, all surfaces | OPEN |
| Q-003 | Cross-division fleet: shared, division-locked, or shared with coordinator override + audit? | Stage 6/7 schema guard | OPEN |
| Q-004 | First customer segment; active vs planned status per division; launch city. | Gate 1; site claims | OPEN |
| Q-005 | Approve ADR-001..005 (Stage 3)? | Unlocks Stages 6, 9 | OPEN |
| Q-006 | Tagline "PROGRESS. CONNECTED. / نتقدم معاً" approved? | Public copy | OPEN (proposed) |

## Assumptions register (typed, not facts)
| # | Assumption | Type | Test / evidence needed |
|---|---|---|---|
| A-001 | Logistics is the first operating focus. | assumption | Q-001 answer |
| A-002 | ~50–200 initial internal users for ONE. | assumption | Stage 1/6 validation |
| A-003 | Riyadh as working location in early drafts. | assumption | Q-004 answer |
