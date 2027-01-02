// Bilingual content for division coordinator prototypes (DEMO only).
export const divisionShared = {
  brand: { en: "VIVANTIA NOVA ONE", ar: "فيفانتيا نوفا ون" },
  prototypeBadge: { en: "PLANNED · PROTOTYPE · DEMO DATA", ar: "مخطط · نموذج أولي · بيانات تجريبية" },
  languageToggle: { en: "العربية", ar: "English" },
  demoNotice: {
    en: "Fictional demonstration data. Nothing is saved, sent or tracked. This division workspace is planned, not operating.",
    ar: "بيانات تجريبية خيالية. لا يُحفظ ولا يُرسل ولا يُتتبع شيء. مساحة عمل هذا القطاع مخططة وليست عاملة.",
  },
  queueTitle: { en: "Demo work queue", ar: "قائمة العمل التجريبية" },
  columns: {
    reference: { en: "Reference", ar: "المرجع" },
    item: { en: "Item", ar: "العنصر" },
    status: { en: "Status", ar: "الحالة" },
    owner: { en: "Owner role", ar: "الدور المسؤول" },
  },
  footer: {
    en: "VIVANTIA NOVA / فيفانتيا نوفا — planned enterprise platform. Company facts remain REQUIRED placeholders.",
    ar: "فيفانتيا نوفا — منصة مؤسسية مخططة. حقائق الشركة ما تزال عناصر نائبة مطلوبة.",
  },
};

export const contractsContent = {
  title: { en: "Contracts coordinator", ar: "منسق العقود" },
  subtitle: {
    en: "Contract register, milestones and document control — coordination only, no legal advice.",
    ar: "سجل العقود والمراحل وضبط المستندات — تنسيق فقط، دون استشارة قانونية.",
  },
  notice: {
    en: "No contract is approved or signed in this prototype. Approval authority and legal review remain REQUIRED decisions.",
    ar: "لا يُعتمد ولا يُوقّع أي عقد في هذا النموذج. صلاحية الاعتماد والمراجعة القانونية ما تزال قرارات مطلوبة.",
  },
  rows: [
    { reference: "DEMO-C-01", item: { en: "Framework agreement draft", ar: "مسودة اتفاقية إطارية" }, status: { en: "In review", ar: "قيد المراجعة" }, owner: { en: "Contracts Manager", ar: "مدير العقود" } },
    { reference: "DEMO-C-02", item: { en: "Milestone evidence pack", ar: "حزمة أدلة مرحلة" }, status: { en: "Awaiting documents", ar: "بانتظار المستندات" }, owner: { en: "Coordinator", ar: "منسق" } },
    { reference: "DEMO-C-03", item: { en: "Renewal date check", ar: "فحص تاريخ التجديد" }, status: { en: "Draft", ar: "مسودة" }, owner: { en: "Viewer / Auditor", ar: "مشاهد / مدقق" } },
  ],
};

export const constructionContent = {
  title: { en: "Construction coordinator", ar: "منسق الإنشاءات" },
  subtitle: {
    en: "Site work orders, materials movement and evidence — planned coordination workspace.",
    ar: "أوامر عمل الموقع وحركة المواد والأدلة — مساحة تنسيق مخططة.",
  },
  notice: {
    en: "No site, project or licence is claimed. Safety rules govern any future field use; this prototype issues no instruction.",
    ar: "لا يُدّعى وجود موقع أو مشروع أو ترخيص. قواعد السلامة تحكم أي استخدام ميداني مستقبلي؛ هذا النموذج لا يصدر تعليمات.",
  },
  rows: [
    { reference: "DEMO-B-01", item: { en: "Materials delivery window", ar: "نافذة تسليم مواد" }, status: { en: "Planned", ar: "مخطط" }, owner: { en: "Dispatcher", ar: "مسؤول الإرسال" } },
    { reference: "DEMO-B-02", item: { en: "Site evidence checklist", ar: "قائمة أدلة الموقع" }, status: { en: "In review", ar: "قيد المراجعة" }, owner: { en: "Coordinator", ar: "منسق" } },
    { reference: "DEMO-B-03", item: { en: "Equipment movement request", ar: "طلب حركة معدات" }, status: { en: "Draft", ar: "مسودة" }, owner: { en: "Coordinator", ar: "منسق" } },
  ],
};

export const medicalContent = {
  title: { en: "Medical coordinator", ar: "منسق القطاع الطبي" },
  subtitle: {
    en: "Coordination-only workspace for approved medical-sector logistics scope.",
    ar: "مساحة تنسيق فقط لنطاق الخدمات اللوجستية للقطاع الطبي المعتمد.",
  },
  notice: {
    en: "Restricted: medical information is coordinator-only — never in notifications, WhatsApp or public forms. No clinical treatment, hospital, pharmacy or patient-facing service is offered or implied. For emergencies contact local emergency services.",
    ar: "مقيّد: المعلومات الطبية للمنسق فقط — أبداً في الإشعارات أو واتساب أو النماذج العامة. لا تُعرض ولا يُلمّح إلى علاج سريري أو مستشفى أو صيدلية أو خدمة للمرضى. للطوارئ تواصل مع خدمات الطوارئ المحلية.",
  },
  rows: [
    { reference: "DEMO-M-01", item: { en: "Restricted coordination request", ar: "طلب تنسيق مقيّد" }, status: { en: "Coordinator only", ar: "للمنسق فقط" }, owner: { en: "Medical Coordinator", ar: "منسق القطاع الطبي" } },
    { reference: "DEMO-M-02", item: { en: "Licensed-scope verification", ar: "التحقق من النطاق المرخص" }, status: { en: "REQUIRED", ar: "مطلوب" }, owner: { en: "Medical Coordinator", ar: "منسق القطاع الطبي" } },
  ],
};
