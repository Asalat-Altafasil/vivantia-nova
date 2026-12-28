// VIVANTIA NOVA / فيفانتيا نوفا — bilingual auth copy source (Stage 4).
// PROPOSED copy, wired into login/signup (V20) and request-reset/
// reset/verify (V21) custom forms; wasp compile passed 2026-12-26. Per ADR-004 (PROPOSED): email auth
// baseline, MFA required for admins where supported, social providers only if
// mu approves each one — so this copy makes NO social-login claim.
// Medical information is Restricted/coordinator-only and never appears here.
export type Lang = "en" | "ar";
export interface Localized { en: string; ar: string }

export const authContent = {
  brand: { en: "VIVANTIA NOVA", ar: "فيفانتيا نوفا" },
  internalNotice: {
    en: "Internal system. Access is limited to authorised VIVANTIA NOVA users.",
    ar: "نظام داخلي. يقتصر الوصول على مستخدمي فيفانتيا نوفا المصرّح لهم.",
  },
  login: {
    title: { en: "Sign in", ar: "تسجيل الدخول" },
    subtitle: { en: "Sign in with your work email.", ar: "سجّل الدخول ببريدك الإلكتروني للعمل." },
    emailLabel: { en: "Work email", ar: "البريد الإلكتروني للعمل" },
    emailPlaceholder: { en: "name@company.example", ar: "name@company.example" },
    passwordLabel: { en: "Password", ar: "كلمة المرور" },
    submit: { en: "Sign in", ar: "تسجيل الدخول" },
    submitting: { en: "Signing in…", ar: "جارٍ تسجيل الدخول…" },
    forgotPassword: { en: "Forgot your password?", ar: "نسيت كلمة المرور؟" },
    noAccount: { en: "No account yet?", ar: "ليس لديك حساب بعد؟" },
    createAccount: { en: "Create an account", ar: "إنشاء حساب" },
    invalidCredentials: {
      en: "Email or password is incorrect. Check both and try again.",
      ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق منهما وحاول مجدداً.",
    },
    emailNotVerified: {
      en: "Verify your email first — we sent you a verification link.",
      ar: "تحقق من بريدك الإلكتروني أولاً — أرسلنا إليك رابط تحقق.",
    },
    mfaNote: {
      en: "Administrator accounts must also complete multi-factor authentication (MFA).",
      ar: "يجب على حسابات المسؤولين أيضاً إكمال المصادقة متعددة العوامل (MFA).",
    },
  },
  signup: {
    title: { en: "Create your account", ar: "إنشاء حسابك" },
    subtitle: {
      en: "For authorised VIVANTIA NOVA staff and partners only.",
      ar: "لموظفي فيفانتيا نوفا وشركائها المصرّح لهم فقط.",
    },
    nameLabel: { en: "Full name", ar: "الاسم الكامل" },
    emailLabel: { en: "Work email", ar: "البريد الإلكتروني للعمل" },
    passwordLabel: { en: "Password", ar: "كلمة المرور" },
    passwordHint: {
      en: "Use a long, unique password you do not reuse elsewhere.",
      ar: "استخدم كلمة مرور طويلة وفريدة لا تعيد استخدامها في مكان آخر.",
    },
    submit: { en: "Create account", ar: "إنشاء الحساب" },
    submitting: { en: "Creating account…", ar: "جارٍ إنشاء الحساب…" },
    haveAccount: { en: "Already have an account?", ar: "لديك حساب بالفعل؟" },
    signIn: { en: "Sign in", ar: "تسجيل الدخول" },
    termsNotice: {
      en: "By creating an account you accept the Terms and Privacy notice (legal review required before launch).",
      ar: "بإنشاء حساب فأنت تقبل الشروط وإشعار الخصوصية (يلزم مراجعة قانونية قبل الإطلاق).",
    },
    success: {
      en: "Account created. Check your email to verify your address.",
      ar: "تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد عنوانك.",
    },
    emailTaken: {
      en: "An account with this email already exists. Try signing in.",
      ar: "يوجد حساب بهذا البريد الإلكتروني بالفعل. جرّب تسجيل الدخول.",
    },
  },
  requestPasswordReset: {
    title: { en: "Reset your password", ar: "إعادة تعيين كلمة المرور" },
    subtitle: {
      en: "Enter your work email and we will send a reset link.",
      ar: "أدخل بريدك الإلكتروني للعمل وسنرسل رابط إعادة التعيين.",
    },
    emailLabel: { en: "Work email", ar: "البريد الإلكتروني للعمل" },
    submit: { en: "Send reset link", ar: "إرسال رابط إعادة التعيين" },
    submitting: { en: "Sending…", ar: "جارٍ الإرسال…" },
    success: {
      // Deliberately identical whether or not the account exists
      // (no record-existence leak, ADR-004 / Stage 6 negative tests).
      en: "If an account exists for that email, a reset link is on its way.",
      ar: "إذا وُجد حساب بهذا البريد الإلكتروني، فإن رابط إعادة التعيين في طريقه إليك.",
    },
    backToLogin: { en: "Back to sign in", ar: "العودة إلى تسجيل الدخول" },
  },
  passwordReset: {
    title: { en: "Choose a new password", ar: "اختر كلمة مرور جديدة" },
    newPasswordLabel: { en: "New password", ar: "كلمة المرور الجديدة" },
    confirmPasswordLabel: { en: "Confirm new password", ar: "تأكيد كلمة المرور الجديدة" },
    submit: { en: "Set new password", ar: "تعيين كلمة المرور الجديدة" },
    submitting: { en: "Setting password…", ar: "جارٍ تعيين كلمة المرور…" },
    missingToken: {
      en: "This reset link is incomplete. Request a new reset link.",
      ar: "رابط إعادة التعيين هذا غير مكتمل. اطلب رابطاً جديداً.",
    },
    success: {
      en: "Password updated. Sign in with your new password.",
      ar: "تم تحديث كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.",
    },
    linkExpired: {
      en: "This reset link has expired or was already used. Request a new one.",
      ar: "انتهت صلاحية رابط إعادة التعيين هذا أو استُخدم من قبل. اطلب رابطاً جديداً.",
    },
    passwordsMismatch: {
      en: "The two passwords do not match.",
      ar: "كلمتا المرور غير متطابقتين.",
    },
  },
  emailVerification: {
    title: { en: "Verify your email", ar: "تحقق من بريدك الإلكتروني" },
    verifying: { en: "Verifying your email…", ar: "جارٍ التحقق من بريدك الإلكتروني…" },
    success: {
      en: "Email verified. You can now sign in.",
      ar: "تم التحقق من البريد الإلكتروني. يمكنك الآن تسجيل الدخول.",
    },
    linkExpired: {
      en: "This verification link has expired or was already used.",
      ar: "انتهت صلاحية رابط التحقق هذا أو استُخدم من قبل.",
    },
    missingToken: {
      en: "This verification link is incomplete. Sign in or request a new link.",
      ar: "رابط التحقق هذا غير مكتمل. سجّل الدخول أو اطلب رابطاً جديداً.",
    },
    goToLogin: { en: "Go to sign in", ar: "الذهاب إلى تسجيل الدخول" },
    resend: { en: "Resend verification email", ar: "إعادة إرسال بريد التحقق" },
    resent: {
      en: "If an unverified account exists for that email, a new link is on its way.",
      ar: "إذا وُجد حساب غير مُتحقق منه بهذا البريد الإلكتروني، فإن رابطاً جديداً في طريقه إليك.",
    },
  },
  common: {
    languageToggle: { en: "العربية", ar: "English" },
    requiredField: { en: "This field is required.", ar: "هذا الحقل مطلوب." },
    invalidEmail: { en: "Enter a valid email address.", ar: "أدخل عنوان بريد إلكتروني صحيحاً." },
    genericError: {
      en: "Something went wrong. Try again, or contact your administrator.",
      ar: "حدث خطأ ما. حاول مجدداً، أو تواصل مع المسؤول.",
    },
    supportNote: {
      en: "Need help? Contact your administrator. Never share your password or codes.",
      ar: "تحتاج مساعدة؟ تواصل مع المسؤول. لا تشارك كلمة المرور أو الرموز أبداً.",
    },
  },
} as const;

export type AuthContent = typeof authContent;
