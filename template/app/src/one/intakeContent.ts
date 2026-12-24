// Public intake copy (Stage 5/7 UI, prototype). Labelled demo: the form
// sends and stores nothing. There is deliberately NO medical-details
// field and no upload: medical information is Restricted and
// coordinator-only, never collected on a public form or over WhatsApp.
export const intakeContent = {
  brand: { en: "VIVANTIA NOVA", ar: "فيفانتيا نوفا" },
  prototypeBadge: { en: "PLANNED — PROTOTYPE", ar: "مخطط — نموذج أولي" },
  title: { en: "Request a service", ar: "طلب خدمة" },
  subtitle: {
    en: "Tell us what you need. A coordinator reviews every request before anything is scheduled.",
    ar: "أخبرنا بما تحتاجه. يراجع المنسق كل طلب قبل جدولة أي شيء.",
  },
  demoNotice: {
    en: "Demo only: this form sends and stores nothing. No request is received until the service launches. Contact details REQUIRED.",
    ar: "تجريبي فقط: هذا النموذج لا يُرسل ولا يحفظ شيئاً. لا يُستلم أي طلب حتى إطلاق الخدمة. بيانات الاتصال مطلوبة (REQUIRED).",
  },
  medicalWarning: {
    en: "Never include medical details here. Medical coordination is handled privately by the Medical Coordinator only. For emergencies, contact emergency services.",
    ar: "لا تُدخل أي تفاصيل طبية هنا. التنسيق الطبي يتم بشكل خاص عبر منسق القطاع الطبي فقط. في الطوارئ، تواصل مع خدمات الطوارئ.",
  },
  nameLabel: { en: "Your name", ar: "اسمك" },
  organisationLabel: { en: "Organisation (optional)", ar: "الجهة (اختياري)" },
  emailLabel: { en: "Email", ar: "البريد الإلكتروني" },
  phoneLabel: { en: "Phone (optional)", ar: "الهاتف (اختياري)" },
  divisionLabel: { en: "Service area", ar: "مجال الخدمة" },
  divisionLogistics: { en: "Logistics", ar: "الخدمات اللوجستية" },
  divisionMedical: {
    en: "Medical coordination (no medical details here)",
    ar: "التنسيق الطبي (بدون تفاصيل طبية هنا)",
  },
  divisionConstruction: { en: "Construction", ar: "الإنشاءات" },
  divisionContracts: { en: "Contracts", ar: "العقود" },
  originLabel: { en: "From (city)", ar: "من (المدينة)" },
  destinationLabel: { en: "To (city)", ar: "إلى (المدينة)" },
  messageLabel: {
    en: "What do you need? (no medical details)",
    ar: "ما الذي تحتاجه؟ (بدون تفاصيل طبية)",
  },
  consentLabel: {
    en: "I agree to be contacted about this request. Privacy notice is a legal-review draft.",
    ar: "أوافق على التواصل معي بشأن هذا الطلب. إشعار الخصوصية مسودة قيد المراجعة القانونية.",
  },
  submitButton: { en: "Send request (demo)", ar: "إرسال الطلب (تجريبي)" },
  successMessage: {
    en: "Demo complete — nothing was sent or stored. When live, a coordinator would review and reply.",
    ar: "اكتمل التجريبي — لم يُرسل أو يُحفظ شيء. عند الإطلاق، سيراجع المنسق ويرد.",
  },
  errorMessage: {
    en: "Please complete name, a valid email, service area, and consent.",
    ar: "يرجى إكمال الاسم وبريد صحيح ومجال الخدمة والموافقة.",
  },
  languageToggle: { en: "العربية", ar: "English" },
  footer: {
    en: "VIVANTIA NOVA — planned for 2027. Company facts REQUIRED.",
    ar: "فيفانتيا نوفا — مخططة لعام 2027. بيانات الشركة مطلوبة (REQUIRED).",
  },
} as const;
