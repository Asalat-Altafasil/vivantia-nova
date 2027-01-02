// Driver field view copy (Stage 7 UI, prototype). Fictional DEMO jobs,
// actions disabled, offline queue simulated only, medical never shown.
import type { ShipmentState } from "../logistics/shipment";
export const driverContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Driver field view", ar: "عرض السائق الميداني" },
  subtitle: { en: "Today's demo jobs for the driver role. Fictional data, nothing saved, no live tracking.", ar: "مهام اليوم التجريبية لدور السائق. بيانات خيالية، لا يُحفظ شيء، لا تتبع مباشر." },
  demoNotice: { en: "Demo only: one-tap status buttons are disabled, the offline queue is simulated in design only (not real offline storage), and medical-restricted work never appears in the driver view.", ar: "تجريبي فقط: أزرار الحالة معطلة، وقائمة الانتظار دون اتصال محاكاة في التصميم فقط (ليست تخزيناً حقيقياً)، والعمل الطبي المقيد لا يظهر أبداً في عرض السائق." },
  jobsTitle: { en: "Today's jobs (demo)", ar: "مهام اليوم (تجريبي)" },
  safetyTitle: { en: "Safety checklist before departure (demo)", ar: "قائمة السلامة قبل الانطلاق (تجريبي)" },
  safety: [
    { en: "Vehicle walk-around done", ar: "تم فحص المركبة حولياً" },
    { en: "Load secured and documents on board", ar: "الحمولة مؤمّنة والمستندات على متن المركبة" },
    { en: "Seatbelt and phone policy confirmed", ar: "تم تأكيد حزام الأمان وسياسة الهاتف" },
    { en: "Route and exception contact known", ar: "المسار وجهة اتصال الاستثناء معروفان" },
  ],
  exceptionTitle: { en: "Report an exception (demo)", ar: "الإبلاغ عن استثناء (تجريبي)" },
  exceptionNote: { en: "In the real app this alerts the coordinator. Here it sends and stores nothing. Never include medical information.", ar: "في التطبيق الحقيقي يُنبّه هذا المنسق. هنا لا يُرسل ولا يُحفظ شيء. لا تُدرج معلومات طبية أبداً." },
  exceptionButton: { en: "Raise exception (disabled)", ar: "تسجيل استثناء (معطل)" },
  queueTitle: { en: "Offline queue (simulated)", ar: "قائمة الانتظار دون اتصال (محاكاة)" },
  queueNote: { en: "Design simulation only: 2 demo updates waiting to sync. No real offline storage exists yet.", ar: "محاكاة تصميم فقط: تحديثان تجريبيان بانتظار المزامنة. لا يوجد تخزين حقيقي دون اتصال بعد." },
  columns: {
    reference: { en: "Reference (demo)", ar: "المرجع (تجريبي)" },
    state: { en: "State", ar: "الحالة" },
    window: { en: "Window (demo)", ar: "النافذة الزمنية (تجريبي)" },
    actions: { en: "One-tap status (disabled)", ar: "حالة بلمسة واحدة (معطلة)" },
  },
  noActions: { en: "No driver action", ar: "لا إجراء للسائق" },
  languageToggle: { en: "العربية", ar: "English" },
  footer: { en: "VIVANTIA NOVA ONE — planned, not deployed. Company facts REQUIRED.", ar: "فيفانتيا نوفا ONE — مخطط، غير منشور. بيانات الشركة مطلوبة (REQUIRED)." },
} as const;
export interface DemoDriverJob { reference: string; state: ShipmentState; window: string; }
export const demoDriverJobs: readonly DemoDriverJob[] = [
  { reference: "DEMO-201", state: "DISPATCHED", window: "08:00–10:00" },
  { reference: "DEMO-202", state: "PICKED_UP", window: "10:30–12:00" },
  { reference: "DEMO-203", state: "IN_TRANSIT", window: "13:00–15:00" },
  { reference: "DEMO-204", state: "ASSIGNED", window: "15:30–17:00" },
];
