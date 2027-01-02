# ADR-001 — Stack: build on Wasp for Release 1
- Status: PROPOSED (mu approves; not approved yet)
- Date: 2026-12-23 · Owner: mu · Review date: REQUIRED
## Context
The master specification names Next.js + NestJS + Prisma. The supplied base project (Asalat-Altafasil/vivantia-nova, HEAD 1d0ecd8, MIT) is Open SaaS on Wasp (React + Node + Prisma + PostgreSQL). Rebuilding on Next/Nest discards the working auth/landing/admin base; building on Wasp accepts framework conventions.
## Decision (proposed)
Build Release 1 (corporate site + internal logistics MVP, VIVANTIA NOVA ONE planned/prototype) on Wasp, keeping the specification's principles: modular monolith, server-side authorization, tests, audit. Pin the Wasp version in the repo (CLI 0.26.2 used for the 2026-12-23 build check; confirm against the clone's requirements before pinning).
## Alternatives
1. Next.js + NestJS rebuild — full control, weeks of rework, loses Open SaaS base.
2. Wasp now, exit later — keep domain logic framework-light so a later migration is possible.
3. No-code/Supabase/Lovable — not in Open SaaS; rejected unless a future ADR approves.
## Consequences
Faster Release 1; Wasp conventions and upgrade cadence apply; full `wasp install && wasp build` still unverified in sandbox (npm ECONNRESET, 2026-12-23) — verify in CI/local before merge of PR #1. Exit plan: domain/state-machine code kept in plain TypeScript modules with tests.
