// VIVANTIA NOVA / فيفانتيا نوفا — auth emails (Stage 4; V23 one-language).
// Copy source: docs/vivantia-nova/EMAIL-TEMPLATES.md (PROPOSED, ADR-004).
//
// Wasp's GetVerificationEmailContentFn / GetPasswordResetEmailContentFn
// receive only the link — verified in the generated server code
// (getVerificationEmailContent({ verificationLink })): no user record,
// no stored language. So the Wasp-wired exports below still send the
// bilingual EN-then-AR email. V23 adds one-language builders
// (buildVerificationEmailContent / buildPasswordResetEmailContent, and
// a language parameter on the invite helper) driven by the account's
// stored preferredLanguage via resolveEmailLanguage: a valid stored
// 'en'/'ar' sends one language; unknown/invalid falls back to the
// bilingual email, never a guess. Wiring verify/reset sends through
// the one-language builders is still owed — it needs a send path that
// can read the user record (custom action/hook replacing Wasp's
// built-in send), which is an ADR-004 decision for mu, not faked here.
// The invite helper has no Wasp hook either; the future invite action
// passes the invitee's stored language when one exists.
//
// Rules enforced here: subjects carry nothing sensitive; medical
// information never appears; plain-text part always included with the
// full link; header is styled TEXT (no image), so it stays legible with
// images blocked — no alt text to clip, explicit colours/sizes. Deep
// gold #d19841 is never small text on light; gold-text #8a5a12 is used.
// Sender name/address/domain are REQUIRED facts configured in
// auth.wasp.ts (fromField still template placeholder) — do not send
// production mail until mu supplies them.
import {
  type GetPasswordResetEmailContentFn,
  type GetVerificationEmailContentFn,
} from "wasp/server/auth";
import { resolveEmailLanguage } from "../accountLanguage";
import type { Lang } from "../authContent";

interface EmailCopy {
  subjectEn: string;
  subjectAr: string;
  bodyEn: string;
  bodyAr: string;
  ctaEn: string;
  ctaAr: string;
}

const FOOTER_EN =
  "VIVANTIA NOVA — internal system. Sender/domain: REQUIRED. " +
  "Do not reply with passwords, codes, or medical information.";
const FOOTER_AR =
  "فيفانتيا نوفا — نظام داخلي. المُرسل/النطاق: REQUIRED. " +
  "لا ترد بكلمات المرور أو الرموز أو المعلومات الطبية.";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sectionHtml(lang: Lang, body: string, cta: string, href: string, first: boolean) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  const align = lang === "ar" ? ";text-align:right" : "";
  const padding = first ? "24px" : "0 24px 24px";
  return `
    <div lang="${lang}" dir="${dir}" style="padding:${padding}${align}">
      <p style="font-size:16px;line-height:${lang === "ar" ? "1.9" : "1.6"};margin:0 0 20px">${escapeHtml(body)}</p>
      <a href="${href}" style="display:inline-block;background:#012a1c;color:#f5f7fa;font-size:16px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">${escapeHtml(cta)}</a>
    </div>`;
}

function footerHtml(langs: Lang[]) {
  const lines = langs
    .map((lang) => {
      const text = lang === "ar" ? FOOTER_AR : FOOTER_EN;
      const align = lang === "ar" ? ";text-align:right" : "";
      const margin = lang === langs[langs.length - 1] ? "0" : "0 0 6px";
      return `<p lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}" style="font-size:13px;line-height:${lang === "ar" ? "1.9" : "1.6"};color:#5b6b62;margin:${margin}${align}">${escapeHtml(text)}</p>`;
    })
    .join("\n      ");
  return `
    <div style="border-top:1px solid #ddd6c4;padding:16px 24px">
      ${lines}
      <p style="font-size:12px;color:#8a5a12;margin:10px 0 0">Sender / domain: REQUIRED</p>
    </div>`;
}

