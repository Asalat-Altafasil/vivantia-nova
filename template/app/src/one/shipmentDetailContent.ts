// Coordinator shipment detail copy (Stage 7 UI, prototype). Fictional DEMO
// shipment, actions disabled, nothing saved. Medical-restricted variant is
// coordinator-only: sensitive fields render only when the RBAC can() check
// passes for the Medical Coordinator role; every other role sees the
// restricted notice and no sensitive fields. Route NOT wired.
import type { AuditEventType } from "../logistics/audit";
import type { Division } from "../logistics/rbac";
import type { ShipmentState } from "../logistics/shipment";

export const shipmentDetailContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Shipment detail", ar: "تفاصيل الشحنة" },
  subtitle: {
    en: "Coordinator view of one shipment, in design. Everything below is fictional demo data.",
    ar: "عرض المنسق لشحنة واحدة، قيد التصميم. كل ما يلي بيانات تجريبية خيالية.",
  },
  demoNotice: {
    en: "Demo only: fictional parties and documents, no real customer, no live tracking, actions are disabled and nothing is saved.",
    ar: "تجريبي فقط: جهات ومستندات خيالية، لا عميل حقيقي، لا تتبع مباشر، الإجراءات معطلة ولا يُحفظ شيء.",
  },
  referenceLabel: { en: "Reference (demo)", ar: "المرجع (تجريبي)" },
  divisionLabel: { en: "Division", ar: "القطاع" },
  stateLabel: { en: "Current state", ar: "الحالة الحالية" },
  divisions: {
    LOGISTICS: { en: "Logistics", ar: "الخدمات اللوجستية" },
    MEDICAL: { en: "Medical (coordination)", ar: "القطاع الطبي (تنسيق)" },
    CONSTRUCTION: { en: "Construction", ar: "الإنشاءات" },
    CONTRACTS: { en: "Contracts", ar: "العقود" },
  } as Record<Division, { en: string; ar: string }>,
  partiesTitle: { en: "Parties (demo)", ar: "الجهات (تجريبي)" },
  senderLabel: { en: "Sender (demo)", ar: "المرسِل (تجريبي)" },
  receiverLabel: { en: "Receiver (demo)", ar: "المستلِم (تجريبي)" },
  driverLabel: { en: "Driver (demo)", ar: "السائق (تجريبي)" },
  windowLabel: { en: "Window (demo)", ar: "النافذة الزمنية (تجريبي)" },
  timelineTitle: { en: "Timeline (canonical states)", ar: "الخط الزمني (الحالات المعتمدة)" },
  timelineNote: {
    en: "Approval is an audit event that moves Draft to Ready; it is not a state. Times are demo UTC.",
    ar: "الموافقة حدث تدقيق ينقل من مسودة إلى جاهز؛ ليست حالة. الأوقات تجريبية بتوقيت UTC.",
  },
  currentStep: { en: "Current", ar: "الحالية" },
  pendingStep: { en: "Pending", ar: "قيد الانتظار" },
  documentsTitle: { en: "Documents (demo)", ar: "المستندات (تجريبي)" },
  documentsNote: {
    en: "Demo list only: no files exist, nothing can be opened or downloaded. Real storage is a Stage 2/8 decision.",
    ar: "قائمة تجريبية فقط: لا ملفات موجودة، لا يمكن فتح أو تنزيل شيء. التخزين الحقيقي قرار المرحلتين 2 و8.",
  },
  documentOpenDisabled: { en: "Open (disabled)", ar: "فتح (معطل)" },
  auditTitle: { en: "Audit trail excerpt (demo)", ar: "مقتطف سجل التدقيق (تجريبي)" },
  auditNote: {
    en: "Excerpt only. Summaries carry no medical details; approvals appear as events, never silent edits.",
    ar: "مقتطف فقط. الملخصات لا تحمل تفاصيل طبية؛ تظهر الموافقات كأحداث، لا تعديلات صامتة أبداً.",
  },
  eventLabels: {
    SHIPMENT_CREATED: { en: "Shipment created", ar: "تم إنشاء الشحنة" },
    APPROVAL_GRANTED: { en: "Approval granted", ar: "تم منح الموافقة" },
    STATUS_CHANGED: { en: "Status changed", ar: "تغيّرت الحالة" },
    ASSIGNMENT_CHANGED: { en: "Assignment changed", ar: "تغيّر الإسناد" },
    EXCEPTION_RAISED: { en: "Exception raised", ar: "سُجّل استثناء" },
  } as Partial<Record<AuditEventType, { en: string; ar: string }>>,
  exceptionTitle: { en: "Exception state (demo banner)", ar: "حالة الاستثناء (شريط تجريبي)" },
  exceptionBanner: {
    en: "Exception raised on this demo shipment: coordinator review required before it can move again. No details are sent in notifications.",
    ar: "سُجّل استثناء على هذه الشحنة التجريبية: مراجعة المنسق مطلوبة قبل أن تتحرك مجدداً. لا تُرسل تفاصيل في الإشعارات.",
  },
  actionsTitle: { en: "Coordinator actions (disabled)", ar: "إجراءات المنسق (معطلة)" },
  actionsNote: {
    en: "Allowed next states come from the canonical transitions filtered by the coordinator role. All buttons are disabled in this prototype.",
    ar: "الحالات التالية المسموحة من الانتقالات المعتمدة مصفاة بدور المنسق. كل الأزرار معطلة في هذا النموذج.",
  },
  noActions: { en: "No coordinator action", ar: "لا إجراء للمنسق" },
  medicalTitle: { en: "Medical-restricted variant (demo)", ar: "النسخة الطبية المقيدة (تجريبي)" },
  medicalNotice: {
    en: "Medical information is Restricted and coordinator-only. Switch the demo role below: sensitive fields render only for the Medical Coordinator, and never appear in notifications, public forms, or WhatsApp.",
    ar: "المعلومات الطبية مقيدة ومخصصة للمنسق فقط. بدّل دور العرض أدناه: الحقول الحساسة تظهر فقط لمنسق القطاع الطبي، ولا تظهر أبداً في الإشعارات أو النماذج العامة أو واتساب.",
  },
  demoRoleLabel: { en: "Viewing as (demo role)", ar: "العرض بدور (تجريبي)" },
  restrictedHidden: {
    en: "Restricted fields hidden for this role by the RBAC check.",
    ar: "الحقول المقيدة مخفية عن هذا الدور بفحص الصلاحيات.",
  },
  restrictedFieldLabel: { en: "Restricted detail (demo placeholder)", ar: "تفصيل مقيد (عنصر تجريبي)" },
  restrictedFieldValue: {
    en: "DEMO-RESTRICTED-DETAIL — fictional placeholder, coordinator-only in the real app (server-side check required).",
    ar: "DEMO-RESTRICTED-DETAIL — عنصر خيالي، للمنسق فقط في التطبيق الحقيقي (فحص من جهة الخادم مطلوب).",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED).",
  },
} as const;

