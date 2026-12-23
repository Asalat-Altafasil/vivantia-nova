# Playbook Stage Tracker — VIVANTIA NOVA on Open SaaS
Source: `VIVANTIA_NOVA_DeepSeek_OpenSaaS_Playbook.md` (Stages 0–11).
Status vocabulary: NOT STARTED / IN PROGRESS / IN REVIEW / APPROVED /
EXPORTED / VERIFIED / BLOCKED - INFORMATION REQUIRED.
Rule: one stage at a time, stop at each gate for mu's explicit approve.

| Stage | Status | Evidence / what exists | Gate — what mu decides next |
|---|---|---|---|
| 0 Repository Audit (read-only) | IN REVIEW | Repo cloned read-only; HEAD `1d0ecd8`; app root `template/app` (`main.wasp.ts`, `schema.prisma`); Node 26.15.1; MIT licence; landing modules mapped in `../README.md`. KEEP: landing structure, auth, Prisma. ADAPT: branding/RTL/content. DISABLE (proposed): billing, AI demo, fake testimonials/pricing. REMOVE: none yet. | Approve audit + keep/adapt/disable list |
| 1 Founder Discovery & Decision Log | BLOCKED - INFORMATION REQUIRED | Draft `DECISION-LOG.md` created (template + recorded decisions D-001..006, open Q-001..006, assumptions typed); first-revenue activity still unknown, logistics-first a hypothesis only. | Answer ONE question: which activity earns first real revenue? |
| 2 Saudi Readiness & Data Flow Map | BLOCKED - INFORMATION REQUIRED | Draft `COMPANY-INFO-REGISTER.md` (all REQUIRED) + `PDPL-DATA-FLOW-MAP.md` (10 flows, proposed keep/disable, no region chosen) created; needs facts + Saudi adviser review. Not claimed compliant. | Supply CR/licence facts or approve drafting from documents mu holds |
| 3 Adaptation ADRs & Brand Tokens | IN REVIEW | `docs/adr/ADR-001..005` written (all PROPOSED, mu approves): Wasp stack, PostgreSQL 18/no region before PDPL map, payments disabled unless online billing real (no ZATCA claim), auth email+MFA/admin rules, AI demo remove. Brand tokens `docs/brand-tokens.md` + `.json` light/dark with computed WCAG ratios; deep-gold text on light failed AA (2.33:1) and was replaced by gold-text `#8a5a12` (5.42:1). Pushed to PR #1 branch (commit 906de6e). | Decide: gold-on-dark-green logo palette vs Ultra Midnight/Sand; approve ADRs |
| 4 Brand Shell, RTL & i18n | IN REVIEW | Landing shell bilingual EN/AR RTL. In-repo: Hero + contentSections + logo pushed to branch `stage-04-vivantia-nova-landing`, PR #1 open (commit 73d7191; Hero import-path fix 06bd238). Isolated strict tsc of Hero+contentSections passes; full `wasp install && wasp build` UNVERIFIED (npm ECONNRESET in sandbox 2026-12-23). App-wide i18n, login/signup, emails not done. | Review PR #1; run `wasp install && wasp build` locally/CI before merging |
| 5 Corporate Website Pages | IN REVIEW | Home + About, Our Business, Logistics, Medical, Construction, Contracts, Contact, Privacy, Terms built as standalone bilingual EN/AR RTL pages in the pack (render-verified EN/AR + mobile, see pack preview/). Medical page implies no licensed clinical/hospital/pharmacy services; contact form is a labelled demo sending/storing nothing; Privacy/Terms are DRAFT — LEGAL REVIEW REQUIRED. No fake pricing/testimonials/metrics. In-repo Wasp pages built in `template/app/src/landing-page/pages/` (9 pages + PageShell + bilingual pagesContent, isolated strict tsc passes, import paths verified vs clone); routes NOT wired — exact entries in `docs/vivantia-nova/ROUTES-PATCH.md`, apply + compile where build runs. | Confirm launch page scope |
| 6 Roles, Organizations & Audit | IN REVIEW (design only) | `STAGE6-ROLES-ORG-AUDIT-DESIGN.md` PROPOSED (roles/org/audit, medical Restricted, fleet options undecided); no schema changes; needs Stage 1–3 approvals. | Approve Stage 3 ADRs first |
| 7 Logistics MVP | IN REVIEW (domain code) | Pure-TS domain in `template/app/src/logistics/` (canonical states, bilingual labels, transitions, approval event, RBAC medical-Restricted, audit) + `STAGE7-LOGISTICS-MVP-DESIGN.md` PROPOSED; strict tsc + node:test 11/11 verified 2026-12-23. No UI/API/DB/migration; real dispatch interview still needed. No GPS/POD claims. | Interview: map the real dispatch workflow |
| 8 Documents, Notifications & Reports | IN REVIEW (design only) | `STAGE8-DOCUMENTS-NOTIFICATIONS-REPORTS.md` PROPOSED (private bucket/signed URLs/limits/malware plan, bilingual notifications no sensitive subjects, CSV formula-injection protection, UTC, jobs retries/dead-letter). Depends on Stage 2 decisions (storage region, email provider). | Stage 2 decisions |
| 9 Quality, Security & Observability | IN REVIEW (setup staged) | `.github/workflows/ci.yml` written + YAML-validated (wasp install/typecheck/build/audit/secret-scan) but NOT pushable by the GitHub App (workflows permission, 403) — mu adds it manually from the pack; `QUALITY-PLAN.md` Playwright/axe EN/AR plan; first green CI run still owed. | Approve branch work |
| 10 Deployment, Backup & Rollback | IN REVIEW (runbooks only) | `docs/runbooks/` procedures written (backup/restore drill, rollback, secrets, domain/DNS checklist); NO deployment, no region chosen (PDPL first), restore drill + rollback test NOT performed, no production approval sought or given. | Written approval only after Stages 2+9 |
| 11 Handover & Go/No-Go | IN REVIEW | `HANDOVER-GO-NOGO.md`: deliverable register, ADR index, compliance applicability register (PDPL/NCA/ZATCA determined-not-implied), Go/No-Go checklist — current recommendation NO-GO (build unverified, ADRs unapproved, facts REQUIRED). | Final gate after 0–10 |

## Next prompt (ready to run, build verification)
```text
[Build verification] Follow the Global Rules. Branch: stage-04-vivantia-nova-landing (PR #1).
Where the network allows: wasp install && wasp build in template/app, wire the
routes from docs/vivantia-nova/ROUTES-PATCH.md, add .github/workflows/ci.yml
manually, screenshot landing + Stage 5 pages EN + AR (RTL), light + dark,
360/768/1280. Report real command results; do not claim a pass for anything not run.
Founder gates still open: ADRs, palette, first-revenue activity, fleet, company facts.
```
