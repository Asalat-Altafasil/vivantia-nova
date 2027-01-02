// VIVANTIA NOVA ONE — prototype dashboard (Stage 7 UI layer).
// PLANNED platform, fictional demo data, nothing saved, no live tracking.
// Route NOT wired in main.wasp.ts (uncompiled) — tracker has the patch note.
import {
  SHIPMENT_STATES,
  SHIPMENT_STATE_LABELS,
  allowedNextStates,
} from "../logistics/shipment";
import { useLang } from "../auth/useLang";
import { demoShipments, oneContent } from "./oneContent";
import { OneShell } from "./OneShell";

export function OneDashboardPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = oneContent;
  const countFor = (state: string) =>
    demoShipments.filter((s) => s.state === state).length;

  return (
    <OneShell role="COORDINATOR">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">
              {t(c.brand)}
            </p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 max-w-2xl text-[#d8e6dd]">{t(c.subtitle)}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">
            {t(c.prototypeBadge)}
          </span>
          <button
            type="button"
            onClick={toggleLang}
            className="rounded-full border border-white/45 px-4 py-2 font-bold"
          >
            {t(c.languageToggle)}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3 leading-relaxed" role="note">
          {t(c.demoNotice)}
        </p>
        <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3 leading-relaxed" role="note">
          {t(c.medicalNotice)}
        </p>

        <section aria-label={t(c.pipelineTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.pipelineTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.pipelineNote)}</p>

          <ol className="mt-6 flex flex-wrap gap-2">
            {SHIPMENT_STATES.map((state) => (
              <li
                key={state}
                className="rounded-full border border-[#ddd6c4] bg-white px-3 py-1.5 text-sm font-semibold"
              >
                {SHIPMENT_STATE_LABELS[state][lang]}
                <span className="ms-2 font-extrabold text-[#8a5a12]">
                  {countFor(state)}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#ddd6c4] bg-white shadow-sm">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b border-[#ddd6c4] text-[#5b6b62]">
                  <th className="px-4 py-3 text-start font-bold">{t(c.columns.reference)}</th>
                  <th className="px-4 py-3 text-start font-bold">{t(c.columns.division)}</th>
                  <th className="px-4 py-3 text-start font-bold">{t(c.columns.state)}</th>
                  <th className="px-4 py-3 text-start font-bold">{t(c.columns.next)}</th>
                </tr>
              </thead>
              <tbody>
                {demoShipments.map((s) => (
                  <tr key={s.reference} className="border-b border-[#eee7d6] last:border-0">
                    <td className="px-4 py-3 font-semibold">{s.reference}</td>
                    <td className="px-4 py-3">{t(c.divisions[s.division])}</td>
                    <td className="px-4 py-3 font-bold text-[#012a1c]">
                      {SHIPMENT_STATE_LABELS[s.state][lang]}
                    </td>
                    <td className="px-4 py-3 text-[#5b6b62]">
                      {allowedNextStates(s.state)
                        .map((n) => SHIPMENT_STATE_LABELS[n][lang])
                        .join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">
          {t(c.footer)}
        </footer>
      </main>
    </div>
      </OneShell>
  );
}
