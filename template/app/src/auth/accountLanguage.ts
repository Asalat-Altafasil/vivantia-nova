// VIVANTIA NOVA — account-level stored language (Stage 6, V23).
// Pure validation/resolution for User.preferredLanguage ('en' | 'ar',
// nullable in schema.prisma; migration NOT applied yet — see
// STAGE-TRACKER.md V23). Kept separate from React/Wasp so it is
// unit-testable and reusable server-side (signup getter, email
// builders) and client-side.
//
// Fail-closed rules: only the exact values 'en' and 'ar' are valid.
// Anything else — null, undefined, wrong case, other languages,
// non-strings — is treated as "unknown", never guessed or coerced.
// Unknown means account emails stay bilingual (EN then AR); a valid
// stored language means one language per send.
import type { Lang } from "./authContent";
import { isLang } from "./langPreference";

/**
 * Normalize an untrusted/stored value to a valid account language.
 * Returns null for anything that is not exactly 'en' or 'ar' — the
 * caller stores null (unknown) rather than a guessed language.
 */
export function normalizeAccountLanguage(value: unknown): Lang | null {
  return isLang(value) ? value : null;
}

/**
 * Extract the account language from signup request data (server-side).
 * The client sends its current UI language as a preference only; it is
 * validated here and never trusted for anything sensitive. Missing or
 * invalid values store null, they never fail the signup.
 */
export function accountLanguageFromSignupData(
  data: { [key: string]: unknown } | null | undefined,
): Lang | null {
  if (!data || typeof data !== "object") return null;
  return normalizeAccountLanguage(data.preferredLanguage);
}

export type EmailLanguageResolution =
  | { mode: "single"; lang: Lang }
  | { mode: "bilingual" };

/**
 * Resolve which language an account email sends in. A valid stored
 * account language wins and the email is one-language; unknown or
 * invalid stored values fall back to the bilingual EN-then-AR email.
 * There is deliberately no device/URL input here: email language
 * comes from the account record only, never from the request that
 * happened to trigger the send.
 */
export function resolveEmailLanguage(
  stored: unknown,
): EmailLanguageResolution {
  const lang = normalizeAccountLanguage(stored);
  return lang ? { mode: "single", lang } : { mode: "bilingual" };
}
