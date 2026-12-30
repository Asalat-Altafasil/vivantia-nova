// VIVANTIA NOVA — shared language hook (Stage 4, V22).
// One module-level store for the whole app: landing, corporate pages,
// auth forms and ONE all read and toggle the same language, so choosing
// Arabic anywhere keeps Arabic everywhere (before V22 each component
// held its own state and the choice reset on the next page).
// Resolution: ?lang= in the URL wins, then the choice stored on this
// device (localStorage), then English — see langPreference.ts. Toggling
// persists the choice, syncs <html lang/dir>, and rewrites ?lang= in
// place (other params, e.g. reset tokens, are preserved). Other tabs
// follow via the storage event. On login/session restore the account
// stored language is applied once via applyAccountLanguage (V25,
// AccountLanguageSync.tsx); ?lang= still wins — see resolveLang.
import { useEffect, useSyncExternalStore } from "react";
import type { Lang } from "./authContent";
import {
  LANG_STORAGE_KEY,
  dirForLang,
  isLang,
  nextLang,
  resolveLang,
  searchWithLang,
} from "./langPreference";

let current: Lang | null = null;
const listeners = new Set<() => void>();
let storageListenerAttached = false;

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null; // private mode / storage blocked: session-only choice
  }
}

function persist(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Storage blocked: the in-memory choice still applies this session.
  }
}

function applyToDocument(lang: Lang): void {
  document.documentElement.lang = lang;
  document.documentElement.dir = dirForLang(lang);
}

function initialLang(): Lang {
  if (current) return current;
  if (typeof window === "undefined") return "en";
  current = resolveLang({
    search: window.location.search,
    stored: readStored(),
  });
  // An explicit ?lang= (shared link) becomes the device choice too.
  persist(current);
  applyToDocument(current);
  if (!storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener("storage", (event) => {
      if (event.key === LANG_STORAGE_KEY && isLang(event.newValue)) {
        current = event.newValue;
        applyToDocument(current);
        listeners.forEach((listener) => listener());
      }
    });
  }
  return current;
}

export function setLang(lang: Lang): void {
  if (typeof window === "undefined") return;
  current = lang;
  persist(lang);
  applyToDocument(lang);
  const search = searchWithLang(window.location.search, lang);
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${search}${window.location.hash}`,
  );
  listeners.forEach((listener) => listener());
}

/**
 * Apply the language resolved at login (account stored language, or
 * the ?lang=/device fallback resolveLang picked). Unlike setLang this
 * does not rewrite the URL: signing in must not add ?lang= to the
 * address bar or disturb tokens. The choice persists on this device,
 * so it also becomes the device fallback for the next signed-out visit.
 */
export function applyAccountLanguage(lang: Lang): void {
  if (typeof window === "undefined") return;
  current = lang;
  persist(lang);
  applyToDocument(lang);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLang(): [Lang, () => void] {
  const lang = useSyncExternalStore(
    subscribe,
    () => initialLang(),
    () => "en" as Lang, // server/prerender snapshot
  );
  useEffect(() => {
    applyToDocument(lang);
  }, [lang]);
  return [lang, () => setLang(nextLang(lang))];
}
