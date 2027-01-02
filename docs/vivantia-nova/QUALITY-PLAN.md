# Quality Plan — Stage 9 (draft, PROPOSED)

Status: IN REVIEW. CI workflow staged at `.github/workflows/ci.yml`
(repo-push). A green CI run is still owed — the sandbox could not complete
`wasp install` (npm ECONNRESET 2026-12-23), so CI is where the first full
build evidence must come from. A skipped/mocked check is not a pass.

## CI gates (blocking, in order)
1. Install: Node from `.nvmrc`, Wasp CLI pinned (record version in ADR-001),
   `wasp install` in `template/app`.
2. Typecheck: `npx tsc --noEmit` (app tsconfig) — must report files checked > 0.
3. Build: `wasp build`.
4. Dependency audit: `npm audit --audit-level=high` (report, then gate).
5. Secret scan: gitleaks (no secrets in repo; .env files git-ignored).

## Playwright + axe plan (to add once routes are wired, see ROUTES-PATCH.md)
- Journeys: landing + 9 corporate routes, each EN and `?lang=ar` (RTL),
  desktop 1280 + mobile 390; assert dir/lang, no horizontal overflow,
  no console errors, all images have alt text.
- Contact demo form: valid submit → success beside form; invalid email →
  error beside form; switch language after submit → feedback follows language;
  assert nothing is sent/stored (no network POST).
- Unknown route → NotFound page, not blank.
- axe-core on each route/language: WCAG 2.2 AA; keyboard focus visible;
  contrast pairs from brand tokens (gold-text rule).
- Screenshots archived as CI artefacts EN/AR for visual review.

## Security / observability (Stage 9 remainder, not yet built)
Security headers/CSP, rate limiting, input-validation review (OWASP),
STRIDE threat model in `docs/security/`, structured logs with redaction,
error monitoring only after privacy review, known-limitations list.
None of these is claimed done by this plan.
