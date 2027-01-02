// Admin users/roles prototype content (V18, EN/AR). DEMO fictional users.
import type { Localized } from "../auth/authContent";
import type { Division, Role } from "../logistics/rbac";

export const adminUsersContent = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ون" },
  title: { en: "Users & Roles", ar: "المستخدمون والأدوار" },
  subtitle: { en: "Role grants resolved server-side from UserRole — never from the client.", ar: "تُحسم منح الأدوار من جهة الخادم من سجل الأدوار — أبداً من العميل." },
  prototypeBadge: { en: "PLANNED · PROTOTYPE", ar: "مخطط · نموذج أولي" },
  languageToggle: { en: "العربية", ar: "English" },
  demoNotice: { en: "DEMO fictional users only. Grant/revoke actions are disabled in this prototype; real changes are audited (ROLE_GRANTED / ROLE_REVOKED) and require Owner/Admin + MFA.", ar: "مستخدمون تجريبيون وهميون فقط. إجراءات المنح والإلغاء معطلة في هذا النموذج؛ التغييرات الحقيقية مدققة وتتطلب المالك/المسؤول مع التحقق الثنائي." },
  medicalNotice: { en: "Medical Coordinator is a separate grant. Owner/Admin does not include medical access.", ar: "منسق القطاع الطبي منح مستقل. دور المالك/المسؤول لا يشمل الوصول الطبي." },
  tableTitle: { en: "Demo role grants", ar: "منح الأدوار التجريبية" },
  orgWide: { en: "Organisation-wide", ar: "على مستوى المنظمة" },
  active: { en: "Active", ar: "نشط" },
  revoked: { en: "Revoked", ar: "ملغى" },
  grantAction: { en: "Grant role (disabled)", ar: "منح دور (معطل)" },
  revokeAction: { en: "Revoke (disabled)", ar: "إلغاء (معطل)" },
  columns: {
    user: { en: "User", ar: "المستخدم" },
    role: { en: "Role", ar: "الدور" },
    division: { en: "Division", ar: "القسم" },
    status: { en: "Status", ar: "الحالة" },
    action: { en: "Action", ar: "الإجراء" },
  } as Record<string, Localized>,
  divisionLabels: {
    LOGISTICS: { en: "Logistics", ar: "الخدمات اللوجستية" },
    MEDICAL: { en: "Medical", ar: "القطاع الطبي" },
    CONSTRUCTION: { en: "Construction", ar: "الإنشاءات" },
    CONTRACTS: { en: "Contracts", ar: "العقود" },
  } as Record<Division, Localized>,
  footer: { en: "VIVANTIA NOVA ONE is planned, not deployed. No real users exist yet.", ar: "فيفانتيا نوفا ون منصة مخططة وليست منشورة. لا يوجد مستخدمون حقيقيون بعد." },
};

export interface DemoGrant { user: string; role: Role; division: Division | null; revoked: boolean }
export const demoGrants: DemoGrant[] = [
  { user: "DEMO owner", role: "OWNER_ADMIN", division: null, revoked: false },
  { user: "DEMO coordinator", role: "COORDINATOR", division: "LOGISTICS", revoked: false },
  { user: "DEMO medical coordinator", role: "MEDICAL_COORDINATOR", division: "MEDICAL", revoked: false },
  { user: "DEMO dispatcher", role: "DISPATCHER", division: "LOGISTICS", revoked: false },
  { user: "DEMO driver", role: "DRIVER", division: "LOGISTICS", revoked: false },
  { user: "DEMO former driver", role: "DRIVER", division: "LOGISTICS", revoked: true },
];
