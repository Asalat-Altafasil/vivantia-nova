// Public tracking prototype (Stage 7/8). PLANNED, labelled demo: the form
// sends and stores nothing; lookup is local against fictional demo codes.
// Coarse status + generic service label only — never addresses, names,
// division detail, or medical information. Restricted references get a
// generic contact-the-coordinator message. Route NOT wired
// (uncompiled) — tracker patch note /track (public, rate-limited first).
import { useState, type FormEvent } from "react";
import { useLang } from "../auth/useLang";
import { demoTrackingRecords, trackingContent, type DemoTrackingRecord } from "./trackingContent";

type LookupResult =
  | { status: "idle" }
  | { status: "empty" }
  | { status: "unknown" }
  | { status: "found"; reference: string; record: DemoTrackingRecord };

export function PublicTrackingPage() {
  const [lang, toggleLang] = useLang();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<LookupResult>({ status: "idle" });
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = trackingContent;

  function onSubmit(e: FormEvent) {
    e.preventDefault(); // demo: sends and stores nothing
    const reference = code.trim().toUpperCase();
    if (reference === "") {
      setResult({ status: "empty" });
      return;
    }
    const record = demoTrackingRecords[reference];
    setResult(record ? { status: "found", reference, record } : { status: "unknown" });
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
          <span className="ms-auto rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">{t(c.prototypeBadge)}</span>
          <button type="button" onClick={toggleLang} className="rounded-full border border-white/45 px-4 py-2 font-bold">{t(c.languageToggle)}</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3" role="note">{t(c.demoNotice)}</p>
        <p className="mt-3 text-sm text-[#5b6b62]">
          {t(c.demoCodesLabel)}: {Object.keys(demoTrackingRecords).join(" · ")}
        </p>
        <form onSubmit={onSubmit} className="mt-6 rounded-2xl border border-[#ddd6c4] bg-white p-5 shadow-sm">
          <label htmlFor="tracking-code" className="font-bold">{t(c.codeLabel)}</label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              id="tracking-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t(c.codePlaceholder)}
              autoComplete="off"
              className="min-h-11 flex-1 rounded-xl border border-[#ddd6c4] bg-[#f7f5ef] px-3 py-2"
            />
            <button type="submit" className="min-h-11 rounded-full bg-[#012a1c] px-5 py-2 font-bold text-white">{t(c.submitButton)}</button>
          </div>
        </form>

        <div aria-live="polite">
          {result.status === "empty" && (
            <p className="mt-4 rounded-xl border border-[#b45309] bg-[#fff4e5] px-4 py-3" role="alert">{t(c.emptyError)}</p>
          )}
          {result.status === "unknown" && (
            <p className="mt-4 rounded-xl border border-[#b45309] bg-[#fff4e5] px-4 py-3" role="alert">{t(c.unknownError)}</p>
          )}
          {result.status === "found" && result.record.kind === "restricted" && (
            <p className="mt-4 rounded-xl border border-[#012a1c]/25 bg-white px-4 py-3" role="note">{t(c.restrictedMessage)}</p>
          )}
          {result.status === "found" && result.record.kind === "coarse" && (
            <section aria-label={t(c.resultTitle)} className="mt-4 rounded-2xl border border-[#ddd6c4] bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold">{t(c.resultTitle)}</h2>
              <p className="mt-2">{t(c.referenceEchoLabel)}: {result.reference}</p>
              <p className="mt-1">{t(c.serviceLabel)}</p>
              <p className="mt-2 text-2xl font-bold text-[#012a1c]">{t(result.record.coarseStatus)}</p>
              <p className="mt-2 text-sm text-[#5b6b62]">{t(c.coarseNote)}</p>
            </section>
          )}
        </div>

        <footer className="mt-12 border-t border-[#ddd6c4] pt-6 text-sm text-[#5b6b62]">{t(c.footer)}</footer>
      </main>
    </div>
  );
}
