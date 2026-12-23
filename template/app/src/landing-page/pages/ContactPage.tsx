// VIVANTIA NOVA Stage 5 — Contact. DEMO form: sends and stores nothing.
// Never request medical/sensitive information here. Feedback renders beside
// the form and follows the current language after a switch.
import { useState, type FormEvent } from "react";
import { PageShell, useLang } from "./PageShell";
import { contactContent } from "./pagesContent";

export function ContactPage() {
  const [lang, toggle] = useLang();
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const c = contactContent;
  const page = {
    kicker: c.kicker,
    title: c.title,
    intro: c.intro,
    notice: c.warning,
    sections: [],
  };
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const valid = name.length > 0 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && message.length > 0;
    setStatus(valid ? "ok" : "err");
  }
  const inputCls =
    "mt-1.5 w-full rounded-lg border border-[#c9c2ae] px-3.5 py-3 font-inherit";
  return (
    <PageShell page={page} lang={lang} onToggleLang={toggle} showCta={false}>
      <form
        onSubmit={onSubmit}
        noValidate
        className="mx-auto grid max-w-2xl gap-4 rounded-2xl border border-[#ddd6c4] bg-white p-7"
      >
        <label className="font-bold">
          {c.labels.name[lang]}
          <input name="name" autoComplete="name" className={inputCls} />
        </label>
        <label className="font-bold">
          {c.labels.email[lang]}
          <input name="email" type="email" autoComplete="email" className={inputCls} />
        </label>
        <label className="font-bold">
          {c.labels.division[lang]}
          <select name="division" className={inputCls}>
            {c.divisions.map((d) => (
              <option key={d.en} value={d.en}>
                {d[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="font-bold">
          {c.labels.message[lang]}
          <textarea name="message" rows={5} className={inputCls} />
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#012a1c] px-6 py-3 font-extrabold text-white"
        >
          {c.labels.send[lang]}
        </button>
        {status !== "idle" && (
          <p
            role={status === "ok" ? "status" : "alert"}
            className={
              status === "ok"
                ? "rounded-xl border border-[#7fb98e] bg-[#e9f6ec] px-4 py-3.5 leading-relaxed"
                : "rounded-xl border border-[#d98a8a] bg-[#fdecec] px-4 py-3.5 leading-relaxed"
            }
          >
            {status === "ok" ? c.success[lang] : c.error[lang]}
          </p>
        )}
      </form>
      <section className="mx-auto mt-12 max-w-2xl text-center">
        <h2 className="text-2xl font-bold">{c.detailsHeading[lang]}</h2>
        <p className="mt-3 leading-loose">
          {c.detailsLine[lang]}{" "}
          <span className="font-bold text-[#8a5a12]">REQUIRED</span>
        </p>
        <p className="mt-2 leading-relaxed text-[#5b6b62]">{c.detailsNote[lang]}</p>
      </section>
    </PageShell>
  );
}
