// Settings/profile copy (Stage 4/6 UI, prototype). Internal page,
// authRequired route. Demo values only, nothing saved. Language
// preference here is what would let emails send in one language
// (stored user language — see AUTH-FORM-I18N-DESIGN.md).
export const settingsContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Settings", ar: "الإعدادات" },
  subtitle: {
    en: "Your profile, language, and notification preferences.",
    ar: "ملفك ولغتك وتفضيلات الإشعارات.",
  },
  demoNotice: {
    en: "Demo only: profile values are fictional and nothing is saved to an account. Your language choice applies immediately and is remembered on this device.",
    ar: "تجريبي فقط: قيم الملف خيالية ولا يُحفظ شيء في أي حساب. اختيار اللغة يُطبَّق فوراً ويُحفظ على هذا الجهاز.",
  },
  profileTitle: { en: "Profile (demo)", ar: "الملف (تجريبي)" },
  nameLabel: { en: "Display name", ar: "الاسم المعروض" },
  emailLabel: { en: "Email", ar: "البريد الإلكتروني" },
  roleLabel: { en: "Role", ar: "الدور" },
  roleValue: { en: "Coordinator (demo)", ar: "منسق (تجريبي)" },
  divisionLabel: { en: "Division", ar: "القطاع" },
  divisionValue: { en: "Logistics (demo)", ar: "الخدمات اللوجستية (تجريبي)" },
  roleNote: {
    en: "Roles and division membership are assigned by an admin; they cannot be changed here. Medical access is Medical-Coordinator-only.",
    ar: "الأدوار وعضوية القطاع يعيّنها المسؤول ولا يمكن تغييرها هنا. الوصول الطبي لمنسق القطاع الطبي فقط.",
  },
  languageTitle: { en: "Language", ar: "اللغة" },
  languageNote: {
    en: "This choice is remembered on this device and applies across the site and ONE. Saving it to your account — so account emails arrive in one language — is still to come.",
    ar: "يُحفظ هذا الاختيار على هذا الجهاز ويُطبَّق في الموقع وONE. حفظه في حسابك — لتصل رسائل الحساب بلغة واحدة — ما زال قادماً.",
  },
  englishLabel: { en: "English", ar: "الإنجليزية" },
  arabicLabel: { en: "Arabic", ar: "العربية" },
  notificationsTitle: { en: "Notifications", ar: "الإشعارات" },
  notifyEmailLabel: { en: "Email updates", ar: "تحديثات البريد الإلكتروني" },
  notifyNote: {
    en: "Notification subjects never contain sensitive details. Medical information is never notified on any channel.",
    ar: "عناوين الإشعارات لا تحتوي تفاصيل حساسة أبداً. المعلومات الطبية لا تُشعَر عبر أي قناة.",
  },
  securityTitle: { en: "Security", ar: "الأمان" },
  mfaLabel: { en: "Multi-factor authentication", ar: "المصادقة متعددة العوامل" },
  mfaNote: {
    en: "Required for admin accounts (ADR-004, proposed). Setup is not wired in this prototype.",
    ar: "مطلوبة لحسابات المسؤولين (ADR-004، مقترح). الإعداد غير موصول في هذا النموذج.",
  },
  saveButton: { en: "Save (demo)", ar: "حفظ (تجريبي)" },
  savedMessage: {
    en: "Demo complete — profile values were not saved. Your language choice is remembered on this device.",
    ar: "اكتمل التجريبي — لم تُحفظ قيم الملف. اختيار اللغة محفوظ على هذا الجهاز.",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور.",
  },
} as const;
