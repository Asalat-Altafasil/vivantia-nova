// VIVANTIA NOVA — shared language preference (Stage 4, V22).
// Pure resolution rules for the EN/AR toggle, kept separate from React
// so they are unit-testable. Precedence: an explicit ?lang= in the URL
// wins (shared links open in the sender's language), then the signed-in
// account's stored language (V25, applied once on login/session
// restore), then the choice stored on this device, then English.
// Anything else is ignored, never trusted. Account validation lives in
// accountLanguage.ts (V23, User.preferredLanguage, migration
// unapplied); it also drives one-language emails.
import type { Lang } from "./authContent";

export const LANG_STORAGE_KEY = "vivantia-nova-lang";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "ar";
}

export function langFromSearch(search: string): Lang | null {
  const value = new URLSearchParams(search).get("lang");
  return isLang(value) ? value : null;
}

export function resolveLang(input: {
  search?: string | null;
  account?: unknown;
  stored?: string | null;
}): Lang {
  const fromUrl = input.search ? langFromSearch(input.search) : null;
  if (fromUrl) return fromUrl;
  if (isLang(input.account)) return input.account;
  return isLang(input.stored) ? input.stored : "en";
}

export function nextLang(lang: Lang): Lang {
  return lang === "ar" ? "en" : "ar";
}

export function dirForLang(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

// Rewrite only the lang parameter, preserving everything else in the
// query (reset/verify tokens must survive a language toggle).
export function searchWithLang(search: string, lang: Lang): string {
  const params = new URLSearchParams(search);
  params.set("lang", lang);
  const query = params.toString();
  return query ? `?${query}` : "";
}
