// VIVANTIA NOVA — landing sections content (EN/AR pairs).
// Source of truth is React/Wasp (mu correction 2026-12-24): sections that
// previously existed only in the standalone HTML preview now live here.
// No invented licences/clients/projects/statistics; ONE planned/prototype;
// medical coordination-only, Restricted; contacts REQUIRED placeholders.
import type { Localized } from "../auth/authContent";

export const divisionsSection = {
  kicker: { en: "Our Business", ar: "أعمالنا" },
  title: { en: "Four divisions. One enterprise.", ar: "أربعة قطاعات. مؤسسة واحدة." },
  intro: {
    en: "Activities are proposed until verified against the company's actual commercial registration and licences. Nothing here claims a licence, client or project that has not been evidenced.",
    ar: "الأنشطة مقترحة حتى يتم التحقق منها مقابل السجل التجاري والتراخيص الفعلية للشركة. لا يدّعي أي محتوى هنا ترخيصاً أو عميلاً أو مشروعاً لم يتم إثباته.",
  },
  divisions: [
    {
      code: "01",
      name: { en: "VIVANTIA NOVA LOGISTICS", ar: "فيفانتيا نوفا للخدمات اللوجستية" },
      description: {
        en: "Company fleet, employed drivers, dispatch and delivery — the first operating focus.",
        ar: "أسطول الشركة والسائقون الموظفون والإرسال والتسليم — محور التشغيل الأول.",
      },
      href: "/logistics",
    },
    {
      code: "02",
      name: { en: "VIVANTIA NOVA MEDICAL", ar: "فيفانتيا نوفا للقطاع الطبي" },
      description: {
        en: "Restricted to the approved licensed scope. No clinical, hospital or pharmacy services are implied.",
        ar: "مقيد بالنطاق المرخص المعتمد. لا يُقصد أي خدمات سريرية أو مستشفيات أو صيدليات.",
      },
      href: "/medical",
    },
    {
      code: "03",
      name: { en: "VIVANTIA NOVA CONSTRUCTION", ar: "فيفانتيا نوفا للإنشاءات" },
      description: {
        en: "Construction coordination with documented progress, safety and handover evidence.",
        ar: "تنسيق الإنشاءات مع توثيق التقدم والسلامة وأدلة التسليم.",
      },
      href: "/construction",
    },
    {
      code: "04",
      name: { en: "VIVANTIA NOVA CONTRACTS", ar: "فيفانتيا نوفا للعقود" },
      description: {
        en: "Contract lifecycle, obligations, approvals and a complete audit trail.",
        ar: "دورة حياة العقود والالتزامات والاعتمادات وسجل تدقيق كامل.",
      },
      href: "/contracts",
    },
  ],
} satisfies Record<string, Localized | unknown>;

export const oneSection = {
  kicker: { en: "Highlighted Platform", ar: "المنصة المميزة" },
  title: {
    en: "VIVANTIA NOVA ONE — one operating system for the enterprise",
    ar: "فيفانتيا نوفا ون — نظام تشغيل واحد للمؤسسة",
  },
  badge: { en: "PLANNED · PROTOTYPE", ar: "مخطط · نموذج أولي" },
  description: {
    en: "A planned internal platform — logistics first, for roughly 50–200 initial internal users, on web, iOS and Android. It is not a deployed product or an external SaaS offering.",
    ar: "منصة داخلية مخططة — اللوجستيات أولاً، لنحو ٥٠–٢٠٠ مستخدم داخلي أولي، على الويب وiOS وأندرويد. ليست منتجاً منشوراً ولا خدمة SaaS خارجية.",
  },
  points: [
    { en: "Server-side authorization and a full audit trail", ar: "تفويض من جهة الخادم وسجل تدقيق كامل" },
    { en: "Arabic RTL and English LTR as first-class languages", ar: "العربية RTL والإنجليزية LTR لغتان أساسيتان" },
    { en: "Medical information restricted and coordinator-only", ar: "المعلومات الطبية مقيدة وللمنسق فقط" },
  ] as Localized[],
  pipeline: [
    { en: "Draft", ar: "مسودة" }, { en: "Ready", ar: "جاهزة" },
    { en: "Assigned", ar: "مُسندة" }, { en: "Dispatched", ar: "مُرسلة" },
    { en: "Picked Up", ar: "تم الاستلام" }, { en: "In Transit", ar: "قيد النقل" },
    { en: "Delivered", ar: "تم التسليم" },
  ] as Localized[],
  cta: { en: "Talk to Us", ar: "تحدث إلينا" },
};

