// Settings/profile copy (Stage 4/6 UI, prototype). Internal page,
// authRequired route. Profile values are demo-only; the language
// choice applies on this device immediately and, since V24, also
// saves to the signed-in account (User.preferredLanguage, migration
// still unapplied — a failed save is reported honestly, never
// claimed). Since V26 Settings also shows the stored account
// language and can clear it (back to unknown = bilingual account
// emails; this device's language is unchanged by clearing).
// Account emails stay bilingual until the ADR-004 one-language
// send path is decided — clearing changes nothing about sending
// today, it only removes the stored preference.
export const settingsContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ONE" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Settings", ar: "الإعدادات" },
  subtitle: {
    en: "Your profile, language, and notification preferences.",
    ar: "ملفك ولغتك وتفضيلات الإشعارات.",
  },
  demoNotice: {
    en: "Demo profile: values are fictional and are not saved. Your language choice is the exception — it applies immediately, is remembered on this device, and saves to your account.",
    ar: "ملف تجريبي: القيم خيالية ولا تُحفظ. اختيار اللغة هو الاستثناء — يُطبَّق فوراً، ويُحفظ على هذا الجهاز، ويُحفظ في حسابك.",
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
    en: "This choice is remembered on this device, applies across the site and ONE, and saves to your account as your account language — applied automatically when you sign in. Account emails remain bilingual for now; one-language sending is still to come.",
    ar: "يُحفظ هذا الاختيار على هذا الجهاز، ويُطبَّق في الموقع وONE، ويُحفظ في حسابك كلغة للحساب — وتُطبَّق تلقائياً عند تسجيل الدخول. رسائل الحساب تبقى ثنائية اللغة حالياً؛ الإرسال بلغة واحدة ما زال قادماً.",
  },
  languageSaving: {
    en: "Saving language to your account…",
    ar: "جارٍ حفظ اللغة في حسابك…",
  },
  languageSaved: {
    en: "Language saved to your account.",
    ar: "حُفظت اللغة في حسابك.",
  },
  languageSaveFailed: {
    en: "Could not save the language to your account. Your choice still applies on this device — please try again.",
    ar: "تعذّر حفظ اللغة في حسابك. اختيارك ما زال مطبَّقاً على هذا الجهاز — حاول مرة أخرى.",
  },
  accountLanguageLabel: {
    en: "Account language",
    ar: "لغة الحساب",
  },
  accountLanguageNotSet: {
    en: "Not set",
    ar: "غير مضبوطة",
  },
  clearAccountLanguageButton: {
    en: "Clear account language",
    ar: "مسح لغة الحساب",
  },
  clearAccountLanguageAria: {
    en: "Clear the language stored on your account",
    ar: "مسح اللغة المحفوظة في حسابك",
  },
  clearAccountLanguageNote: {
    en: "Clearing removes the language stored on your account, so account emails return to bilingual (English and Arabic). This device's language does not change.",
    ar: "المسح يزيل اللغة المحفوظة في حسابك، فتعود رسائل الحساب ثنائية اللغة (الإنجليزية والعربية). لغة هذا الجهاز لا تتغير.",
  },
  languageClearing: {
    en: "Clearing account language…",
    ar: "جارٍ مسح لغة الحساب…",
  },
  languageCleared: {
    en: "Account language cleared. Account emails are bilingual; this device's language is unchanged.",
    ar: "مُسحت لغة الحساب. رسائل الحساب ثنائية اللغة؛ ولغة هذا الجهاز لم تتغير.",
  },
  languageClearFailed: {
    en: "Could not clear the account language. It is still stored on your account — please try again.",
    ar: "تعذّر مسح لغة الحساب. ما زالت محفوظة في حسابك — حاول مرة أخرى.",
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
    en: "Demo complete — profile values were not saved. Language is saved separately, above.",
    ar: "اكتمل التجريبي — لم تُحفظ قيم الملف. اللغة تُحفظ بشكل منفصل أعلاه.",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA ONE — planned, not deployed.",
    ar: "فيفانتيا نوفا ONE — مخطط، غير منشور.",
  },
} as const;
