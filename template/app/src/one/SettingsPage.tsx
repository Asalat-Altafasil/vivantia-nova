// Settings/profile prototype (Stage 4/6). Internal, authRequired route
// /one/settings. Profile values are demo-only and are not saved; the
// language radios apply the shared device preference immediately
// (V22, auth/useLang) and, since V24, save the same choice to the
// signed-in account via updateMyPreferredLanguage — status is shown
// beside the radios, and a failed save is never claimed as saved.
// Since V26 the stored account language is shown (read from the
// signed-in user, strict en/ar only, otherwise "not set") and can be
// cleared back to unknown (bilingual account emails) without
// changing this device's language. Migration still unapplied, so
// reads/saves/clears may fail or show not-set until it runs — the
// device choice stands; account emails stay bilingual pending the
// ADR-004 one-language send path. Role/division are admin-assigned
// and shown read-only; medical access stays Medical-Coordinator-only.
import { useRef, useState, type FormEvent } from "react";
import { useAuth } from "wasp/client/auth";
import { updateMyPreferredLanguage } from "wasp/client/operations";
import {
  accountLanguageClearOutcome,
  accountLanguageDisplay,
  accountLanguageSaveOutcome,
  type AccountLanguageDisplay,
} from "../auth/accountLanguage";
import type { Lang } from "../auth/authContent";
import { setLang, useLang } from "../auth/useLang";
import { settingsContent } from "./settingsContent";
import { OneShell } from "./OneShell";

