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
    en: "Demo only: values are fictional and nothing is saved.",
    ar: "تجريبي فقط: القيم خيالية ولا يُحفظ شيء.",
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
    en: "Your saved language would also set the language of account emails (one language per email).",
    ar: "لغتك المحفوظة ستحدد أيضاً لغة رسائل الحساب (لغة واحدة لكل رسالة).",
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
    en: "Demo complete — nothing was saved.",
    ar: "اكتمل التجريبي — لم يُحفظ شيء.",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور.",
  },
} as const;
