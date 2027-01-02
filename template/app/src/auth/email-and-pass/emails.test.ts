import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildPasswordResetEmailContent,
  buildVerificationEmailContent,
  getInviteEmailContent,
  getPasswordResetEmailContent,
  getVerificationEmailContent,
} from "./emails";

const LINK = "https://example.invalid/action?token=abc&lang=en";
const ARABIC = /[\u0600-\u06FF]/;

test("stored 'ar' sends Arabic-only verification email, RTL, link in text", () => {
  const email = buildVerificationEmailContent({
    verificationLink: LINK,
    preferredLanguage: "ar",
  });
  assert.equal(email.subject, "تحقق من بريدك الإلكتروني في فيفانتيا نوفا");
  assert.ok(!email.text.includes("Welcome to VIVANTIA NOVA"));
  assert.ok(email.text.includes(LINK));
  assert.ok(email.html.includes('lang="ar" dir="rtl"'));
  assert.ok(!email.html.includes('lang="en"'));
});

test("stored 'en' sends English-only reset email, LTR, no Arabic body", () => {
  const email = buildPasswordResetEmailContent({
    passwordResetLink: LINK,
    preferredLanguage: "en",
  });
  assert.equal(email.subject, "Reset your VIVANTIA NOVA password");
  assert.ok(email.html.includes('lang="en" dir="ltr"'));
  assert.ok(!email.html.includes('lang="ar"'));
  // Brand name in the text header/footer is the only Arabic allowed.
  assert.ok(!ARABIC.test(email.text.replaceAll("فيفانتيا نوفا", "")));
  assert.ok(email.text.includes(LINK));
});

test("unknown/invalid stored language falls back to bilingual EN then AR", () => {
  for (const preferredLanguage of [undefined, null, "fr", "AR", 7]) {
    const email = buildVerificationEmailContent({
      verificationLink: LINK,
      preferredLanguage,
    });
    assert.equal(
      email.subject,
      "Verify your VIVANTIA NOVA email · تحقق من بريدك الإلكتروني في فيفانتيا نوفا",
    );
    assert.ok(email.text.indexOf("Welcome") < email.text.indexOf("مرحباً"));
  }
});

test("Wasp-wired exports stay bilingual (Wasp passes only the link)", () => {
  const verify = getVerificationEmailContent({ verificationLink: LINK });
  const reset = getPasswordResetEmailContent({ passwordResetLink: LINK });
  assert.ok(verify.subject.includes("·"));
  assert.ok(reset.subject.includes("·"));
  assert.ok(verify.html.includes('lang="en"') && verify.html.includes('lang="ar"'));
});

test("invite honours stored language, defaults bilingual", () => {
  const ar = getInviteEmailContent({ inviteLink: LINK, preferredLanguage: "ar" });
  assert.equal(ar.subject, "دعوة للانضمام إلى فيفانتيا نوفا");
  const unknown = getInviteEmailContent({ inviteLink: LINK });
  assert.ok(unknown.subject.includes("·"));
});

test("subjects carry nothing sensitive; header is text, no image/alt", () => {
  const emails = [
    buildVerificationEmailContent({ verificationLink: LINK, preferredLanguage: "en" }),
    buildPasswordResetEmailContent({ passwordResetLink: LINK, preferredLanguage: "ar" }),
    getInviteEmailContent({ inviteLink: LINK }),
  ];
  for (const email of emails) {
    assert.ok(!/medical|patient|diagnos|shipment|invoice/i.test(email.subject));
    assert.ok(!email.html.includes("<img"));
    assert.ok(email.html.includes("VIVANTIA NOVA"));
    assert.ok(email.html.includes("فيفانتيا نوفا"));
  }
});
