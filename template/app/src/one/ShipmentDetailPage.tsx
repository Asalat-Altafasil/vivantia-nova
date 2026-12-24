// Coordinator shipment detail prototype (Stage 7). PLANNED, DEMO data,
// disabled actions. Medical-restricted variant: sensitive fields render
// only when can() passes (Medical Coordinator only); the demo role switch
// is local state for design review — the real app must check server-side.
// Route NOT wired (uncompiled) — tracker patch note /one/shipments/:ref.
import { useState } from "react";
import { useLang } from "../auth/useLang";
import { can, canRoleTransitionTo, ROLE_LABELS, type Role } from "../logistics/rbac";
import { SHIPMENT_STATE_LABELS, allowedNextStates } from "../logistics/shipment";
import { demoShipmentDetail, shipmentDetailContent } from "./shipmentDetailContent";
import { OneShell } from "./OneShell";

const DEMO_ROLES: readonly Role[] = ["COORDINATOR", "DISPATCHER", "MEDICAL_COORDINATOR"];

export function ShipmentDetailPage() {
  const [lang, toggleLang] = useLang();
  const [demoRole, setDemoRole] = useState<Role>("DISPATCHER");
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = shipmentDetailContent;
  const d = demoShipmentDetail;
  const actions = allowedNextStates(d.state).filter((to) =>
    canRoleTransitionTo("COORDINATOR", to),
  );
  const canSeeRestricted = can(demoRole, "medical:read", {
    actorDivision: null,
    recordDivision: d.medicalVariant.division,
    medicalRestricted: true,
  });
  return (
    <OneShell role="COORDINATOR">
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="bg-[#012a1c] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em]">{t(c.brand)}</p>
            <h1 className="mt-1 text-3xl font-bold">{t(c.title)}</h1>
            <p className="mt-1 text-[#d8e6dd]">{t(c.subtitle)}</p>
            <p className="mt-2 text-sm font-bold text-[#ebbb66]">{ROLE_LABELS.COORDINATOR[lang]}</p>
          </div>
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">{t(c.prototypeBadge)}</span>
          <button type="button" onClick={toggleLang} className="rounded-full border border-white/45 px-4 py-2 font-bold">{t(c.languageToggle)}</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>

        <section aria-label={t(c.title)} className="mt-8 rounded-2xl border border-[#ddd6c4] bg-white p-5 shadow-sm">
          <p className="text-lg font-bold">{t(c.referenceLabel)}: {d.reference}</p>
          <p className="mt-1">{t(c.divisionLabel)}: {t(c.divisions[d.division])} · {t(c.stateLabel)}: {SHIPMENT_STATE_LABELS[d.state][lang]}</p>
          <h2 className="mt-5 text-xl font-bold">{t(c.partiesTitle)}</h2>
          <ul className="mt-2 grid gap-1">
            <li>{t(c.senderLabel)}: {d.sender}</li>
            <li>{t(c.receiverLabel)}: {d.receiver}</li>
            <li>{t(c.driverLabel)}: {d.driver}</li>
            <li>{t(c.windowLabel)}: {d.window}</li>
          </ul>
        </section>

        <section aria-label={t(c.exceptionTitle)} className="mt-8">
          <h2 className="text-2xl font-bold">{t(c.exceptionTitle)}</h2>
          <p className="mt-3 rounded-xl border border-[#b45309] bg-[#fff4e5] px-4 py-3" role="alert">{t(c.exceptionBanner)}</p>
        </section>

        <section aria-label={t(c.timelineTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.timelineTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.timelineNote)}</p>
          <ol className="mt-4 grid gap-3">
            {d.timeline.map((step) => (
              <li key={step.state} className="rounded-2xl border border-[#ddd6c4] bg-white p-4 shadow-sm">
                <p className="font-bold">
                  {SHIPMENT_STATE_LABELS[step.state][lang]}
                  {step.state === d.state ? ` · ${t(c.currentStep)}` : ""}
                  {step.occurredAt === null ? ` · ${t(c.pendingStep)}` : ""}
                </p>
                <p className="mt-1 text-sm text-[#5b6b62]">{t(step.note)}{step.occurredAt ? <> · <span dir="ltr">{step.occurredAt}</span></> : ""}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label={t(c.documentsTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.documentsTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.documentsNote)}</p>
          <ul className="mt-4 grid gap-3">
            {d.documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#ddd6c4] bg-white p-4 shadow-sm">
                <span className="font-bold">{t(doc.name)}</span>
                <span className="text-sm text-[#5b6b62]">{doc.id}</span>
                <button type="button" disabled aria-disabled="true" className="ms-auto min-h-11 cursor-not-allowed rounded-full border border-[#ddd6c4] bg-[#f7f5ef] px-4 py-2 font-bold text-[#8a5a12] opacity-70">{t(c.documentOpenDisabled)}</button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label={t(c.auditTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.auditTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.auditNote)}</p>
          <ul className="mt-4 grid gap-3">
            {d.audit.map((e) => (
              <li key={e.occurredAt + e.type} className="rounded-2xl border border-[#ddd6c4] bg-white p-4 shadow-sm">
                <p className="font-bold">{c.eventLabels[e.type] ? t(c.eventLabels[e.type]!) : e.type} · {e.actorId}</p>
                <p className="mt-1 text-sm text-[#5b6b62]">{t(e.summary)} · <span dir="ltr">{e.occurredAt}</span></p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label={t(c.actionsTitle)} className="mt-10">
          <h2 className="text-2xl font-bold">{t(c.actionsTitle)}</h2>
          <p className="mt-1 text-[#5b6b62]">{t(c.actionsNote)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {actions.length === 0 ? <span className="text-[#5b6b62]">{t(c.noActions)}</span> :
              actions.map((to) => (
                <button key={to} type="button" disabled aria-disabled="true" className="min-h-11 cursor-not-allowed rounded-full bg-[#012a1c] px-5 py-2 font-bold text-white opacity-60">{SHIPMENT_STATE_LABELS[to][lang]}</button>
              ))}
          </div>
        </section>

        <section aria-label={t(c.medicalTitle)} className="mt-10 rounded-2xl border border-[#012a1c]/25 bg-white p-5 shadow-sm">
          <h2 className="text-2xl font-bold">{t(c.medicalTitle)}</h2>
          <p className="mt-2" role="note">{t(c.medicalNotice)}</p>
          <p className="mt-3 font-bold">{t(c.referenceLabel)}: {d.medicalVariant.reference} · {t(c.divisions[d.medicalVariant.division])} · {SHIPMENT_STATE_LABELS[d.medicalVariant.state][lang]}</p>
          <label className="mt-4 flex flex-wrap items-center gap-3 font-bold">
            {t(c.demoRoleLabel)}
            <select
              value={demoRole}
              onChange={(e) => setDemoRole(e.target.value as Role)}
              className="min-h-11 rounded-xl border border-[#ddd6c4] bg-[#f7f5ef] px-3 py-2"
            >
              {DEMO_ROLES.map((role) => (
                <option key={role} value={role}>{ROLE_LABELS[role][lang]}</option>
              ))}
            </select>
          </label>
          {canSeeRestricted ? (
            <p className="mt-4 rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3">
              <strong>{t(c.restrictedFieldLabel)}:</strong> {t(c.restrictedFieldValue)}
            </p>
          ) : (
            <p className="mt-4 rounded-xl border border-[#ddd6c4] bg-[#f7f5ef] px-4 py-3" role="note">{t(c.restrictedHidden)}</p>
          )}
        </section>

        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">{t(c.footer)}</footer>
      </main>
    </div>
      </OneShell>
  );
}
