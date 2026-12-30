// VIVANTIA NOVA — account language applied on login (Stage 6, V25).
// Mounted once at the app root (src/client/App.tsx). When a signed-in
// user first appears — fresh login or session restore — their stored
// User.preferredLanguage (V23, migration still unapplied) becomes the
// UI language, so Arabic chosen on one device follows the account to
// the next. Precedence (resolveLang): explicit ?lang= wins (shared
// links), then the account language, then this device's stored
// choice, then English. Applied once per user id: toggling language
// during the session is never fought, and signing out resets the
// guard so the next login applies that account's language. Renders
// nothing; grants no role, division, or medical access.
import { useEffect, useRef } from "react";
import { useAuth } from "wasp/client/auth";
import { LANG_STORAGE_KEY, resolveLang } from "./langPreference";
import { applyAccountLanguage } from "./useLang";

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null; // private mode / storage blocked
  }
}

export function AccountLanguageSync() {
  const { data: user } = useAuth();
  const appliedForUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      appliedForUserId.current = null;
      return;
    }
    if (appliedForUserId.current === user.id) return;
    appliedForUserId.current = user.id;
    applyAccountLanguage(
      resolveLang({
        search: window.location.search,
        account: user.preferredLanguage,
        stored: readStored(),
      }),
    );
  }, [user]);

  return null;
}
