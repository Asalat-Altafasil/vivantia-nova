import { app, page, route } from "@wasp/spec";

import { App } from "./src/client/App" with { type: "ref" };
import { NotFoundPage } from "./src/client/components/NotFoundPage" with { type: "ref" };
import {
  clientEnvValidationSchema,
  serverEnvValidationSchema,
} from "./src/env" with { type: "ref" };
import { LandingPage } from "./src/landing-page/LandingPage" with { type: "ref" };
import { AboutPage } from "./src/landing-page/pages/AboutPage" with { type: "ref" };
import { DivisionsPage } from "./src/landing-page/pages/DivisionsPage" with { type: "ref" };
import { LogisticsPage } from "./src/landing-page/pages/LogisticsPage" with { type: "ref" };
import { MedicalPage } from "./src/landing-page/pages/MedicalPage" with { type: "ref" };
import { ConstructionPage } from "./src/landing-page/pages/ConstructionPage" with { type: "ref" };
import { ContractsPage } from "./src/landing-page/pages/ContractsPage" with { type: "ref" };
import { ContactPage } from "./src/landing-page/pages/ContactPage" with { type: "ref" };
import { PrivacyPage } from "./src/landing-page/pages/PrivacyPage" with { type: "ref" };
import { TermsPage } from "./src/landing-page/pages/TermsPage" with { type: "ref" };
import { seedMockUsers } from "./src/server/scripts/dbSeeds" with { type: "ref" };

import { adminSpec } from "./src/admin/admin.wasp";
import { analyticsSpec } from "./src/analytics/analytics.wasp";
import { authConfig, authSpec } from "./src/auth/auth.wasp";
import { head } from "./src/client/head.wasp";
import { demoAiAppSpec } from "./src/demo-ai-app/demo-ai-app.wasp";
import { fileUploadSpec } from "./src/file-upload/file-upload.wasp";
import { paymentSpec } from "./src/payment/payment.wasp";
import { emailSender } from "./src/server/emailSender.wasp";
import { userSpec } from "./src/user/user.wasp";

export default app({
  name: "OpenSaaS",
  wasp: { version: "^0.27.0" },
  title: "My Open SaaS App",
  head,
  auth: authConfig,
  db: {
    // Run `wasp db seed` to seed the database with the seed functions below:
    seeds: [
      // Populates the database with a bunch of fake users to work with during development.
      seedMockUsers,
    ],
  },
  client: {
    rootComponent: App,
    envValidationSchema: clientEnvValidationSchema,
  },
  server: {
    envValidationSchema: serverEnvValidationSchema,
  },
  emailSender,
  spec: [
    // Prerendering routes with static content creates HTML files at build time that are served immediately,
    // improving SEO, search engine/AI crawling, and performance: https://wasp.sh/docs/advanced/prerendering
    route("LandingPageRoute", "/", page(LandingPage), { prerender: true }),
    route("AboutRoute", "/about", page(AboutPage), { prerender: true }),
    route("DivisionsRoute", "/divisions", page(DivisionsPage), { prerender: true }),
    route("LogisticsRoute", "/logistics", page(LogisticsPage), { prerender: true }),
    route("MedicalRoute", "/medical", page(MedicalPage), { prerender: true }),
    route("ConstructionRoute", "/construction", page(ConstructionPage), { prerender: true }),
    route("ContractsRoute", "/contracts", page(ContractsPage), { prerender: true }),
    route("ContactRoute", "/contact", page(ContactPage), { prerender: true }),
    route("PrivacyRoute", "/privacy", page(PrivacyPage), { prerender: true }),
    route("TermsRoute", "/terms", page(TermsPage), { prerender: true }),
    route("NotFoundRoute", "*", page(NotFoundPage)),
    authSpec,
    userSpec,
    demoAiAppSpec,
    paymentSpec,
    fileUploadSpec,
    analyticsSpec,
    adminSpec,
  ],
});
