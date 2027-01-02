// VIVANTIA NOVA ONE — dispatch board copy (Stage 7 UI layer, prototype).
// PLANNED internal platform; fictional demo data only, nothing saved, no
// live tracking/GPS/proof-of-delivery. Dispatcher view: medical-restricted
// records are hidden by the RBAC check (coordinator-only), never shown.
// Route intentionally NOT added to main.wasp.ts (uncompiled).
import type { Division } from "../logistics/rbac";
import type { ShipmentState } from "../logistics/shipment";

export const dispatchContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Dispatch board", ar: "لوحة الإرسال" },
  subtitle: {
    en: "Dispatcher view of the logistics pipeline, in design. Everything below is fictional demo data.",
    ar: "عرض مسؤول الإرسال لخط سير الخدمات اللوجستية، قيد التصميم. كل ما يلي بيانات تجريبية خيالية.",
  },
  demoNotice: {
    en: "Demo only: fictional shipments and drivers, no real customers, no live tracking, actions are disabled and nothing is saved.",
    ar: "تجريبي فقط: شحنات وسائقون خياليون، لا عملاء حقيقيون، لا تتبع مباشر، الإجراءات معطلة ولا يُحفظ شيء.",
  },
  medicalHiddenNotice: {
    en: "Medical-restricted records are hidden from the dispatcher role. Medical information is Restricted and coordinator-only; it never appears here, in notifications, or in public forms.",
    ar: "السجلات الطبية المقيدة مخفية عن دور مسؤول الإرسال. المعلومات الطبية مقيدة ومخصصة للمنسق فقط؛ لا تظهر هنا أبداً أو في الإشعارات أو النماذج العامة.",
  },
  hiddenCount: {
    en: "restricted record(s) hidden by role check",
    ar: "سجل مقيد مخفي بفحص الدور",
  },
  queueTitle: { en: "Ready to assign (demo)", ar: "جاهز للإسناد (تجريبي)" },
  boardTitle: { en: "Active board (demo)", ar: "اللوحة النشطة (تجريبي)" },
  boardNote: {
    en: "Allowed actions come from the canonical transitions filtered by the dispatcher role. Cross-division fleet assignment is undecided — no fleet guard is applied.",
    ar: "الإجراءات المسموحة من الانتقالات المعتمدة مصفاة بدور مسؤول الإرسال. إسناد الأسطول عبر القطاعات غير محسوم — لا يُطبق حارس أسطول.",
  },
  columns: {
    reference: { en: "Reference (demo)", ar: "المرجع (تجريبي)" },
    division: { en: "Division", ar: "القطاع" },
    state: { en: "State", ar: "الحالة" },
    driver: { en: "Driver (demo)", ar: "السائق (تجريبي)" },
    actions: { en: "Dispatcher actions (disabled)", ar: "إجراءات مسؤول الإرسال (معطلة)" },
  },
  divisions: {
    LOGISTICS: { en: "Logistics", ar: "الخدمات اللوجستية" },
    MEDICAL: { en: "Medical (coordination)", ar: "القطاع الطبي (تنسيق)" },
    CONSTRUCTION: { en: "Construction", ar: "الإنشاءات" },
    CONTRACTS: { en: "Contracts", ar: "العقود" },
  },
  unassigned: { en: "Unassigned", ar: "غير مسند" },
  noActions: { en: "No dispatcher action", ar: "لا إجراء لمسؤول الإرسال" },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED).",
  },
} as const;

export interface DemoDispatchShipment {
  reference: string;
  division: Division;
  state: ShipmentState;
  driver: string | null;
  medicalRestricted?: boolean;
}

// Fictional demo rows only. The medical-restricted row exists solely to
// prove the dispatcher RBAC check hides it; it carries no medical detail.
export const demoDispatchShipments: readonly DemoDispatchShipment[] = [
  { reference: "DEMO-101", division: "LOGISTICS", state: "READY", driver: null },
  { reference: "DEMO-102", division: "LOGISTICS", state: "READY", driver: null },
  { reference: "DEMO-103", division: "LOGISTICS", state: "ASSIGNED", driver: "DEMO-DRIVER-A" },
  { reference: "DEMO-104", division: "LOGISTICS", state: "DISPATCHED", driver: "DEMO-DRIVER-B" },
  { reference: "DEMO-105", division: "LOGISTICS", state: "PICKED_UP", driver: "DEMO-DRIVER-A" },
  { reference: "DEMO-106", division: "LOGISTICS", state: "IN_TRANSIT", driver: "DEMO-DRIVER-C" },
  { reference: "DEMO-107", division: "LOGISTICS", state: "EXCEPTION", driver: "DEMO-DRIVER-B" },
  { reference: "DEMO-108", division: "LOGISTICS", state: "ON_HOLD", driver: null },
  {
    reference: "DEMO-RESTRICTED",
    division: "MEDICAL",
    state: "READY",
    driver: null,
    medicalRestricted: true,
  },
];
