// VIVANTIA NOVA / فيفانتيا نوفا — Stage 5 corporate pages content source.
// One bilingual source for all pages; strings reused from the standalone
// pack pages (render-verified EN/AR). No invented facts: unsupplied legal /
// contact details stay REQUIRED placeholders. Medical = coordination only,
// Restricted/coordinator-only, no clinical implication. ONE = planned.
// Gold/green tokens from the supplied logo; gold-text #8a5a12 for small
// text on light (WCAG AA 5.42:1 on pearl; deep gold #d19841 failed at 2.33:1).
export type Lang = "en" | "ar";
export interface Localized { en: string; ar: string }
export interface PageSection { heading: Localized; body: Localized; href?: string; linkLabel?: Localized }
export interface CorporatePage { kicker: Localized; title: Localized; intro: Localized; notice?: Localized; sections: PageSection[] }

export const navLinks: { href: string; label: Localized }[] = [
  { href: "/", label: { en: "Home", ar: "الرئيسية" } },
  { href: "/about", label: { en: "About", ar: "من نحن" } },
  { href: "/divisions", label: { en: "Our Business", ar: "أعمالنا" } },
  { href: "/contact", label: { en: "Contact", ar: "تواصل معنا" } },
];
export const footerLinks: { href: string; label: Localized }[] = [
  { href: "/about", label: { en: "About", ar: "من نحن" } },
  { href: "/divisions", label: { en: "Our Business", ar: "أعمالنا" } },
  { href: "/logistics", label: { en: "Logistics", ar: "الخدمات اللوجستية" } },
  { href: "/medical", label: { en: "Medical", ar: "القطاع الطبي" } },
  { href: "/construction", label: { en: "Construction", ar: "الإنشاءات" } },
  { href: "/contracts", label: { en: "Contracts", ar: "العقود" } },
  { href: "/contact", label: { en: "Contact", ar: "تواصل معنا" } },
  { href: "/privacy", label: { en: "Privacy", ar: "الخصوصية" } },
  { href: "/terms", label: { en: "Terms", ar: "الشروط" } },
];
export const shellText = {
  tagline: { en: "A United Enterprise for a Smarter Tomorrow.", ar: "مؤسسة متكاملة نحو مستقبل أكثر ذكاءً." },
  legalLine: { en: "Legal name / CR / address / phone / email:", ar: "الاسم القانوني / السجل التجاري / العنوان / الهاتف / البريد:" },
  company: { en: "Company", ar: "الشركة" },
  honestHeading: { en: "Honest status", ar: "الحالة الصادقة" },
  honestBody: { en: "Planned enterprise for 2027. Activities are proposed until verified; no licence, client, project or statistic is claimed without evidence.", ar: "مؤسسة مخططة لعام 2027. الأنشطة مقترحة حتى يتم التحقق منها؛ لا يُدّعى أي ترخيص أو عميل أو مشروع أو إحصائية دون دليل." },
  copyright: { en: "© 2027 VIVANTIA NOVA / فيفانتيا نوفا — planned enterprise. Progress. Connected.", ar: "© 2027 فيفانتيا نوفا / VIVANTIA NOVA — مؤسسة مخططة. نتقدم معاً." },
  ctaTitle: { en: "Talk to VIVANTIA NOVA", ar: "تحدث إلى فيفانتيا نوفا" },
  ctaBody: { en: "Real contact details are REQUIRED placeholders until supplied. The contact form is a labelled demo.", ar: "بيانات التواصل الحقيقية عناصر نائبة مطلوبة حتى يتم تزويدها. نموذج التواصل تجريبي ومُعلَّم كذلك." },
  ctaButton: { en: "Contact", ar: "تواصل معنا" },
  logoAlt: { en: "VIVANTIA NOVA logo", ar: "شعار فيفانتيا نوفا" },
};

