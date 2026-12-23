# Routes patch — Stage 5 corporate pages (apply manually, then build)

Status: APPLIED in staged `template/app/main.wasp.ts` (2026-12-23) —
additions only vs the cloned file (9 imports + 9 routes, diff-verified,
nothing removed/changed). Still NOT compiled: the full
`wasp install && wasp build` is unverified in the sandbox (npm ECONNRESET,
2026-12-23), so compile where the build runs (local/CI) before merging
PR #1. This note remains as the record of the exact change.

Components already staged in `template/app/src/landing-page/pages/`:
AboutPage, DivisionsPage, LogisticsPage, MedicalPage, ConstructionPage,
ContractsPage, ContactPage, PrivacyPage, TermsPage (+ PageShell, pagesContent).

## Exact change to `template/app/main.wasp.ts`

Add imports after the existing LandingPage import:

```ts
import { AboutPage } from "./src/landing-page/pages/AboutPage" with { type: "ref" };
import { DivisionsPage } from "./src/landing-page/pages/DivisionsPage" with { type: "ref" };
import { LogisticsPage } from "./src/landing-page/pages/LogisticsPage" with { type: "ref" };
import { MedicalPage } from "./src/landing-page/pages/MedicalPage" with { type: "ref" };
import { ConstructionPage } from "./src/landing-page/pages/ConstructionPage" with { type: "ref" };
import { ContractsPage } from "./src/landing-page/pages/ContractsPage" with { type: "ref" };
import { ContactPage } from "./src/landing-page/pages/ContactPage" with { type: "ref" };
import { PrivacyPage } from "./src/landing-page/pages/PrivacyPage" with { type: "ref" };
import { TermsPage } from "./src/landing-page/pages/TermsPage" with { type: "ref" };
```

Add routes inside `spec: [...]`, after the LandingPageRoute entry and
before NotFoundRoute (static content, prerender like the landing page):

```ts
route("AboutRoute", "/about", page(AboutPage), { prerender: true }),
route("DivisionsRoute", "/divisions", page(DivisionsPage), { prerender: true }),
route("LogisticsRoute", "/logistics", page(LogisticsPage), { prerender: true }),
route("MedicalRoute", "/medical", page(MedicalPage), { prerender: true }),
route("ConstructionRoute", "/construction", page(ConstructionPage), { prerender: true }),
route("ContractsRoute", "/contracts", page(ContractsPage), { prerender: true }),
route("ContactRoute", "/contact", page(ContactPage), { prerender: true }),
route("PrivacyRoute", "/privacy", page(PrivacyPage), { prerender: true }),
route("TermsRoute", "/terms", page(TermsPage), { prerender: true }),
```

Notes:
- Paths match the hrefs already used in PageShell nav/footer and division cards.
- Language: `?lang=ar` opens Arabic RTL on every page (same convention as the
  standalone pack). App-wide i18n routing is Stage 4 follow-up, not claimed here.
- Also update app `title` ("My Open SaaS App") only when mu approves launch
  naming/metadata — not part of this patch.
- Verify after applying: `wasp install && wasp build`, open each route EN +
  `?lang=ar`, confirm no blank page on an unknown route (NotFoundRoute).
