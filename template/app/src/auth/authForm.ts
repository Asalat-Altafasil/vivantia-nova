// VIVANTIA NOVA — pure auth-form validation + error mapping (Stage 4,
// Option B). No React, no Wasp import: unit-testable in isolation.
// Security rules: login failures are ALWAYS the generic invalid-credentials
// message (never reveal whether the account exists); server error text is
// never shown raw (it may contain sensitive detail); no medical/personal
// data ever enters these flows.
import { authContent, type Lang, type Localized } from "./authContent";

export type AuthField = "email" | "password" | "confirmPassword";
export interface FieldError { field: AuthField; message: Localized }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthFields(email: string, password: string): FieldError[] {
  const errors: FieldError[] = [];
  if (!email.trim()) errors.push({ field: "email", message: authContent.common.requiredField });
  else if (!EMAIL_RE.test(email.trim())) errors.push({ field: "email", message: authContent.common.invalidEmail });
  if (!password) errors.push({ field: "password", message: authContent.common.requiredField });
  return errors;
}

/** Map any thrown login error to safe localized copy. */
export function mapLoginError(error: unknown): Localized {
  const text = error instanceof Error ? error.message : "";
  if (/verif/i.test(text)) return authContent.login.emailNotVerified;
  return authContent.login.invalidCredentials;
}

/** Map any thrown signup error to safe localized copy. */
export function mapSignupError(error: unknown): Localized {
  const text = error instanceof Error ? error.message : "";
  if (/already exists|already registered|duplicate/i.test(text)) return authContent.signup.emailTaken;
  if (/password/i.test(text)) return authContent.signup.passwordHint;
  return authContent.common.genericError;
}

export function localized(message: Localized, lang: Lang): string {
  return message[lang];
}

/** Request-reset: email only. The outcome message is ALWAYS the generic
 *  success copy, whatever the server returns or throws, so the response
 *  never reveals whether an account exists (anti-enumeration). */
export function validateEmailOnly(email: string): FieldError[] {
  if (!email.trim()) return [{ field: "email", message: authContent.common.requiredField }];
  if (!EMAIL_RE.test(email.trim())) return [{ field: "email", message: authContent.common.invalidEmail }];
  return [];
}
export function requestResetOutcome(): Localized {
  return authContent.requestPasswordReset.success;
}

/** Reset-password: both fields required and matching. */
export function validateResetPasswords(password: string, confirm: string): FieldError[] {
  const errors: FieldError[] = [];
  if (!password) errors.push({ field: "password", message: authContent.common.requiredField });
  if (!confirm) errors.push({ field: "confirmPassword", message: authContent.common.requiredField });
  else if (password && confirm !== password)
    errors.push({ field: "confirmPassword", message: authContent.passwordReset.passwordsMismatch });
  return errors;
}

/** Map any thrown reset error to safe localized copy; raw text never shown. */
export function mapResetError(error: unknown): Localized {
  const text = error instanceof Error ? error.message : "";
  if (/token|expired|invalid|used/i.test(text)) return authContent.passwordReset.linkExpired;
  if (/password/i.test(text)) return authContent.signup.passwordHint;
  return authContent.common.genericError;
}

/** Map a verifyEmail result/error to safe localized copy; the server
 *  `reason` string is never shown raw. */
export function mapVerifyOutcome(result: { success: boolean } | null, error?: unknown): Localized {
  if (result?.success) return authContent.emailVerification.success;
  const text = error instanceof Error ? error.message : "";
  if (result && !result.success) return authContent.emailVerification.linkExpired;
  if (/token|expired|invalid|used|verif/i.test(text)) return authContent.emailVerification.linkExpired;
  return authContent.common.genericError;
}
