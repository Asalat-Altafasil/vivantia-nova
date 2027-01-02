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
import { OneDashboardPage } from "./src/one/OneDashboardPage" with { type: "ref" };
import { DispatchBoardPage } from "./src/one/DispatchBoardPage" with { type: "ref" };
import { DriverFieldPage } from "./src/one/DriverFieldPage" with { type: "ref" };
import { AdminAuditPage } from "./src/one/AdminAuditPage" with { type: "ref" };
import { AdminUsersPage } from "./src/one/AdminUsersPage" with { type: "ref" };
import { ShipmentDetailPage } from "./src/one/ShipmentDetailPage" with { type: "ref" };
import { PublicTrackingPage } from "./src/one/PublicTrackingPage" with { type: "ref" };
import { ContractsCoordinatorPage } from "./src/one/DivisionPrototypePage" with { type: "ref" };
import { ConstructionCoordinatorPage } from "./src/one/DivisionPrototypePage" with { type: "ref" };
import { MedicalCoordinatorPage } from "./src/one/DivisionPrototypePage" with { type: "ref" };
import { IntakePage } from "./src/one/IntakePage" with { type: "ref" };
import { SettingsPage as OneSettingsPage } from "./src/one/SettingsPage" with { type: "ref" };

import { adminSpec } from "./src/admin/admin.wasp";
import { analyticsSpec } from "./src/analytics/analytics.wasp";
import { authConfig, authSpec } from "./src/auth/auth.wasp";
import { head } from "./src/client/head.wasp";
import { demoAiAppSpec } from "./src/demo-ai-app/demo-ai-app.wasp";
import { fileUploadSpec } from "./src/file-upload/file-upload.wasp";
import { paymentSpec } from "./src/payment/payment.wasp";
import { emailSender } from "./src/server/emailSender.wasp";
import { userSpec } from "./src/user/user.wasp";
import { operationsSpec } from "./src/logistics/operations.wasp";
import { accountLanguageSpec } from "./src/auth/accountLanguage.wasp";

export default app({
  name: "VivantiaNova",
  wasp: { version: "^0.27.0" },
  title: "VIVANTIA NOVA | فيفانتيا نوفا — Progress. Connected.",
  head,
  auth: authConfig,
  db: {
    // No demo seeds: the template's fake-users seed was removed (V19).
    // Guarded fictional demo data lives in src/logistics/seedDemo.ts
    // (local-demo only) and is never wired as a db seed.
    seeds: [],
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
    // VIVANTIA NOVA ONE prototypes (planned platform, fictional DEMO data).
    // Internal pages: authRequired, never prerendered. Public tracking is
    // public but rate-limit/abuse controls are still owed before launch.
    // wasp compile PASSED 2026-12-26 (Wasp 0.27, Node 26.15.1);
    // wasp build blocked only by the Dummy email sender (mu decision).
    route("OneDashboardRoute", "/one", page(OneDashboardPage, { authRequired: true }), { prerender: false }),
    route("DispatchRoute", "/dispatch", page(DispatchBoardPage, { authRequired: true }), { prerender: false }),
    route("DriverRoute", "/driver", page(DriverFieldPage, { authRequired: true }), { prerender: false }),
    route("AdminAuditRoute", "/admin/audit", page(AdminAuditPage, { authRequired: true }), { prerender: false }),
    route("OneAdminUsersRoute", "/one/users", page(AdminUsersPage, { authRequired: true }), { prerender: false }),
    route("ShipmentDetailRoute", "/one/shipments/:ref", page(ShipmentDetailPage, { authRequired: true }), { prerender: false }),
    route("ContractsCoordinatorRoute", "/one/contracts", page(ContractsCoordinatorPage, { authRequired: true }), { prerender: false }),
    route("ConstructionCoordinatorRoute", "/one/construction", page(ConstructionCoordinatorPage, { authRequired: true }), { prerender: false }),
    route("MedicalCoordinatorRoute", "/one/medical", page(MedicalCoordinatorPage, { authRequired: true }), { prerender: false }),
    route("PublicTrackingRoute", "/track", page(PublicTrackingPage), { prerender: true }),
    route("IntakeRoute", "/request", page(IntakePage), { prerender: true }),
    route("SettingsRoute", "/one/settings", page(OneSettingsPage, { authRequired: true }), { prerender: false }),
    route("NotFoundRoute", "*", page(NotFoundPage)),
    authSpec,
    userSpec,
    demoAiAppSpec,
    paymentSpec,
    fileUploadSpec,
    analyticsSpec,
    adminSpec,
    operationsSpec,
    accountLanguageSpec,
  ],
});
