// Admin users/roles prototype (Stage 6, V18). PLANNED, DEMO grants,
// actions disabled. Server RBAC + audit remain the gate.
import { useLang } from "../auth/useLang";
import { ROLE_LABELS } from "../logistics/rbac";
import { adminUsersContent, demoGrants } from "./adminUsersContent";
import { OneShell } from "./OneShell";

export function AdminUsersPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = adminUsersContent;
  return (
    <OneShell role="OWNER_ADMIN">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 text-[#d8e6dd]">{t(c.subtitle)}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">{t(c.prototypeBadge)}</span>
          <button type="button" onClick={toggleLang} className="rounded-full border border-white/45 px-4 py-2 font-bold">{t(c.languageToggle)}</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>
        <p className="mt-3 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3" role="note">{t(c.medicalNotice)}</p>
        <section aria-label={t(c.tableTitle)} className="mt-10">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-2xl font-bold">{t(c.tableTitle)}</h2>
            <button type="button" disabled className="ms-auto rounded-full bg-[#012a1c]/40 px-4 py-2 font-bold text-white">{t(c.grantAction)}</button>
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-[#ddd6c4] bg-white shadow-sm">
            <table className="w-full text-start text-sm">
              <thead><tr className="border-b border-[#ddd6c4] text-[#5b6b62]">
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.user)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.role)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.division)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.status)}</th>
                <th className="px-4 py-3 text-start font-bold">{t(c.columns.action)}</th>
              </tr></thead>
              <tbody>
                {demoGrants.map((g) => (
                  <tr key={g.user} className="border-b border-[#eee7d6] last:border-0">
                    <td className="px-4 py-3 font-bold text-[#012a1c]">{g.user}</td>
                    <td className="px-4 py-3">{ROLE_LABELS[g.role][lang]}</td>
                    <td className="px-4 py-3">{g.division ? t(c.divisionLabels[g.division]) : t(c.orgWide)}</td>
                    <td className="px-4 py-3">{g.revoked ? t(c.revoked) : t(c.active)}</td>
                    <td className="px-4 py-3"><button type="button" disabled className="rounded-full border border-[#012a1c]/30 px-3 py-1 font-bold text-[#5b6b62]">{t(c.revokeAction)}</button></td>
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