export interface DemoTimelineStep {
  state: ShipmentState;
  occurredAt: string | null;
  note: { en: string; ar: string };
}

export const demoShipmentDetail = {
  reference: "DEMO-301",
  division: "LOGISTICS" as Division,
  state: "IN_TRANSIT" as ShipmentState,
  sender: "DEMO-SENDER",
  receiver: "DEMO-RECEIVER",
  driver: "DEMO-DRIVER-A",
  window: "08:00–10:00",
  timeline: [
    { state: "DRAFT", occurredAt: "2026-12-24T05:00:00.000Z", note: { en: "Created (demo)", ar: "أُنشئت (تجريبي)" } },
    { state: "READY", occurredAt: "2026-12-24T05:10:00.000Z", note: { en: "Approval event granted (demo)", ar: "مُنحت الموافقة كحدث (تجريبي)" } },
    { state: "ASSIGNED", occurredAt: "2026-12-24T05:15:00.000Z", note: { en: "Assigned to DEMO-DRIVER-A (demo)", ar: "أُسندت إلى DEMO-DRIVER-A (تجريبي)" } },
    { state: "DISPATCHED", occurredAt: "2026-12-24T06:00:00.000Z", note: { en: "Dispatched (demo)", ar: "أُرسلت (تجريبي)" } },
    { state: "PICKED_UP", occurredAt: "2026-12-24T06:40:00.000Z", note: { en: "Picked up (demo)", ar: "استُلمت (تجريبي)" } },
    { state: "IN_TRANSIT", occurredAt: "2026-12-24T07:05:00.000Z", note: { en: "In transit (demo, no live tracking)", ar: "قيد النقل (تجريبي، لا تتبع مباشر)" } },
    { state: "DELIVERED", occurredAt: null, note: { en: "Not yet delivered (demo)", ar: "لم تُسلّم بعد (تجريبي)" } },
  ] as readonly DemoTimelineStep[],
  documents: [
    { id: "DEMO-DOC-1", name: { en: "Delivery note (demo)", ar: "إشعار تسليم (تجريبي)" } },
    { id: "DEMO-DOC-2", name: { en: "Packing list (demo)", ar: "قائمة تعبئة (تجريبي)" } },
    { id: "DEMO-DOC-3", name: { en: "Site access permit (demo, REQUIRED in real use)", ar: "تصريح دخول موقع (تجريبي، مطلوب REQUIRED في الاستخدام الحقيقي)" } },
  ],
  audit: [
    { type: "SHIPMENT_CREATED" as AuditEventType, actorId: "DEMO-COORDINATOR", occurredAt: "2026-12-24T05:00:00.000Z", summary: { en: "Created in DRAFT (demo)", ar: "أُنشئت كمسودة (تجريبي)" } },
    { type: "APPROVAL_GRANTED" as AuditEventType, actorId: "DEMO-COORDINATOR", occurredAt: "2026-12-24T05:10:00.000Z", summary: { en: "Approved DRAFT to READY (demo)", ar: "اعتُمدت من مسودة إلى جاهز (تجريبي)" } },
    { type: "ASSIGNMENT_CHANGED" as AuditEventType, actorId: "DEMO-DISPATCHER", occurredAt: "2026-12-24T05:15:00.000Z", summary: { en: "Assigned to DEMO-DRIVER-A (demo)", ar: "أُسندت إلى DEMO-DRIVER-A (تجريبي)" } },
    { type: "STATUS_CHANGED" as AuditEventType, actorId: "DEMO-DRIVER-A", occurredAt: "2026-12-24T07:05:00.000Z", summary: { en: "Moved to IN_TRANSIT (demo)", ar: "انتقلت إلى قيد النقل (تجريبي)" } },
  ],
  medicalVariant: {
    reference: "DEMO-RESTRICTED",
    division: "MEDICAL" as Division,
    state: "READY" as ShipmentState,
  },
};
