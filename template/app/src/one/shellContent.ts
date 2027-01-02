// VIVANTIA NOVA ONE app shell content (V16, EN/AR pairs).
// ONE is a planned internal platform — prototype shell, fictional demo only.
import type { Localized } from "../auth/authContent";

export const shellContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ون" },
  prototypeBadge: { en: "PLANNED · PROTOTYPE", ar: "مخطط · نموذج أولي" },
  menu: { en: "MENU", ar: "القائمة" },
  languageToggle: { en: "العربية", ar: "English" },
  openSidebar: { en: "Open sidebar", ar: "فتح القائمة الجانبية" },
  closeSidebar: { en: "Close sidebar", ar: "إغلاق القائمة الجانبية" },
  medicalNotice: {
    en: "Medical information is Restricted and coordinator-only — never in notifications or public forms.",
    ar: "المعلومات الطبية مقيدة وللمنسق فقط — أبداً في الإشعارات أو النماذج العامة.",
  },
  items: {
    dashboard: { en: "Dashboard", ar: "لوحة المعلومات" },
    dispatch: { en: "Dispatch", ar: "الإرسال" },
    driver: { en: "Driver", ar: "السائق" },
    contracts: { en: "Contracts", ar: "العقود" },
    construction: { en: "Construction", ar: "الإنشاءات" },
    medical: { en: "Medical Coordination", ar: "التنسيق الطبي" },
    audit: { en: "Audit", ar: "التدقيق" },
    users: { en: "Users & Roles", ar: "المستخدمون والأدوار" },
    settings: { en: "Settings", ar: "الإعدادات" },
    website: { en: "Website", ar: "الموقع" },
  } as Record<string, Localized>,
};
