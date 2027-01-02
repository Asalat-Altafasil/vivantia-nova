// Driver field view prototype (Stage 7). PLANNED, DEMO data, disabled
// actions, simulated offline queue, medical-restricted never shown.
// Route NOT wired (uncompiled) — tracker patch note /driver.
import { useLang } from "../auth/useLang";
import { canRoleTransitionTo, ROLE_LABELS } from "../logistics/rbac";
import { SHIPMENT_STATE_LABELS, allowedNextStates } from "../logistics/shipment";
import { demoDriverJobs, driverContent } from "./driverContent";
import { OneShell } from "./OneShell";

export function DriverFieldPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = driverContent;
  return (
    <OneShell role="DRIVER">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 text-[#d8e6dd]">{t(c.subtitle)}</p>
            <p className="mt-2 text-sm font-bold text-[#ebbb66]">{ROLE_LABELS.DRIVER[lang]}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">{t(c.prototypeBadge)}</span>
          <button type="button" onClick={toggleLang} className="rounded-full border border-white/45 px-4 py-2 font-bold">{t(c.languageToggle)}</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>
        <section aria-label={t(c.safetyTitle)} className="mt-8">
          <h2 className="text-2xl font-bold">{t(c.safetyTitle)}</h2>
          <ul className="mt-3 grid gap-2">
            {c.safety.map((item) => (
              <li key={item.en} className="rounded-xl border border-[#ddd6c4] bg-white px-4 py-3">
                <label className="flex items-center gap-3"><input type="checkbox" disabled />{t(item)}</label>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label={t(c.jobsTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.jobsTitle)}</h2>
          <div className="mt-4 grid gap-3">
            {demoDriverJobs.map((j) => {
              const actions = allowedNextStates(j.state).filter((to) => canRoleTransitionTo("DRIVER", to));
              return (
                <article key={j.reference} className="rounded-2xl border border-[#ddd6c4] bg-white p-4 shadow-sm">
                  <p className="font-bold">{j.reference} · {SHIPMENT_STATE_LABELS[j.state][lang]} · {j.window}</p>
                  <p className="mt-1 text-sm text-[#5b6b62]">{t(c.columns.actions)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {actions.length === 0 ? <span className="text-[#5b6b62]">{t(c.noActions)}</span> :
                      actions.map((to) => (
                        <button key={to} type="button" disabled aria-disabled="true" className="min-h-11 cursor-not-allowed rounded-full border border-[#ddd6c4] bg-[#f7f5ef] px-4 py-2 font-bold text-[#8a5a12] opacity-70">{SHIPMENT_STATE_LABELS[to][lang]}</button>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section aria-label={t(c.exceptionTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.exceptionTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.exceptionNote)}</p>
          <button type="button" disabled aria-disabled="true" className="mt-3 min-h-11 cursor-not-allowed rounded-full bg-[#012a1c] px-5 py-2 font-bold text-white opacity-60">{t(c.exceptionButton)}</button>
        </section>
        <section aria-label={t(c.queueTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.queueTitle)}</h2>
          <p className="mt-1 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3" role="note">{t(c.queueNote)}</p>
        </section>
        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">{t(c.footer)}</footer>
      </main>
    </div>
      </OneShell>
  );
}
