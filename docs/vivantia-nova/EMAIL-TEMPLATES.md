# Email templates — VIVANTIA NOVA / فيفانتيا نوفا (Stage 4)

Status: PROPOSED copy, WIRED into staged
`src/auth/email-and-pass/emails.ts` (verify/reset exported with Wasp's
signatures; invite helper exported, not wired — Wasp has no invite hook
in this template). Full Wasp build UNVERIFIED (npm ECONNRESET,
2026-12-23); emails not sent/rendered in a mail client. Sender name,
sender address and domain are **REQUIRED** facts — do not send from a
placeholder. Per ADR-004 (PROPOSED): email auth baseline, MFA for admins,
no social-login claim.

Rules for every template:
- Subject lines carry nothing sensitive: no record details, no division
  case data, and **never medical information** (Restricted,
  coordinator-only; never in email subjects or bodies).
- Header is styled TEXT (no image), so it is legible with images
  blocked — no alt text to clip; explicit colours (`#f5f7fa` on dark
  green `#012a1c`) and font-size (earlier alt-text defect, 2026-12-18).
  If a logo image is added later, its alt text must meet the same rule.
  Deep gold `#d19841` is never small text on light (AA fail); use
  `--gold-text #8a5a12` on light backgrounds.
- Plain-text part always included; link shown in full in text part.
- One language per send is the target, matching the user's chosen
  language; `dir="rtl"` and `lang="ar"` on the Arabic HTML part. V23:
  `User.preferredLanguage` stored at signup (migration unapplied) and
  one-language builders exist in `emails.ts` (valid stored 'en'/'ar'
  = one language, unknown = bilingual fallback, never guessed). But
  Wasp's email-content functions still receive only the link, so
  Wasp-wired verify/reset sends remain English-then-Arabic until a
  send path can read the user record (owed, ADR-004) — see
  `AUTH-FORM-I18N-DESIGN.md`.
- Links expire; copy says so without inventing an expiry duration
  (duration = REQUIRED config decision).

## 1. Verify email
- Subject EN: `Verify your VIVANTIA NOVA email`
- Subject AR: `تحقق من بريدك الإلكتروني في فيفانتيا نوفا`
- Body EN: "Welcome to VIVANTIA NOVA. Confirm this email address to finish
  creating your account: [Verify email button] If you did not create an
  account, ignore this email."
- Body AR: «مرحباً بك في فيفانتيا نوفا. أكّد عنوان البريد الإلكتروني هذا
  لإتمام إنشاء حسابك: [زر التحقق من البريد] إذا لم تنشئ حساباً، تجاهل
  هذا البريد.»

## 2. Password reset
- Subject EN: `Reset your VIVANTIA NOVA password`
- Subject AR: `إعادة تعيين كلمة مرور فيفانتيا نوفا`
- Body EN: "We received a request to reset your password. Use the link
  below to choose a new one. The link expires and can be used once. If
  you did not request this, ignore this email — your password is
  unchanged. Never share this link."
- Body AR: «تلقّينا طلباً لإعادة تعيين كلمة المرور. استخدم الرابط أدناه
  لاختيار كلمة مرور جديدة. تنتهي صلاحية الرابط ويمكن استخدامه مرة واحدة.
  إذا لم تطلب ذلك، تجاهل هذا البريد — كلمة المرور لم تتغير. لا تشارك هذا
  الرابط أبداً.»

## 3. Invite (admin-issued, Stage 6)
- Subject EN: `You are invited to VIVANTIA NOVA`
- Subject AR: `دعوة للانضمام إلى فيفانتيا نوفا`
- Body EN: "An administrator has invited you to VIVANTIA NOVA, our
  internal system. Accept the invitation and set your password using the
  link below. Administrator accounts must also complete multi-factor
  authentication (MFA)."
- Body AR: «دعاك أحد المسؤولين إلى فيفانتيا نوفا، نظامنا الداخلي. اقبل
  الدعوة وعيّن كلمة المرور باستخدام الرابط أدناه. يجب على حسابات
  المسؤولين أيضاً إكمال المصادقة متعددة العوامل (MFA).»

Footer (all): "VIVANTIA NOVA / فيفانتيا نوفا — internal system.
Sender/domain: REQUIRED. Do not reply with passwords, codes, or medical
information." / «فيفانتيا نوفا — نظام داخلي. المُرسل/النطاق: REQUIRED.
لا ترد بكلمات المرور أو الرموز أو المعلومات الطبية.»
