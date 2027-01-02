// VIVANTIA NOVA ONE highlight (replaces demo AIReady/ExampleHighlightedFeature).
// Planned internal platform, prototype — not deployed, not external SaaS.
import { Button } from "../../client/components/ui/button";
import { useLang } from "../../auth/useLang";
import { oneSection } from "../landingContent";
import { HighlightedFeature } from "./HighlightedFeature";

export function OneHighlight() {
  const [lang] = useLang();
  const c = oneSection;
  return (
    <section id="one">
      <HighlightedFeature
        name={c.title[lang]}
        direction="row-reverse"
        description={
          <div>
            <p className="font-bold tracking-[0.18em] text-[#8a5a12] dark:text-[#ebbb66]">
              {c.kicker[lang]} · {c.badge[lang]}
            </p>
            <p className="text-muted-foreground mt-3 leading-7">{c.description[lang]}</p>
            <ul className="text-muted-foreground mt-4 list-disc space-y-2 ps-5 leading-7">
              {c.points.map((p) => <li key={p.en}>{p[lang]}</li>)}
            </ul>
            <div className="mt-6">
              <Button size="lg" asChild><a href="#contact">{c.cta[lang]}</a></Button>
            </div>
          </div>
        }
        highlightedComponent={
          <div className="border-border w-full rounded-lg border bg-[#012a1c] p-6 text-white" role="img" aria-label={c.title[lang]}>
            <p className="font-bold tracking-[0.18em] text-[#ebbb66]">VIVANTIA NOVA ONE</p>
            <p className="mt-1 text-sm text-[#d8e6dd]">{c.badge[lang]}</p>
            <ol className="mt-6 flex flex-wrap gap-2">
              {c.pipeline.map((s) => (
                <li key={s.en} className="rounded-full border border-[#ebbb66]/50 px-3 py-1 text-sm">{s[lang]}</li>
              ))}
            </ol>
          </div>
        }
      />
    </section>
  );
}