export function SettingsPage() {
  const [lang, toggleLang] = useLang();
  const { data: user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [languageSave, setLanguageSave] = useState<
    "idle" | "saving" | "saved" | "failed" | "clearing" | "cleared" | "clearFailed"
  >("idle");
  // Last account-language state confirmed by a successful save/clear
  // this visit; null = follow the signed-in user record. Failures
  // never touch it, so the display keeps the last known stored value.
  const [confirmedAccountLanguage, setConfirmedAccountLanguage] =
    useState<AccountLanguageDisplay | null>(null);
  const accountLanguage =
    confirmedAccountLanguage ??
    accountLanguageDisplay(user?.preferredLanguage);
  // Only the latest action may report its result; an earlier slow
  // save/clear finishing after a newer one must not overwrite the
  // status or the displayed account state.
  const languageSaveSeq = useRef(0);
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = settingsContent;
  const inputCls =
    "mt-2 min-h-11 w-full rounded-xl border border-[#ddd6c4] bg-[#f7f5ef] px-3 py-2";
  const cardCls =
    "mt-6 rounded-2xl border border-[#ddd6c4] bg-white p-5 shadow-sm";

  async function onLanguageChange(next: Lang) {
    setLang(next); // device choice applies immediately, save or not
    const seq = ++languageSaveSeq.current;
    setLanguageSave("saving");
    try {
      const result = await updateMyPreferredLanguage({ language: next });
      if (languageSaveSeq.current !== seq) return;
      const outcome = accountLanguageSaveOutcome(next, result);
      if (outcome.display) setConfirmedAccountLanguage(outcome.display);
      setLanguageSave(outcome.ok ? "saved" : "failed");
    } catch {
      if (languageSaveSeq.current !== seq) return;
      setLanguageSave("failed");
    }
  }

  async function onClearAccountLanguage() {
    // Account only: no setLang — this device's language, the radios,
    // and the current UI stay exactly as they are.
    const seq = ++languageSaveSeq.current;
    setLanguageSave("clearing");
    try {
      const result = await updateMyPreferredLanguage({ language: null });
      if (languageSaveSeq.current !== seq) return;
      const outcome = accountLanguageClearOutcome(result);
      if (outcome.display) setConfirmedAccountLanguage(outcome.display);
      setLanguageSave(outcome.ok ? "cleared" : "clearFailed");
    } catch {
      if (languageSaveSeq.current !== seq) return;
      setLanguageSave("clearFailed");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault(); // demo: nothing saved
    setSaved(true);
  }

  return (
    <OneShell role="COORDINATOR">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 text-[#d8e6dd]">{t(c.subtitle)}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">
            {t(c.prototypeBadge)}
          </span>
          <button type="button" onClick={toggleLang}
            className="rounded-full border border-white/45 px-4 py-2 font-bold">
            {t(c.languageToggle)}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">
          {t(c.demoNotice)}
        </p>
        <form onSubmit={onSubmit}>
          <section aria-label={t(c.profileTitle)} className={cardCls}>
            <h2 className="text-xl font-bold">{t(c.profileTitle)}</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-name" className="font-bold">{t(c.nameLabel)}</label>
                <input id="settings-name" type="text" defaultValue="Demo Coordinator"
                  autoComplete="name" className={inputCls} />
              </div>
              <div>
                <label htmlFor="settings-email" className="font-bold">{t(c.emailLabel)}</label>
                <input id="settings-email" type="email" defaultValue="demo@example.invalid"
                  autoComplete="email" className={inputCls} />
              </div>
              <div>
                <span className="font-bold">{t(c.roleLabel)}</span>
                <p className="mt-2 rounded-xl bg-[#f7f5ef] px-3 py-2">{t(c.roleValue)}</p>
              </div>
              <div>
                <span className="font-bold">{t(c.divisionLabel)}</span>
                <p className="mt-2 rounded-xl bg-[#f7f5ef] px-3 py-2">{t(c.divisionValue)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#5b6b62]">{t(c.roleNote)}</p>
          </section>

          <section aria-label={t(c.languageTitle)} className={cardCls}>
            <h2 className="text-xl font-bold">{t(c.languageTitle)}</h2>
            <div className="mt-4 flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <input type="radio" name="language" value="en" checked={lang === "en"} onChange={() => void onLanguageChange("en")} className="h-5 w-5" />
                {t(c.englishLabel)}
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="language" value="ar" checked={lang === "ar"} onChange={() => void onLanguageChange("ar")} className="h-5 w-5" />
                {t(c.arabicLabel)}
              </label>
            </div>
            <p className="mt-4 text-sm text-[#5b6b62]">{t(c.languageNote)}</p>
            <div aria-live="polite">
              {languageSave === "saving" && (
                <p className="mt-3 text-sm font-bold" role="status">{t(c.languageSaving)}</p>
              )}
              {languageSave === "saved" && (
                <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-[#eef6f0] px-4 py-3" role="status">{t(c.languageSaved)}</p>
              )}
              {languageSave === "failed" && (
                <p className="mt-3 rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="alert">{t(c.languageSaveFailed)}</p>
              )}
            </div>
            <div className="mt-5 border-t border-[#ddd6c4] pt-4">
              <p className="font-bold">
                {t(c.accountLanguageLabel)}:{" "}
                <span className="font-normal">
                  {accountLanguage.kind === "set"
                    ? t(accountLanguage.lang === "ar" ? c.arabicLabel : c.englishLabel)
                    : t(c.accountLanguageNotSet)}
                </span>
              </p>
              <button type="button" onClick={() => void onClearAccountLanguage()}
                aria-label={t(c.clearAccountLanguageAria)}
                disabled={
                  accountLanguage.kind !== "set" ||
                  languageSave === "saving" ||
                  languageSave === "clearing"
                }
                className="mt-3 min-h-11 rounded-full border border-[#012a1c] px-5 py-2 font-bold text-[#012a1c] disabled:cursor-not-allowed disabled:opacity-45">
                {t(c.clearAccountLanguageButton)}
              </button>
              <p className="mt-3 text-sm text-[#5b6b62]">{t(c.clearAccountLanguageNote)}</p>
              <div aria-live="polite">
                {languageSave === "clearing" && (
                  <p className="mt-3 text-sm font-bold" role="status">{t(c.languageClearing)}</p>
                )}
                {languageSave === "cleared" && (
                  <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-[#eef6f0] px-4 py-3" role="status">{t(c.languageCleared)}</p>
                )}
                {languageSave === "clearFailed" && (
                  <p className="mt-3 rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="alert">{t(c.languageClearFailed)}</p>
                )}
              </div>
            </div>
          </section>

          <section aria-label={t(c.notificationsTitle)} className={cardCls}>
            <h2 className="text-xl font-bold">{t(c.notificationsTitle)}</h2>
            <label className="mt-4 flex items-center gap-3">
              <input type="checkbox" name="notify-email" defaultChecked className="h-5 w-5" />
              {t(c.notifyEmailLabel)}
            </label>
            <p className="mt-4 text-sm text-[#5b6b62]">{t(c.notifyNote)}</p>
          </section>

          <section aria-label={t(c.securityTitle)} className={cardCls}>
            <h2 className="text-xl font-bold">{t(c.securityTitle)}</h2>
            <p className="mt-4 font-bold">{t(c.mfaLabel)}</p>
            <p className="mt-2 text-sm text-[#5b6b62]">{t(c.mfaNote)}</p>
          </section>

          <button type="submit"
            className="mt-6 min-h-11 rounded-full bg-[#012a1c] px-5 py-2 font-bold text-white">
            {t(c.saveButton)}
          </button>
          <div aria-live="polite">
            {saved && (
              <p className="mt-4 rounded-xl border border-[#012a1c]/25 bg-[#eef6f0] px-4 py-3" role="status">
                {t(c.savedMessage)}
              </p>
            )}
          </div>
        </form>
        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">
          {t(c.footer)}
        </footer>
      </main>
    </div>
      </OneShell>
  );
}
