// Public intake prototype (Stage 5/7). PLANNED, labelled demo: sends and
// stores nothing. NO medical-details field, no upload — medical is
// Restricted/coordinator-only. Routed /request (public, prerender);
// rate-limit/abuse controls owed before any real endpoint.
import { useState, type FormEvent } from "react";
import { useLang } from "../auth/useLang";
import { intakeContent } from "./intakeContent";

export function IntakePage() {
  const [lang, toggleLang] = useLang();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = intakeContent;
  const inputCls =
    "mt-2 min-h-11 w-full rounded-xl border border-[#ddd6c4] bg-[#f7f5ef] px-3 py-2";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // demo: sends and stores nothing
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const ok =
      String(data.get("name") ?? "").trim() !== "" &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      String(data.get("division") ?? "") !== "" &&
      data.get("consent") === "on";
    setStatus(ok ? "success" : "error");
  }

  return (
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
        <p className="mt-3 rounded-xl border border-[#b45309] bg-[#fff4e5] px-4 py-3" role="note">
          {t(c.medicalWarning)}
        </p>
        <form onSubmit={onSubmit} noValidate
          className="mt-6 grid gap-5 rounded-2xl border border-[#ddd6c4] bg-white p-5 shadow-sm">
          <div>
            <label htmlFor="intake-name" className="font-bold">{t(c.nameLabel)}</label>
            <input id="intake-name" name="name" type="text" autoComplete="name" className={inputCls} />
          </div>
          <div>
            <label htmlFor="intake-org" className="font-bold">{t(c.organisationLabel)}</label>
            <input id="intake-org" name="organisation" type="text" autoComplete="organization" className={inputCls} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="intake-email" className="font-bold">{t(c.emailLabel)}</label>
              <input id="intake-email" name="email" type="email" autoComplete="email" className={inputCls} />
            </div>
            <div>
              <label htmlFor="intake-phone" className="font-bold">{t(c.phoneLabel)}</label>
              <input id="intake-phone" name="phone" type="tel" autoComplete="tel" className={inputCls} />
            </div>
          </div>
          <div>
            <label htmlFor="intake-division" className="font-bold">{t(c.divisionLabel)}</label>
            <select id="intake-division" name="division" defaultValue="" className={inputCls}>
              <option value="" disabled>—</option>
              <option value="LOGISTICS">{t(c.divisionLogistics)}</option>
              <option value="MEDICAL">{t(c.divisionMedical)}</option>
              <option value="CONSTRUCTION">{t(c.divisionConstruction)}</option>
              <option value="CONTRACTS">{t(c.divisionContracts)}</option>
            </select>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="intake-origin" className="font-bold">{t(c.originLabel)}</label>
              <input id="intake-origin" name="origin" type="text" className={inputCls} />
            </div>
            <div>
              <label htmlFor="intake-destination" className="font-bold">{t(c.destinationLabel)}</label>
              <input id="intake-destination" name="destination" type="text" className={inputCls} />
            </div>
          </div>
          <div>
            <label htmlFor="intake-message" className="font-bold">{t(c.messageLabel)}</label>
            <textarea id="intake-message" name="message" rows={4} className={inputCls} />
          </div>
          <label className="flex items-start gap-3">
            <input name="consent" type="checkbox" className="mt-1 h-5 w-5" />
            <span>{t(c.consentLabel)}</span>
          </label>
          <button type="submit"
            className="min-h-11 rounded-full bg-[#012a1c] px-5 py-2 font-bold text-white">
            {t(c.submitButton)}
          </button>
          <div aria-live="polite">
            {status === "success" && (
              <p className="rounded-xl border border-[#012a1c]/25 bg-[#eef6f0] px-4 py-3" role="status">
                {t(c.successMessage)}
              </p>
            )}
            {status === "error" && (
              <p className="rounded-xl border border-[#b45309] bg-[#fff4e5] px-4 py-3" role="alert">
                {t(c.errorMessage)}
              </p>
            )}
          </div>
        </form>
        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">
          {t(c.footer)}
        </footer>
      </main>
    </div>
  );
}
