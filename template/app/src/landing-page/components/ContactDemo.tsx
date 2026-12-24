// Contact demo form: sends and stores NOTHING. No medical-details field.
// Real contact details are REQUIRED placeholders until mu supplies them.
import { useState } from "react";
import { Button } from "../../client/components/ui/button";
import { useLang } from "../../auth/useLang";
import { contactSection, divisionsSection } from "../landingContent";
import { SectionTitle } from "./SectionTitle";

export function ContactDemo() {
  const [lang] = useLang();
  const c = contactSection;
  const [status, setStatus] = useState<"idle" | "success" | "invalid">("idle");
  const inputCls = "border-border bg-background text-foreground w-full rounded-md border px-3 py-2";
  return (
    <section id="contact" className="mx-auto mt-32 max-w-3xl px-6 pb-24 lg:px-8">
      <p className="text-center font-bold tracking-[0.18em] text-[#8a5a12] dark:text-[#ebbb66]">{c.kicker[lang]}</p>
      <SectionTitle title={c.title[lang]} description={c.demoNotice[lang]} />
      <p role="alert" className="border-border mb-6 rounded-lg border p-4 font-semibold">{c.medicalWarning[lang]}</p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const email = new FormData(e.currentTarget).get("email");
          setStatus(typeof email === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "success" : "invalid");
        }}
      >
        <div><label htmlFor="vn-name" className="mb-1 block font-semibold">{c.name[lang]}</label>
          <input id="vn-name" name="name" required className={inputCls} /></div>
        <div><label htmlFor="vn-email" className="mb-1 block font-semibold">{c.email[lang]}</label>
          <input id="vn-email" name="email" type="email" required className={inputCls} /></div>
        <div><label htmlFor="vn-division" className="mb-1 block font-semibold">{c.division[lang]}</label>
          <select id="vn-division" name="division" className={inputCls}>
            {divisionsSection.divisions.map((d) => <option key={d.code} value={d.code}>{d.name[lang]}</option>)}
          </select></div>
        <div><label htmlFor="vn-message" className="mb-1 block font-semibold">{c.message[lang]}</label>
          <textarea id="vn-message" name="message" rows={4} className={inputCls} /></div>
        <Button type="submit" size="lg">{c.send[lang]}</Button>
        {status !== "idle" && (
          <p role="status" className="font-semibold">{status === "success" ? c.success[lang] : c.invalidEmail[lang]}</p>
        )}
      </form>
    </section>
  );
}
