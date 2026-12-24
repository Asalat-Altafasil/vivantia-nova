// Admin/audit viewer copy (Stage 6 UI, prototype). DEMO audit events,
// medical access events coordinator-only, summaries carry no medical detail.
import type { AuditEventType } from "../logistics/audit";
export const adminContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Admin & audit viewer", ar: "عارض الإدارة والتدقيق" },
  subtitle: { en: "Owner/Admin and Viewer/Auditor view of the audit trail, in design. Fictional demo events.", ar: "عرض المالك/المسؤول والمشاهد/المدقق لسجل التدقيق، قيد التصميم. أحداث تجريبية خيالية." },
  demoNotice: { en: "Demo only: fictional actors and events, nothing saved. Approvals appear as audit events, never silent edits.", ar: "تجريبي فقط: جهات وأحداث خيالية، لا يُحفظ شيء. تظهر الموافقات كأحداث تدقيق، لا تعديلات صامتة أبداً." },
  medicalNotice: { en: "Medical access events are coordinator-only: they are hidden from this admin/auditor view, and audit summaries must never contain medical details.", ar: "أحداث الوصول الطبي مخصصة للمنسق فقط: مخفية عن عرض الإدارة/المدقق هذا، ويجب ألا تحتوي ملخصات التدقيق على تفاصيل طبية أبداً." },
  hiddenCount: { en: "medical access event(s) hidden by role check", ar: "حدث وصول طبي مخفي بفحص الدور" },
  tableTitle: { en: "Audit events (demo)", ar: "أحداث التدقيق (تجريبي)" },
  columns: {
    type: { en: "Event", ar: "الحدث" },
    actor: { en: "Actor (demo)", ar: "الجهة (تجريبي)" },
    entity: { en: "Entity (demo)", ar: "الكيان (تجريبي)" },
    summary: { en: "Summary", ar: "الملخص" },
    occurredAt: { en: "Occurred (UTC)", ar: "وقت الحدوث (UTC)" },
  },
  eventLabels: {
    SHIPMENT_CREATED: { en: "Shipment created", ar: "تم إنشاء الشحنة" },
    APPROVAL_GRANTED: { en: "Approval granted", ar: "تم منح الموافقة" },
    STATUS_CHANGED: { en: "Status changed", ar: "تغيّرت الحالة" },
    ASSIGNMENT_CHANGED: { en: "Assignment changed", ar: "تغيّر الإسناد" },
    EXCEPTION_RAISED: { en: "Exception raised", ar: "سُجّل استثناء" },
    MEDICAL_RECORD_ACCESSED: { en: "Medical record accessed", ar: "تم الوصول إلى سجل طبي" },
    MEDICAL_RECORD_UPDATED: { en: "Medical record updated", ar: "تم تحديث سجل طبي" },
    DOCUMENT_ACCESSED: { en: "Document accessed", ar: "تم الوصول إلى مستند" },
    EXPORT_GENERATED: { en: "Export generated", ar: "تم إنشاء تصدير" },
    ROLE_GRANTED: { en: "Role granted", ar: "تم منح دور" },
    ROLE_REVOKED: { en: "Role revoked", ar: "تم إلغاء دور" },
    SIGN_IN: { en: "Sign in", ar: "تسجيل دخول" },
  } as Record<AuditEventType, { en: string; ar: string }>,
  languageToggle: { en: "العربية", ar: "English" },
  footer: { en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.", ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED)." },
} as const;
export interface DemoAuditEvent { type: AuditEventType; actorId: string; entityId: string; summary: { en: string; ar: string }; occurredAt: string; }
export const demoAuditEvents: readonly DemoAuditEvent[] = [
  { type: "SIGN_IN", actorId: "DEMO-ADMIN", entityId: "DEMO-SESSION", summary: { en: "Admin signed in (demo)", ar: "سجّل المسؤول الدخول (تجريبي)" }, occurredAt: "2026-12-24T05:00:00.000Z" },
  { type: "SHIPMENT_CREATED", actorId: "DEMO-COORDINATOR", entityId: "DEMO-201", summary: { en: "Created in DRAFT (demo)", ar: "أُنشئت كمسودة (تجريبي)" }, occurredAt: "2026-12-24T05:05:00.000Z" },
  { type: "APPROVAL_GRANTED", actorId: "DEMO-COORDINATOR", entityId: "DEMO-201", summary: { en: "Approved DRAFT to READY (demo)", ar: "اعتُمدت من مسودة إلى جاهز (تجريبي)" }, occurredAt: "2026-12-24T05:10:00.000Z" },
  { type: "ASSIGNMENT_CHANGED", actorId: "DEMO-DISPATCHER", entityId: "DEMO-201", summary: { en: "Assigned to DEMO-DRIVER-A (demo)", ar: "أُسندت إلى DEMO-DRIVER-A (تجريبي)" }, occurredAt: "2026-12-24T05:15:00.000Z" },
  { type: "EXCEPTION_RAISED", actorId: "DEMO-DRIVER-A", entityId: "DEMO-203", summary: { en: "Exception raised, coordinator alerted (demo)", ar: "سُجّل استثناء ونُبّه المنسق (تجريبي)" }, occurredAt: "2026-12-24T05:20:00.000Z" },
  { type: "EXPORT_GENERATED", actorId: "DEMO-AUDITOR", entityId: "DEMO-REPORT", summary: { en: "CSV export generated (demo)", ar: "أُنشئ تصدير CSV (تجريبي)" }, occurredAt: "2026-12-24T05:25:00.000Z" },
  { type: "MEDICAL_RECORD_ACCESSED", actorId: "DEMO-MED-COORD", entityId: "DEMO-RESTRICTED", summary: { en: "Restricted access (demo, hidden here)", ar: "وصول مقيد (تجريبي، مخفي هنا)" }, occurredAt: "2026-12-24T05:30:00.000Z" },
];
