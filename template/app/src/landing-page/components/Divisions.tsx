// VIVANTIA NOVA — divisions section (replaces demo ExamplesCarousel).
import { useLang } from "../../auth/useLang";
import { divisionsSection } from "../landingContent";
import { SectionTitle } from "./SectionTitle";

export function Divisions() {
  const [lang] = useLang();
  const c = divisionsSection;
  return (
    <section id="divisions" className="mx-auto mt-32 max-w-7xl px-6 lg:px-8">
      <p className="text-center font-bold tracking-[0.18em] text-[#8a5a12] dark:text-[#ebbb66]">{c.kicker[lang]}</p>
      <SectionTitle title={c.title[lang]} description={c.intro[lang]} />
      <div className="grid gap-6 md:grid-cols-2">
        {c.divisions.map((d) => (
          <a key={d.code} href={d.href} className="border-border hover:bg-muted/20 rounded-lg border p-6 transition-colors">
            <p className="font-bold text-[#8a5a12] dark:text-[#ebbb66]">{d.code}</p>
            <h3 className="text-foreground mt-2 text-xl font-bold">{d.name[lang]}</h3>
            <p className="text-muted-foreground mt-2 leading-7">{d.description[lang]}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