export const pagesContent: Record<string, CorporatePage> = {
  "about": {
    "kicker": {
      "en": "ABOUT",
      "ar": "من نحن"
    },
    "title": {
      "en": "One enterprise, built on evidence",
      "ar": "مؤسسة واحدة، مبنية على الأدلة"
    },
    "intro": {
      "en": "VIVANTIA NOVA / فيفانتيا نوفا is a planned Saudi parent enterprise for 2027, coordinating logistics, medical services, construction and contracts under one bilingual brand.",
      "ar": "فيفانتيا نوفا / VIVANTIA NOVA مؤسسة سعودية أم مخططة لعام 2027، تنسّق الخدمات اللوجستية والطبية والإنشاءات والعقود تحت علامة واحدة ثنائية اللغة."
    },
    "sections": [
      {
        "heading": {
          "en": "What we are",
          "ar": "من نحن"
        },
        "body": {
          "en": "A parent enterprise designed so four operating divisions share one control system, one audit trail and one standard of proof.",
          "ar": "مؤسسة أم مصممة بحيث تتشارك أربعة قطاعات تشغيلية نظام تحكم واحداً وسجل تدقيق واحداً ومعيار إثبات واحداً."
        }
      },
      {
        "heading": {
          "en": "What we are not claiming",
          "ar": "ما لا ندّعيه"
        },
        "body": {
          "en": "No licence, client, project, partner or statistic is claimed on this site without evidence. Unsupplied facts are marked REQUIRED.",
          "ar": "لا يُدّعى في هذا الموقع أي ترخيص أو عميل أو مشروع أو شريك أو إحصائية دون دليل. الحقائق غير المزوّدة مُعلَّمة بأنها مطلوبة."
        }
      },
      {
        "heading": {
          "en": "How we will work",
          "ar": "كيف سنعمل"
        },
        "body": {
          "en": "Bilingual by design, privacy by default, and approvals as recorded events — never silent edits.",
          "ar": "ثنائية اللغة بالتصميم، والخصوصية افتراضياً، والاعتمادات كأحداث مسجلة — لا تعديلات صامتة أبداً."
        }
      },
      {
        "heading": {
          "en": "VIVANTIA NOVA ONE",
          "ar": "فيفانتيا نوفا ون"
        },
        "body": {
          "en": "Our planned internal operations platform, logistics first. A prototype direction, not a deployed product or public SaaS.",
          "ar": "منصة عملياتنا الداخلية المخططة، الخدمات اللوجستية أولاً. اتجاه نموذج أولي، لا منتج منشور ولا خدمة عامة."
        }
      },
      {
        "heading": {
          "en": "Leadership",
          "ar": "القيادة"
        },
        "body": {
          "en": "Leadership names, roles and biographies: REQUIRED — to be supplied and verified before publication.",
          "ar": "أسماء القيادة وأدوارها وسيرها: مطلوبة — تُزوّد ويتم التحقق منها قبل النشر."
        }
      },
      {
        "heading": {
          "en": "Legal identity",
          "ar": "الهوية القانونية"
        },
        "body": {
          "en": "Legal name, commercial registration, address and licences: REQUIRED — pending company documents.",
          "ar": "الاسم القانوني والسجل التجاري والعنوان والتراخيص: مطلوبة — بانتظار مستندات الشركة."
        }
      }
    ]
  },
  "divisions": {
    "kicker": {
      "en": "OUR BUSINESS",
      "ar": "أعمالنا"
    },
    "title": {
      "en": "Four divisions. One enterprise.",
      "ar": "أربعة قطاعات. مؤسسة واحدة."
    },
    "intro": {
      "en": "Activities are proposed until verified against the company's actual commercial registration and licences.",
      "ar": "الأنشطة مقترحة حتى يتم التحقق منها مقابل السجل التجاري والتراخيص الفعلية للشركة."
    },
    "sections": [
      {
        "heading": {
          "en": "VIVANTIA NOVA LOGISTICS",
          "ar": "فيفانتيا نوفا للخدمات اللوجستية"
        },
        "body": {
          "en": "Company fleet, employed drivers, dispatch and delivery — the first operating focus.",
          "ar": "أسطول الشركة والسائقون الموظفون والإرسال والتسليم — محور التشغيل الأول."
        },
        "href": "/logistics",
        "linkLabel": {
          "en": "Explore →",
          "ar": "استكشف ←"
        }
      },
      {
        "heading": {
          "en": "VIVANTIA NOVA MEDICAL",
          "ar": "فيفانتيا نوفا للقطاع الطبي"
        },
        "body": {
          "en": "Coordination only, restricted to the approved licensed scope. No clinical services implied.",
          "ar": "تنسيق فقط، مقيد بالنطاق المرخّص المعتمد. لا خدمات سريرية مقصودة."
        },
        "href": "/medical",
        "linkLabel": {
          "en": "Explore →",
          "ar": "استكشف ←"
        }
      },
      {
        "heading": {
          "en": "VIVANTIA NOVA CONSTRUCTION",
          "ar": "فيفانتيا نوفا للإنشاءات"
        },
        "body": {
          "en": "Construction coordination with documented progress, safety and handover evidence.",
          "ar": "تنسيق الإنشاءات مع توثيق التقدم والسلامة وأدلة التسليم."
        },
        "href": "/construction",
        "linkLabel": {
          "en": "Explore →",
          "ar": "استكشف ←"
        }
      },
      {
        "heading": {
          "en": "VIVANTIA NOVA CONTRACTS",
          "ar": "فيفانتيا نوفا للعقود"
        },
        "body": {
          "en": "Contract lifecycle, obligations, approvals and a complete audit trail.",
          "ar": "دورة حياة العقود والالتزامات والاعتمادات وسجل تدقيق كامل."
        },
        "href": "/contracts",
        "linkLabel": {
          "en": "Explore →",
          "ar": "استكشف ←"
        }
      }
    ]
  },
  "logistics": {
    "kicker": {
      "en": "LOGISTICS",
      "ar": "الخدمات اللوجستية"
    },
    "title": {
      "en": "Logistics — فيفانتيا نوفا للخدمات اللوجستية",
      "ar": "الخدمات اللوجستية — فيفانتيا نوفا للخدمات اللوجستية"
    },
    "intro": {
      "en": "Planned first operating focus: company-owned vehicles, company-employed drivers, and dispatch control with a full audit trail. Proposed activity until verified.",
      "ar": "محور التشغيل الأول المخطط: مركبات مملوكة للشركة وسائقون موظفون وتحكم في الإرسال بسجل تدقيق كامل. نشاط مقترح حتى يتم التحقق منه."
    },
    "sections": [
      {
        "heading": {
          "en": "Dispatch control",
          "ar": "التحكم في الإرسال"
        },
        "body": {
          "en": "Shipment lifecycle from draft to delivered, with allowed transitions per role and no unauthorised backdating.",
          "ar": "دورة حياة الشحنة من المسودة إلى التسليم، مع انتقالات مسموحة حسب الدور ودون تأريخ رجعي غير مصرح."
        }
      },
      {
        "heading": {
          "en": "Fleet & drivers",
          "ar": "الأسطول والسائقون"
        },
        "body": {
          "en": "Vehicles and drivers assigned with documented responsibility for every movement.",
          "ar": "مركبات وسائقون يُسندون بمسؤولية موثقة عن كل حركة."
        }
      },
      {
        "heading": {
          "en": "Evidence",
          "ar": "الأدلة"
        },
        "body": {
          "en": "Delivery and exception records tied to each shipment. No GPS or proof-of-delivery claim until a provider and process exist.",
          "ar": "سجلات تسليم واستثناءات مرتبطة بكل شحنة. لا ادّعاء بتتبع أو إثبات تسليم حتى يوجد مزود وعملية."
        }
      },
      {
        "heading": {
          "en": "Licences & scope",
          "ar": "التراخيص والنطاق"
        },
        "body": {
          "en": "Transport licences, fleet size, coverage areas and clients: REQUIRED — none claimed here.",
          "ar": "تراخيص النقل وحجم الأسطول ومناطق التغطية والعملاء: مطلوبة — لا يُدّعى أي منها هنا."
        }
      }
    ]
  },
  "medical": {
    "kicker": {
      "en": "MEDICAL",
      "ar": "القطاع الطبي"
    },
    "title": {
      "en": "Medical — فيفانتيا نوفا للقطاع الطبي",
      "ar": "القطاع الطبي — فيفانتيا نوفا للقطاع الطبي"
    },
    "intro": {
      "en": "Coordination only, restricted to the company's actual approved licensed scope once verified. This page does not offer or imply clinical treatment, hospital operation, pharmacy operation or patient-facing services.",
      "ar": "تنسيق فقط، مقيد بالنطاق المرخّص المعتمد فعلياً للشركة بعد التحقق منه. لا تعرض هذه الصفحة ولا تعني علاجاً سريرياً أو تشغيل مستشفى أو صيدلية أو خدمات موجهة للمرضى."
    },
    "notice": {
      "en": "If you need medical care, contact a licensed healthcare provider or emergency services directly — this site cannot help with treatment.",
      "ar": "إذا كنت بحاجة إلى رعاية طبية، تواصل مباشرة مع مزود رعاية صحية مرخّص أو خدمات الطوارئ — هذا الموقع لا يستطيع المساعدة في العلاج."
    },
    "sections": [
      {
        "heading": {
          "en": "Restricted by design",
          "ar": "مقيد بالتصميم"
        },
        "body": {
          "en": "Medical information is Restricted and coordinator-only — never in notifications, public forms or WhatsApp.",
          "ar": "المعلومات الطبية مقيدة وللمنسقين فقط — لا في الإشعارات ولا النماذج العامة ولا واتساب أبداً."
        }
      },
      {
        "heading": {
          "en": "Licence-bound scope",
          "ar": "نطاق مرتبط بالترخيص"
        },
        "body": {
          "en": "Any medical activity stays inside the approved commercial scope and applicable licences. Scope details: REQUIRED.",
          "ar": "أي نشاط طبي يبقى داخل النطاق التجاري المعتمد والتراخيص المطبقة. تفاصيل النطاق: مطلوبة."
        }
      },
      {
        "heading": {
          "en": "No patient services claimed",
          "ar": "لا خدمات مرضى مدّعاة"
        },
        "body": {
          "en": "No diagnosis, treatment, dispensing or clinical service is offered or implied on this site.",
          "ar": "لا يُعرض أو يُقصد أي تشخيص أو علاج أو صرف أدوية أو خدمة سريرية في هذا الموقع."
        }
      }
    ]
  },
  "construction": {
    "kicker": {
      "en": "CONSTRUCTION",
      "ar": "الإنشاءات"
    },
    "title": {
      "en": "Construction — فيفانتيا نوفا للإنشاءات",
      "ar": "الإنشاءات — فيفانتيا نوفا للإنشاءات"
    },
    "intro": {
      "en": "Planned construction coordination with documented progress, safety and handover evidence. Proposed activity until verified; no project is claimed here.",
      "ar": "تنسيق إنشاءات مخطط مع توثيق التقدم والسلامة وأدلة التسليم. نشاط مقترح حتى يتم التحقق منه؛ لا يُدّعى أي مشروع هنا."
    },
    "sections": [
      {
        "heading": {
          "en": "Progress evidence",
          "ar": "أدلة التقدم"
        },
        "body": {
          "en": "Site progress recorded against plan, with dated evidence for every claim.",
          "ar": "تقدم الموقع مسجل مقابل الخطة، مع أدلة مؤرخة لكل ادّعاء."
        }
      },
      {
        "heading": {
          "en": "Safety first",
          "ar": "السلامة أولاً"
        },
        "body": {
          "en": "Safety standards and site rules govern production; brand never overrides safety markings.",
          "ar": "معايير السلامة وقواعد الموقع تحكم الإنتاج؛ العلامة لا تتجاوز علامات السلامة أبداً."
        }
      },
      {
        "heading": {
          "en": "Handover",
          "ar": "التسليم"
        },
        "body": {
          "en": "Structured handover records so what was built, checked and accepted is provable.",
          "ar": "سجلات تسليم منظمة بحيث يمكن إثبات ما بُني وفُحص وقُبل."
        }
      },
      {
        "heading": {
          "en": "Licences & projects",
          "ar": "التراخيص والمشاريع"
        },
        "body": {
          "en": "Contractor classification, licences and project history: REQUIRED — none claimed here.",
          "ar": "تصنيف المقاول والتراخيص وسجل المشاريع: مطلوبة — لا يُدّعى أي منها هنا."
        }
      }
    ]
  },
  "contracts": {
    "kicker": {
      "en": "CONTRACTS",
      "ar": "العقود"
    },
    "title": {
      "en": "Contracts — فيفانتيا نوفا للعقود",
      "ar": "العقود — فيفانتيا نوفا للعقود"
    },
    "intro": {
      "en": "Planned contract lifecycle control: obligations, milestones, approvals and renewal alerts, with a complete audit trail.",
      "ar": "تحكم مخطط في دورة حياة العقود: الالتزامات والمعالم والاعتمادات وتنبيهات التجديد، مع سجل تدقيق كامل."
    },
    "sections": [
      {
        "heading": {
          "en": "Obligations register",
          "ar": "سجل الالتزامات"
        },
        "body": {
          "en": "Every obligation owned, dated and evidenced — nothing tracked from memory.",
          "ar": "كل التزام له مسؤول وتاريخ ودليل — لا شيء يُتتبع من الذاكرة."
        }
      },
      {
        "heading": {
          "en": "Approvals as events",
          "ar": "الاعتمادات كأحداث"
        },
        "body": {
          "en": "Approvals are recorded events with actor and timestamp, never silent edits.",
          "ar": "الاعتمادات أحداث مسجلة بالفاعل والوقت، لا تعديلات صامتة أبداً."
        }
      },
      {
        "heading": {
          "en": "Renewals & alerts",
          "ar": "التجديدات والتنبيهات"
        },
        "body": {
          "en": "Renewal and expiry alerts routed to the role meant to act on them.",
          "ar": "تنبيهات التجديد والانتهاء موجهة للدور المسؤول عن التصرف."
        }
      },
      {
        "heading": {
          "en": "Legal review",
          "ar": "المراجعة القانونية"
        },
        "body": {
          "en": "Contract templates and terms require qualified Saudi legal review before use: REQUIRED.",
          "ar": "قوالب العقود وشروطها تتطلب مراجعة قانونية سعودية مؤهلة قبل الاستخدام: مطلوبة."
        }
      }
    ]
  },
  "privacy": {
    "kicker": {
      "en": "PRIVACY — DRAFT",
      "ar": "الخصوصية — مسودة"
    },
    "title": {
      "en": "Privacy notice (draft)",
      "ar": "إشعار الخصوصية (مسودة)"
    },
    "intro": {
      "en": "Draft only. No personal data is collected by this static demo site; the contact form sends and stores nothing.",
      "ar": "مسودة فقط. لا يجمع هذا الموقع التجريبي الثابت أي بيانات شخصية؛ نموذج التواصل لا يرسل ولا يخزّن شيئاً."
    },
    "notice": {
      "en": "DRAFT — LEGAL REVIEW REQUIRED. This page is a placeholder draft, not a published policy, and must be reviewed by a qualified Saudi legal adviser before use.",
      "ar": "مسودة — مراجعة قانونية مطلوبة. هذه الصفحة مسودة نائبة، ليست سياسة منشورة، ويجب أن يراجعها مستشار قانوني سعودي مؤهل قبل الاستخدام."
    },
    "sections": [
      {
        "heading": {
          "en": "What this draft covers",
          "ar": "ما تغطيه هذه المسودة"
        },
        "body": {
          "en": "Intended principles for a future published notice: purpose limitation, data minimisation, retention limits, security, transparency, and rights of access, correction and destruction, consistent with Saudi PDPL — to be confirmed by a qualified adviser.",
          "ar": "المبادئ المقصودة لإشعار مستقبلي منشور: تحديد الغرض، وتقليل البيانات، وحدود الاحتفاظ، والأمن، والشفافية، وحقوق الوصول والتصحيح والإتلاف، بما يتوافق مع نظام حماية البيانات الشخصية السعودي — على أن يؤكدها مستشار مؤهل."
        }
      },
      {
        "heading": {
          "en": "Medical information",
          "ar": "المعلومات الطبية"
        },
        "body": {
          "en": "Medical information is Restricted and coordinator-only. It must never be sent through public forms, notifications or WhatsApp.",
          "ar": "المعلومات الطبية مقيدة وللمنسقين فقط. يجب عدم إرسالها عبر النماذج العامة أو الإشعارات أو واتساب أبداً."
        }
      },
      {
        "heading": {
          "en": "Cookies and analytics",
          "ar": "ملفات تعريف الارتباط والتحليلات"
        },
        "body": {
          "en": "No analytics or advertising cookies are set by this demo. Any future use requires a reviewed notice and, where required, consent.",
          "ar": "لا يضع هذا النموذج التجريبي ملفات تحليلات أو إعلانات. أي استخدام مستقبلي يتطلب إشعاراً مراجعاً وموافقة حيثما لزم."
        }
      },
      {
        "heading": {
          "en": "Data controller",
          "ar": "المتحكم في البيانات"
        },
        "body": {
          "en": "Legal entity name, registration and privacy contact: REQUIRED.",
          "ar": "اسم الكيان القانوني والسجل وبيانات تواصل الخصوصية: مطلوبة."
        }
      }
    ]
  },
  "terms": {
    "kicker": {
      "en": "TERMS — DRAFT",
      "ar": "الشروط — مسودة"
    },
    "title": {
      "en": "Terms of use (draft)",
      "ar": "شروط الاستخدام (مسودة)"
    },
    "intro": {
      "en": "Draft only. Nothing on this site is an offer, quotation or commitment; activities and licences are proposed until verified.",
      "ar": "مسودة فقط. لا شيء في هذا الموقع عرض أو تسعيرة أو التزام؛ الأنشطة والتراخيص مقترحة حتى يتم التحقق منها."
    },
    "notice": {
      "en": "DRAFT — LEGAL REVIEW REQUIRED. This page is a placeholder draft, not a published policy, and must be reviewed by a qualified Saudi legal adviser before use.",
      "ar": "مسودة — مراجعة قانونية مطلوبة. هذه الصفحة مسودة نائبة، ليست سياسة منشورة، ويجب أن يراجعها مستشار قانوني سعودي مؤهل قبل الاستخدام."
    },
    "sections": [
      {
        "heading": {
          "en": "No offer or commitment",
          "ar": "لا عرض ولا التزام"
        },
        "body": {
          "en": "Content describes a planned enterprise for 2027. It does not offer services, prices or availability, and creates no contract.",
          "ar": "يصف المحتوى مؤسسة مخططة لعام 2027. لا يعرض خدمات أو أسعاراً أو توفراً، ولا ينشئ أي عقد."
        }
      },
      {
        "heading": {
          "en": "Accuracy",
          "ar": "الدقة"
        },
        "body": {
          "en": "Facts not yet supplied are marked REQUIRED. Do not rely on placeholder content for decisions.",
          "ar": "الحقائق غير المزوّدة بعد مُعلَّمة بأنها مطلوبة. لا تعتمد على المحتوى النائب في اتخاذ القرارات."
        }
      },
      {
        "heading": {
          "en": "Medical scope",
          "ar": "النطاق الطبي"
        },
        "body": {
          "en": "Nothing here offers clinical, hospital or pharmacy services. Medical activity, if any, is restricted to the approved licensed scope.",
          "ar": "لا يعرض هذا الموقع خدمات سريرية أو مستشفيات أو صيدليات. النشاط الطبي، إن وجد، مقيد بالنطاق المرخّص المعتمد."
        }
      },
      {
        "heading": {
          "en": "Governing terms",
          "ar": "الشروط الحاكمة"
        },
        "body": {
          "en": "Final terms, governing law and dispute process: REQUIRED — pending qualified Saudi legal review.",
          "ar": "الشروط النهائية والقانون الحاكم وعملية النزاعات: مطلوبة — بانتظار مراجعة قانونية سعودية مؤهلة."
        }
      }
    ]
  }
};

