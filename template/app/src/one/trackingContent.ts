// Public tracking copy (Stage 7/8 UI, prototype). Reference-code entry is
// a labelled demo: it sends and stores nothing. Results show only a coarse
// status and a generic service label — never addresses, names, division
// detail, or medical information. Medical-restricted references return a
// generic contact-the-coordinator message with no details at all.
// Route NOT wired; rate limiting / abuse controls are owed before any
// real public endpoint exists (Stage 8/9 decisions).
export const trackingContent = {
  brand: { en: "VIVANTIA NOVA", ar: "فيفانتيا نوفا" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Track a shipment", ar: "تتبع شحنة" },
  subtitle: {
    en: "Public tracking, in design. Enter a reference code to see a coarse status only.",
    ar: "التتبع العام، قيد التصميم. أدخل رمز المرجع لرؤية حالة عامة فقط.",
  },
  demoNotice: {
    en: "Demo only: this form sends and stores nothing, and only the fictional demo codes below work. No live tracking exists yet.",
    ar: "تجريبي فقط: هذا النموذج لا يُرسل ولا يحفظ شيئاً، وتعمل فقط الرموز التجريبية الخيالية أدناه. لا تتبع مباشر بعد.",
  },
  demoCodesLabel: { en: "Demo codes to try", ar: "رموز تجريبية للتجربة" },
  codeLabel: { en: "Reference code", ar: "رمز المرجع" },
  codePlaceholder: { en: "e.g. DEMO-TRACK-1", ar: "مثال: DEMO-TRACK-1" },
  submitButton: { en: "Check status (demo)", ar: "فحص الحالة (تجريبي)" },
  emptyError: {
    en: "Enter a reference code first.",
    ar: "أدخل رمز المرجع أولاً.",
  },
  unknownError: {
    en: "We could not find that reference. Check the code and try again, or contact the coordinator. Contact details REQUIRED.",
    ar: "لم نجد ذلك المرجع. تحقق من الرمز وحاول مجدداً، أو تواصل مع المنسق. بيانات الاتصال مطلوبة (REQUIRED).",
  },
  resultTitle: { en: "Status (demo)", ar: "الحالة (تجريبي)" },
  serviceLabel: { en: "VIVANTIA NOVA service", ar: "خدمة فيفانتيا نوفا" },
  referenceEchoLabel: { en: "Reference", ar: "المرجع" },
  coarseNote: {
    en: "Coarse status only: no addresses, names, or shipment details are shown on this public page.",
    ar: "حالة عامة فقط: لا عناوين أو أسماء أو تفاصيل شحنة تظهر في هذه الصفحة العامة.",
  },
  restrictedMessage: {
    en: "This reference cannot be tracked publicly. Please contact the coordinator directly. Contact details REQUIRED.",
    ar: "لا يمكن تتبع هذا المرجع علناً. يرجى التواصل مع المنسق مباشرة. بيانات الاتصال مطلوبة (REQUIRED).",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED).",
  },
} as const;

export type DemoTrackingRecord =
  | { kind: "coarse"; coarseStatus: { en: string; ar: string } }
  | { kind: "restricted" };

// Fictional demo records only. Coarse statuses deliberately hide the
// canonical internal state, division, parties, and locations. The
// restricted record carries no status or detail of any kind.
export const demoTrackingRecords: Readonly<Record<string, DemoTrackingRecord>> = {
  "DEMO-TRACK-1": {
    kind: "coarse",
    coarseStatus: { en: "On its way", ar: "في الطريق" },
  },
  "DEMO-TRACK-2": {
    kind: "coarse",
    coarseStatus: { en: "Being prepared", ar: "قيد التحضير" },
  },
  "DEMO-TRACK-3": {
    kind: "coarse",
    coarseStatus: { en: "Delivered", ar: "تم التسليم" },
  },
  "DEMO-TRACK-RESTRICTED": { kind: "restricted" },
};
