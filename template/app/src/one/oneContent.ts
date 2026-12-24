// VIVANTIA NOVA ONE — prototype dashboard copy (Stage 7 UI layer).
// ONE is a PLANNED internal platform. This page is a labelled prototype with
// fictional demo data only: no real shipments, customers, GPS, or
// proof-of-delivery. Medical information is Restricted/coordinator-only and
// never appears here. Route intentionally NOT added to main.wasp.ts yet
// (uncompiled) — see STAGE-TRACKER route patch note.
import type { ShipmentState } from "../logistics/shipment";

export type Lang = "en" | "ar";
export interface Localized { en: string; ar: string }

export const oneContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Operations dashboard", ar: "لوحة العمليات" },
  subtitle: {
    en: "Logistics-first internal platform, in design. Everything below is fictional demo data.",
    ar: "منصة داخلية تبدأ بالخدمات اللوجستية، قيد التصميم. كل ما يلي بيانات تجريبية خيالية.",
  },
  demoNotice: {
    en: "Demo only: fictional shipments, no real customers, no live tracking, nothing is saved.",
    ar: "تجريبي فقط: شحنات خيالية، لا عملاء حقيقيون، لا تتبع مباشر، ولا يُحفظ شيء.",
  },
  medicalNotice: {
    en: "Medical information is Restricted and coordinator-only. It never appears on this dashboard, in notifications, or in public forms.",
    ar: "المعلومات الطبية مقيدة ومخصصة للمنسق فقط. لا تظهر أبداً في هذه اللوحة أو الإشعارات أو النماذج العامة.",
  },
  pipelineTitle: { en: "Shipment pipeline (demo)", ar: "خط سير الشحنات (تجريبي)" },
  pipelineNote: {
    en: "Canonical states from the logistics domain. Approval is an audit event (Draft → Ready), not a state.",
    ar: "الحالات المعتمدة من نطاق الخدمات اللوجستية. الاعتماد حدث تدقيق (مسودة ← جاهز)، وليس حالة.",
  },
  columns: {
    reference: { en: "Reference (demo)", ar: "المرجع (تجريبي)" },
    division: { en: "Division", ar: "القطاع" },
    state: { en: "State", ar: "الحالة" },
    next: { en: "Allowed next", ar: "التالي المسموح" },
  },
  divisions: {
    LOGISTICS: { en: "Logistics", ar: "الخدمات اللوجستية" },
    MEDICAL: { en: "Medical (coordination)", ar: "القطاع الطبي (تنسيق)" },
    CONSTRUCTION: { en: "Construction", ar: "الإنشاءات" },
    CONTRACTS: { en: "Contracts", ar: "العقود" },
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED).",
  },
} as const;

export interface DemoShipment {
  reference: string;
  division: keyof typeof oneContent.divisions;
  state: ShipmentState;
}

// Fictional demo rows only — clearly labelled, never real operations data.
export const demoShipments: readonly DemoShipment[] = [
  { reference: "DEMO-001", division: "LOGISTICS", state: "DRAFT" },
  { reference: "DEMO-002", division: "LOGISTICS", state: "READY" },
  { reference: "DEMO-003", division: "LOGISTICS", state: "ASSIGNED" },
  { reference: "DEMO-004", division: "CONSTRUCTION", state: "IN_TRANSIT" },
  { reference: "DEMO-005", division: "CONTRACTS", state: "ON_HOLD" },
  { reference: "DEMO-006", division: "LOGISTICS", state: "EXCEPTION" },
  { reference: "DEMO-007", division: "LOGISTICS", state: "DELIVERED" },
];
