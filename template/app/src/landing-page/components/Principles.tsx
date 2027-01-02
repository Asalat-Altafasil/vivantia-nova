// Principles, not testimonials: no invented proof (replaces demo Testimonials).
import { Card, CardContent, CardFooter } from "../../client/components/ui/card";
import { useLang } from "../../auth/useLang";
import { principlesSection } from "../landingContent";
import { SectionTitle } from "./SectionTitle";

export function Principles() {
  const [lang] = useLang();
  const c = principlesSection;
  return (
    <section className="mx-auto mt-32 max-w-7xl px-6 sm:mt-56 lg:px-8">
      <p className="text-center font-bold tracking-[0.18em] text-[#8a5a12] dark:text-[#ebbb66]">{c.kicker[lang]}</p>
      <SectionTitle title={c.title[lang]} description={c.intro[lang]} />
      <div className="grid gap-6 md:grid-cols-3">
        {c.principles.map((p) => (
          <Card key={p.title.en} className="flex flex-col justify-between">
            <CardContent className="p-6">
              <blockquote className="leading-7"><p className="italic">“{p.quote[lang]}”</p></blockquote>
            </CardContent>
            <CardFooter className="pt-0"><p className="font-bold">{p.title[lang]}</p></CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