function buildEmail(copy: EmailCopy, link: string, storedLanguage?: unknown) {
  const href = escapeHtml(link);
  const resolution = resolveEmailLanguage(storedLanguage);
  const langs: Lang[] =
    resolution.mode === "single" ? [resolution.lang] : ["en", "ar"];
  const pick = (lang: Lang) =>
    lang === "ar"
      ? { subject: copy.subjectAr, body: copy.bodyAr, cta: copy.ctaAr, footer: FOOTER_AR }
      : { subject: copy.subjectEn, body: copy.bodyEn, cta: copy.ctaEn, footer: FOOTER_EN };
  const subject = langs.map((lang) => pick(lang).subject).join(" · ");
  const text = [
    ...langs.flatMap((lang) => [pick(lang).body, "", `${pick(lang).cta}: ${link}`, ""]),
    ...langs.map((lang) => pick(lang).footer),
  ].join("\n");
  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;color:#10231b;background:#f7f5ef;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #ddd6c4;border-radius:16px;overflow:hidden">
    <div style="background:#012a1c;color:#f5f7fa;padding:20px 24px">
      <span style="font-size:15px;font-weight:800;letter-spacing:2px;color:#f5f7fa">VIVANTIA NOVA</span>
      <span style="font-size:15px;font-weight:700;color:#ebbb66"> · فيفانتيا نوفا</span>
    </div>${langs.map((lang, i) => sectionHtml(lang, pick(lang).body, pick(lang).cta, href, i === 0)).join("")}${footerHtml(langs)}
  </div>
</div>`;
  return { subject, text, html };
}

const VERIFY_COPY: EmailCopy = {
  subjectEn: "Verify your VIVANTIA NOVA email",
  subjectAr: "تحقق من بريدك الإلكتروني في فيفانتيا نوفا",
  bodyEn:
    "Welcome to VIVANTIA NOVA. Confirm this email address to finish " +
    "creating your account. If you did not create an account, ignore " +
    "this email.",
  bodyAr:
    "مرحباً بك في فيفانتيا نوفا. أكّد عنوان البريد الإلكتروني هذا " +
    "لإتمام إنشاء حسابك. إذا لم تنشئ حساباً، تجاهل هذا البريد.",
  ctaEn: "Verify email",
  ctaAr: "التحقق من البريد",
};

const RESET_COPY: EmailCopy = {
  subjectEn: "Reset your VIVANTIA NOVA password",
  subjectAr: "إعادة تعيين كلمة مرور فيفانتيا نوفا",
  bodyEn:
    "We received a request to reset your password. Use the link below " +
    "to choose a new one. The link expires and can be used once. If " +
    "you did not request this, ignore this email — your password is " +
    "unchanged. Never share this link.",
  bodyAr:
    "تلقّينا طلباً لإعادة تعيين كلمة المرور. استخدم الرابط أدناه " +
    "لاختيار كلمة مرور جديدة. تنتهي صلاحية الرابط ويمكن استخدامه مرة " +
    "واحدة. إذا لم تطلب ذلك، تجاهل هذا البريد — كلمة المرور لم " +
    "تتغير. لا تشارك هذا الرابط أبداً.",
  ctaEn: "Reset password",
  ctaAr: "إعادة تعيين كلمة المرور",
};

const INVITE_COPY: EmailCopy = {
  subjectEn: "You are invited to VIVANTIA NOVA",
  subjectAr: "دعوة للانضمام إلى فيفانتيا نوفا",
  bodyEn:
    "An administrator has invited you to VIVANTIA NOVA, our internal " +
    "system. Accept the invitation and set your password using the " +
    "link below. Administrator accounts must also complete " +
    "multi-factor authentication (MFA).",
  bodyAr:
    "دعاك أحد المسؤولين إلى فيفانتيا نوفا، نظامنا الداخلي. اقبل " +
    "الدعوة وعيّن كلمة المرور باستخدام الرابط أدناه. يجب على حسابات " +
    "المسؤولين أيضاً إكمال المصادقة متعددة العوامل (MFA).",
  ctaEn: "Accept invitation",
  ctaAr: "قبول الدعوة",
};

/**
 * One-language-capable verification builder (V23). Pass the account's
 * stored preferredLanguage; unknown/invalid sends bilingual. Not yet
 * wired into Wasp's send path — see the header note.
 */
export function buildVerificationEmailContent({
  verificationLink,
  preferredLanguage,
}: {
  verificationLink: string;
  preferredLanguage?: unknown;
}) {
  return buildEmail(VERIFY_COPY, verificationLink, preferredLanguage);
}

/**
 * One-language-capable password-reset builder (V23). Same contract as
 * buildVerificationEmailContent.
 */
export function buildPasswordResetEmailContent({
  passwordResetLink,
  preferredLanguage,
}: {
  passwordResetLink: string;
  preferredLanguage?: unknown;
}) {
  return buildEmail(RESET_COPY, passwordResetLink, preferredLanguage);
}

// Wasp-wired exports: Wasp passes only the link, so these remain the
// bilingual EN-then-AR email until a send path can supply the stored
// account language (owed, ADR-004).
export const getVerificationEmailContent: GetVerificationEmailContentFn = ({
  verificationLink,
}) => buildVerificationEmailContent({ verificationLink });

export const getPasswordResetEmailContent: GetPasswordResetEmailContentFn = ({
  passwordResetLink,
}) => buildPasswordResetEmailContent({ passwordResetLink });

/**
 * Invite email (Stage 6, admin-issued). NOT wired into Wasp auth — Wasp
 * has no invite hook in this template; the future invite action calls
 * this and sends via the configured email sender, passing the
 * invitee's stored preferredLanguage when one exists (V23).
 * Sender/domain REQUIRED.
 */
export function getInviteEmailContent({
  inviteLink,
  preferredLanguage,
}: {
  inviteLink: string;
  preferredLanguage?: unknown;
}) {
  return buildEmail(INVITE_COPY, inviteLink, preferredLanguage);
}