export const contactContent = {
  "kicker": {
    "en": "CONTACT",
    "ar": "تواصل معنا"
  },
  "title": {
    "en": "Start the conversation",
    "ar": "ابدأ المحادثة"
  },
  "intro": {
    "en": "Demo form — it sends and stores nothing. Real contact details are REQUIRED placeholders until supplied.",
    "ar": "نموذج تجريبي — لا يرسل ولا يخزّن شيئاً. بيانات التواصل الحقيقية عناصر نائبة مطلوبة حتى يتم تزويدها."
  },
  "warning": {
    "en": "Demo form — it sends and stores nothing. Never send medical or other sensitive personal information through this form.",
    "ar": "نموذج تجريبي — لا يرسل ولا يخزّن شيئاً. لا ترسل أبداً معلومات طبية أو شخصية حساسة عبر هذا النموذج."
  },
  "labels": {
    "name": {
      "en": "Name",
      "ar": "الاسم"
    },
    "email": {
      "en": "Email",
      "ar": "البريد الإلكتروني"
    },
    "division": {
      "en": "Division",
      "ar": "القطاع"
    },
    "message": {
      "en": "Message",
      "ar": "الرسالة"
    },
    "send": {
      "en": "Send (demo)",
      "ar": "إرسال (تجريبي)"
    }
  },
  "divisions": [
    {
      "en": "Logistics",
      "ar": "الخدمات اللوجستية"
    },
    {
      "en": "Medical (coordination only)",
      "ar": "القطاع الطبي (تنسيق فقط)"
    },
    {
      "en": "Construction",
      "ar": "الإنشاءات"
    },
    {
      "en": "Contracts",
      "ar": "العقود"
    }
  ],
  "detailsHeading": {
    "en": "Real contact details",
    "ar": "بيانات التواصل الحقيقية"
  },
  "detailsLine": {
    "en": "Address / phone / email / WhatsApp:",
    "ar": "العنوان / الهاتف / البريد / واتساب:"
  },
  "detailsNote": {
    "en": "Until real details are supplied and verified, this page cannot receive enquiries. Medical information must never be sent by WhatsApp or public form.",
    "ar": "حتى يتم تزويد بيانات حقيقية والتحقق منها، لا تستطيع هذه الصفحة تلقي الاستفسارات. يجب عدم إرسال المعلومات الطبية عبر واتساب أو النماذج العامة أبداً."
  },
  "success": {
    "en": "Demo only — nothing was sent or stored. Real contact details are REQUIRED placeholders.",
    "ar": "تجريبي فقط — لم يُرسل أو يُخزّن شيء. بيانات التواصل الحقيقية عناصر نائبة مطلوبة."
  },
  "error": {
    "en": "Please enter your name, a valid email and a message. (Demo — nothing is sent.)",
    "ar": "يرجى إدخال الاسم وبريد إلكتروني صحيح ورسالة. (تجريبي — لا يُرسل شيء.)"
  }
};
