// VIVANTIA NOVA ONE — dispatch board prototype (Stage 7 UI layer).
// PLANNED platform, fictional demo data, actions disabled, nothing saved.
// Dispatcher role view: visibility via logistics/rbac can() — medical-
// restricted records are hidden (coordinator-only). UI hiding is not
// security; the real app must repeat every check server-side.
// Route NOT wired in main.wasp.ts (uncompiled) — tracker has patch note.
import { useLang } from "../auth/useLang";
import { can, canRoleTransitionTo, ROLE_LABELS } from "../logistics/rbac";
import {
  SHIPMENT_STATE_LABELS,
  allowedNextStates,
  type ShipmentState,
} from "../logistics/shipment";
import {
  demoDispatchShipments,
  dispatchContent,
  type DemoDispatchShipment,
} from "./dispatchContent";
import { OneShell } from "./OneShell";

const ROLE = "DISPATCHER" as const;
// Demo actor belongs to Logistics; cross-division records fail closed.
const ACTOR_DIVISION = "LOGISTICS" as const;

function visibleToDispatcher(s: DemoDispatchShipment): boolean {
  return can(ROLE, "shipment:read", {
    actorDivision: ACTOR_DIVISION,
    recordDivision: s.division,
    medicalRestricted: s.medicalRestricted,
  });
}

function dispatcherActions(state: ShipmentState): ShipmentState[] {
  return allowedNextStates(state).filter((to) => canRoleTransitionTo(ROLE, to));
}

export function DispatchBoardPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = dispatchContent;

  const visible = demoDispatchShipments.filter(visibleToDispatcher);
  const hiddenCount = demoDispatchShipments.length - visible.length;
  const queue = visible.filter((s) => s.state === "READY");
  const active = visible.filter((s) => s.state !== "READY");

  const renderRows = (rows: readonly DemoDispatchShipment[]) =>
    rows.map((s) => {
      const actions = dispatcherActions(s.state);
      return (
        <tr key={s.reference} className="border-b border-[#eee7d6] last:border-0">
          <td className="px-4 py-3 font-semibold">{s.reference}</td>
          <td className="px-4 py-3">{t(c.divisions[s.division])}</td>
          <td className="px-4 py-3 font-bold text-[#012a1c]">
            {SHIPMENT_STATE_LABELS[s.state][lang]}
          </td>
          <td className="px-4 py-3 text-[#5b6b62]">
            {s.driver ?? t(c.unassigned)}
          </td>
          <td className="px-4 py-3">
            {actions.length === 0 ? (
              <span className="text-[#5b6b62]">{t(c.noActions)}</span>
            ) : (
              <span className="flex flex-wrap gap-2">
                {actions.map((to) => (
                  <button
                    key={to}
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="cursor-not-allowed rounded-full border border-[#ddd6c4] bg-[#f7f5ef] px-3 py-1 text-[13px] font-bold text-[#8a5a12] opacity-70"
                  >
                    {SHIPMENT_STATE_LABELS[to][lang]}
                  </button>
                ))}
              </span>
            )}
          </td>
        </tr>
      );
    });

  const table = (rows: readonly DemoDispatchShipment[]) => (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-[#ddd6c4] bg-white shadow-sm">
      <table className="w-full text-start text-sm">
        <thead>
          <tr className="border-b border-[#ddd6c4] text-[#5b6b62]">
            <th className="px-4 py-3 text-start font-bold">{t(c.columns.reference)}</th>
            <th className="px-4 py-3 text-start font-bold">{t(c.columns.division)}</th>
            <th className="px-4 py-3 text-start font-bold">{t(c.columns.state)}</th>
            <th className="px-4 py-3 text-start font-bold">{t(c.columns.driver)}</th>
            <th className="px-4 py-3 text-start font-bold">{t(c.columns.actions)}</th>
          </tr>
        </thead>
        <tbody>{renderRows(rows)}</tbody>
      </table>
    </div>
  );

  return (
    <OneShell role="DISPATCHER">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 max-w-2xl text-[#d8e6dd]">{t(c.subtitle)}</p>
            <p className="mt-2 text-sm font-bold text-[#ebbb66]">
              {ROLE_LABELS[ROLE][lang]} · {t(c.divisions[ACTOR_DIVISION])}
            </p>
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
          {t(c.medicalHiddenNotice)}{" "}
          <strong>
            {hiddenCount} {t(c.hiddenCount)}.
          </strong>
        </p>

        <section aria-label={t(c.queueTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">
            {t(c.queueTitle)}{" "}
            <span className="text-[#8a5a12]">({queue.length})</span>
          </h2>
          {table(queue)}
        </section>

        <section aria-label={t(c.boardTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.boardTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.boardNote)}</p>
          {table(active)}
        </section>

        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">
          {t(c.footer)}
        </footer>
      </main>
    </div>
      </OneShell>
  );
}
