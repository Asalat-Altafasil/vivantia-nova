// VIVANTIA NOVA / فيفانتيا نوفا — bilingual auth emails (Stage 4).
// Copy source: docs/vivantia-nova/EMAIL-TEMPLATES.md (PROPOSED, ADR-004).
//
// Wasp's GetVerificationEmailContentFn / GetPasswordResetEmailContentFn
// receive only the link — no user record and no language preference — so
// each email carries English first, then Arabic (dir="rtl" lang="ar").
// When a stored user language exists and can be passed in, split these
// into one language per send (see EMAIL-TEMPLATES.md).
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

function buildEmail(copy: EmailCopy, link: string) {
  const href = escapeHtml(link);
  const subject = `${copy.subjectEn} · ${copy.subjectAr}`;
  const text = [
    copy.bodyEn,
    "",
    `${copy.ctaEn}: ${link}`,
    "",
    copy.bodyAr,
    "",
    `${copy.ctaAr}: ${link}`,
    "",
    FOOTER_EN,
    FOOTER_AR,
  ].join("\n");
  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;color:#10231b;background:#f7f5ef;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #ddd6c4;border-radius:16px;overflow:hidden">
    <div style="background:#012a1c;color:#f5f7fa;padding:20px 24px">
      <span style="font-size:15px;font-weight:800;letter-spacing:2px;color:#f5f7fa">VIVANTIA NOVA</span>
      <span style="font-size:15px;font-weight:700;color:#ebbb66"> · فيفانتيا نوفا</span>
    </div>
    <div lang="en" dir="ltr" style="padding:24px">
      <p style="font-size:16px;line-height:1.6;margin:0 0 20px">${escapeHtml(copy.bodyEn)}</p>
      <a href="${href}" style="display:inline-block;background:#012a1c;color:#f5f7fa;font-size:16px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">${escapeHtml(copy.ctaEn)}</a>
    </div>
    <div lang="ar" dir="rtl" style="padding:0 24px 24px;text-align:right">
      <p style="font-size:16px;line-height:1.9;margin:0 0 20px">${escapeHtml(copy.bodyAr)}</p>
      <a href="${href}" style="display:inline-block;background:#012a1c;color:#f5f7fa;font-size:16px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">${escapeHtml(copy.ctaAr)}</a>
    </div>
    <div style="border-top:1px solid #ddd6c4;padding:16px 24px">
      <p lang="en" dir="ltr" style="font-size:13px;line-height:1.6;color:#5b6b62;margin:0 0 6px">${escapeHtml(FOOTER_EN)}</p>
      <p lang="ar" dir="rtl" style="font-size:13px;line-height:1.9;color:#5b6b62;margin:0;text-align:right">${escapeHtml(FOOTER_AR)}</p>
      <p style="font-size:12px;color:#8a5a12;margin:10px 0 0">Sender / domain: REQUIRED</p>
    </div>
  </div>
</div>`;
  return { subject, text, html };
}

export const getVerificationEmailContent: GetVerificationEmailContentFn = ({
  verificationLink,
}) =>
  buildEmail(
    {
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
    },
    verificationLink,
  );

export const getPasswordResetEmailContent: GetPasswordResetEmailContentFn = ({
  passwordResetLink,
}) =>
  buildEmail(
    {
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
    },
    passwordResetLink,
  );

/**
 * Invite email (Stage 6, admin-issued). NOT wired into Wasp auth — Wasp
 * has no invite hook in this template; the future invite action calls
 * this and sends via the configured email sender. Sender/domain REQUIRED.
 */
export function getInviteEmailContent({ inviteLink }: { inviteLink: string }) {
  return buildEmail(
    {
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
    },
    inviteLink,
  );
}
