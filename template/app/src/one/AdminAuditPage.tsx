// Admin/audit viewer prototype (Stage 6). PLANNED, DEMO events,
// medical access events hidden (coordinator-only). Route NOT wired.
import { useLang } from "../auth/useLang";
import { isMedicalAuditEvent, type AuditEvent } from "../logistics/audit";
import { ROLE_LABELS } from "../logistics/rbac";
import { adminContent, demoAuditEvents } from "./adminContent";
import { OneShell } from "./OneShell";

export function AdminAuditPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = adminContent;
  const visible = demoAuditEvents.filter(
    (e) => !isMedicalAuditEvent(e as unknown as AuditEvent),
  );
  const hiddenCount = demoAuditEvents.length - visible.length;
  return (
    <OneShell role="OWNER_ADMIN">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 text-[#d8e6dd]">{t(c.subtitle)}</p>
            <p className="mt-2 text-sm font-bold text-[#ebbb66]">{ROLE_LABELS.OWNER_ADMIN[lang]} · {ROLE_LABELS.VIEWER_AUDITOR[lang]}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">{t(c.prototypeBadge)}</span>
          <button type="button" onClick={toggleLang} className="rounded-full border border-white/45 px-4 py-2 font-bold">{t(c.languageToggle)}</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>
        <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3" role="note">{t(c.medicalNotice)} <strong>{hiddenCount} {t(c.hiddenCount)}.</strong></p>
        <section aria-label={t(c.tableTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.tableTitle)}</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-[#ddd6c4] bg-white shadow-sm">
            <table className="w-full text-start text-sm">
              <thead><tr className="border-b border-[#ddd6c4] text-[#5b6b62]">
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.type)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.actor)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.entity)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.summary)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.occurredAt)}</th>
              </tr></thead>
              <tbody>
                {visible.map((e) => (
                  <tr key={e.occurredAt + e.type} className="border-b border-[#eee7d6] last:border-0">
                    <td className="px-4 py-3 font-bold text-[#012a1c]">{t(c.eventLabels[e.type])}</td>
                    <td className="px-4 py-3">{e.actorId}</td>
                    <td className="px-4 py-3">{e.entityId}</td>
                    <td className="px-4 py-3">{t(e.summary)}</td>
                    <td className="px-4 py-3 text-[#5b6b62]">{e.occurredAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">{t(c.footer)}</footer>
      </main>
    </div>
      </OneShell>
  );
}
