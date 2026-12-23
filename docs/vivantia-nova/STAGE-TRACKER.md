# Playbook Stage Tracker — VIVANTIA NOVA on Open SaaS
Source: `VIVANTIA_NOVA_DeepSeek_OpenSaaS_Playbook.md` (Stages 0–11).
Status vocabulary: NOT STARTED / IN PROGRESS / IN REVIEW / APPROVED /
EXPORTED / VERIFIED / BLOCKED - INFORMATION REQUIRED.
Rule: one stage at a time, stop at each gate for mu's explicit approve.

| Stage | Status | Evidence / what exists | Gate — what mu decides next |
|---|---|---|---|
| 0 Repository Audit (read-only) | IN REVIEW | Repo cloned read-only; HEAD `1d0ecd8`; app root `template/app` (`main.wasp.ts`, `schema.prisma`); Node 26.15.1; MIT licence; landing modules mapped in `../README.md`. KEEP: landing structure, auth, Prisma. ADAPT: branding/RTL/content. DISABLE (proposed): billing, AI demo, fake testimonials/pricing. REMOVE: none yet. | Approve audit + keep/adapt/disable list |
| 1 Founder Discovery & Decision Log | BLOCKED - INFORMATION REQUIRED | Registers not created; first-revenue activity unknown. Logistics-first is a hypothesis only. | Answer ONE question: which activity earns first real revenue? |
| 2 Saudi Readiness & Data Flow Map | BLOCKED - INFORMATION REQUIRED | Company info register would be all `REQUIRED`; PDPL flow map needs hosting/processor choices + Saudi adviser review. Not claimed compliant. | Supply CR/licence facts or approve drafting from documents mu holds |
| 3 Adaptation ADRs & Brand Tokens | IN REVIEW | ADR direction recorded in README: build on Wasp (not Next/Nest), disable billing unless online billing is real, AI demo off, tokens from logo (`#012a1c` + gold). Formal `docs/adr/ADR-001..005` files not yet written into the repo. | Decide: gold-on-dark-green logo palette vs Ultra Midnight/Sand; approve ADRs |
| 4 Brand Shell, RTL & i18n | IN REVIEW | Landing shell done bilingual EN/AR RTL in `index.html` (header/footer/hero/favicon/logo). In-repo: Hero + content patch prepared, not compiled; app-wide i18n, login/signup, emails not done. | Approve pushing patch to a branch and compiling in Wasp |
| 5 Corporate Website Pages | IN REVIEW | Landing page done (Home). About/division detail/Privacy/Terms pages not built; privacy/terms marked legal-review-required; demo pricing/testimonials removed. | Confirm launch page scope |
| 6 Roles, Organizations & Audit | NOT STARTED | Needs Stage 1–3 approvals; schema migration protocol applies; no DB changes made. | Approve Stage 3 ADRs first |
| 7 Logistics MVP | NOT STARTED | State machine already specified (Draft→Ready→Assigned→Dispatched→Picked Up→In Transit→Delivered + exceptions) and shown on the landing; real dispatch workflow interview still needed. No GPS/POD claims. | Interview: map the real dispatch workflow |
| 8 Documents, Notifications & Reports | NOT STARTED | Depends on Stage 2 data-flow decisions (storage region, email provider). | Stage 2 decisions |
| 9 Quality, Security & Observability | NOT STARTED | Landing verified EN/AR desktop/mobile (see delivery report); CI/Playwright/axe for the app not set up. | Approve branch work |
| 10 Deployment, Backup & Rollback | NOT STARTED | No deployment, no region chosen (PDPL first), no production approval sought or given. | Written approval only after Stages 2+9 |
| 11 Handover & Go/No-Go | NOT STARTED | This tracker is the seed of the deliverable register; honest statuses throughout. | Final gate after 0–10 |

## Next prompt (ready to run, Stage 4 in-repo)
```text
[Stage 4 continuation] Follow the Global Rules. Branch: stage-04-brand-shell-rtl-i18n.
Copy assets/vivantia_nova_logo_transparent.svg into template/app/src/client/static/,
apply repo-patch Hero.tsx + contentSections.tsx, run the Wasp typecheck/build,
screenshot the landing page EN + AR (RTL), light + dark, 360/768/1280.
Report real command results; do not claim a pass for anything not run.
```
