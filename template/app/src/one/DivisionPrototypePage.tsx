// Shared division coordinator prototype shell (DEMO, planned workspace).
import { useLang } from "../auth/useLang";
import type { Role } from "../logistics/rbac";
import { OneShell } from "./OneShell";
import {
  contractsContent, constructionContent, medicalContent, divisionShared,
} from "./divisionContent";

type DivisionContent = typeof contractsContent;

function DivisionPrototype({ content, role }: { content: DivisionContent; role: Role }) {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = divisionShared;
  return (
    <OneShell role={role}>
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(content.title)}</h1>
            <p className="mt-1 max-w-2xl text-[#d8e6dd]">{t(content.subtitle)}</p>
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
      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>
        <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3" role="note">{t(content.notice)}</p>
        <section aria-label={t(c.queueTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.queueTitle)}</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#ddd6c4] bg-white shadow-sm">
            <table className="w-full text-start text-sm">
              <thead><tr className="border-b border-[#ddd6c4] text-[#5b6b62]">
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.reference)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.item)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.status)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.owner)}</th>
              </tr></thead>
              <tbody>
                {content.rows.map((r) => (
                  <tr key={r.reference} className="border-b border-[#eee7d6] last:border-0">
                    <td className="px-4 py-3 font-semibold">{r.reference}</td>
                    <td className="px-4 py-3">{t(r.item)}</td>
                    <td className="px-4 py-3 font-bold text-[#012a1c]">{t(r.status)}</td>
                    <td className="px-4 py-3">{t(r.owner)}</td>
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

export function ContractsCoordinatorPage() {
  return <DivisionPrototype content={contractsContent} role="CONTRACTS_MANAGER" />;
}
export function ConstructionCoordinatorPage() {
  return <DivisionPrototype content={constructionContent} role="COORDINATOR" />;
}
export function MedicalCoordinatorPage() {
  return <DivisionPrototype content={medicalContent} role="MEDICAL_COORDINATOR" />;
}