export const principlesSection = {
  kicker: { en: "Our Principles", ar: "مبادئنا" },
  title: { en: "No invented proof. Ever.", ar: "لا أدلة مختلقة. أبداً." },
  intro: {
    en: "Where a template would show testimonials, we show the rules we will be judged by — until real, evidenced results exist.",
    ar: "حيث يعرض القالب شهادات، نعرض القواعد التي سنُحاسَب بها — حتى توجد نتائج حقيقية موثقة.",
  },
  principles: [
    {
      title: { en: "Evidence first", ar: "الأدلة أولاً" },
      quote: {
        en: "Every claim carries its evidence — licence, test result, or labelled placeholder.",
        ar: "كل ادعاء يحمل دليله — ترخيص أو نتيجة اختبار أو عنصر نائب مُعلَّم.",
      },
    },
    {
      title: { en: "Bilingual by design", ar: "ثنائية اللغة بالتصميم" },
      quote: {
        en: "Arabic and English are designed together, not translated afterwards.",
        ar: "تُصمم العربية والإنجليزية معاً، لا تُترجم إحداهما لاحقاً.",
      },
    },
    {
      title: { en: "Privacy by default", ar: "الخصوصية افتراضياً" },
      quote: {
        en: "Sensitive information stays restricted — never in notifications or public forms.",
        ar: "تبقى المعلومات الحساسة مقيدة — أبداً في الإشعارات أو النماذج العامة.",
      },
    },
  ],
};

export const capabilitiesSection = {
  kicker: { en: "Capabilities", ar: "القدرات" },
  title: { en: "Built for control, not just activity", ar: "مبنية للتحكم، لا للنشاط فقط" },
  intro: {
    en: "Planned capabilities from the VIVANTIA NOVA specification. Each one ships only with tests, evidence and approval — never as a claim first.",
    ar: "قدرات مخططة من مواصفات فيفانتيا نوفا. كل قدرة تُطلق فقط مع اختبارات وأدلة واعتماد — أبداً كادعاء أولاً.",
  },
};

export const faqSection = {
  title: { en: "Questions, answered honestly", ar: "أسئلة، بإجابات صادقة" },
};

export const contactSection = {
  kicker: { en: "Contact", ar: "تواصل" },
  title: { en: "Start the conversation", ar: "ابدأ المحادثة" },
  demoNotice: {
    en: "Demo form — it sends and stores nothing. Real contact details are REQUIRED placeholders until supplied.",
    ar: "نموذج تجريبي — لا يرسل ولا يخزن شيئاً. بيانات التواصل الحقيقية عناصر نائبة مطلوبة حتى يتم تزويدها.",
  },
  medicalWarning: {
    en: "Never send medical or other sensitive personal information through this form.",
    ar: "لا ترسل أبداً معلومات طبية أو شخصية حساسة أخرى عبر هذا النموذج.",
  },
  name: { en: "Name", ar: "الاسم" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  division: { en: "Division", ar: "القطاع" },
  message: { en: "Message", ar: "الرسالة" },
  send: { en: "Send (demo)", ar: "إرسال (تجريبي)" },
  success: {
    en: "Demo only — nothing was sent or stored.",
    ar: "تجريبي فقط — لم يُرسل أو يُخزن شيء.",
  },
  invalidEmail: { en: "Enter a valid email address.", ar: "أدخل بريداً إلكترونياً صحيحاً." },
  required: { en: "REQUIRED", ar: "مطلوب" },
};
