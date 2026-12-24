import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../client/components/ui/accordion";

import { useLang } from "../../auth/useLang";
import { faqSection } from "../landingContent";

interface FAQ {
  id: number;
  question: string;
  answer: string;
  href?: string;
}

// VIVANTIA NOVA: bilingual heading/items from landingContent (clone
// structure/classes unchanged). `faqs` prop kept for LandingPage compat.
export function FAQ({ faqs: _faqs }: { faqs?: FAQ[] }) {
  const [lang] = useLang();
  return (
    <div className="mx-auto mt-32 max-w-4xl px-6 pb-8 sm:pb-24 sm:pt-12 lg:max-w-7xl lg:px-8 lg:py-32">
      <h2 className="text-foreground mb-12 text-center text-2xl font-bold leading-10 tracking-tight">
        {faqSection.title[lang]}
      </h2>

      <Accordion type="single" collapsible className="w-full space-y-4">
        {faqSection.items.map((faq) => (
          <AccordionItem
            key={faq.id}
            value={`faq-${faq.id}`}
            className="border-border hover:bg-muted/20 rounded-lg border px-6 py-2 transition-all duration-200"
          >
            <AccordionTrigger className="text-foreground hover:text-primary text-start text-base font-semibold leading-7 transition-colors duration-200">
              {faq.question[lang]}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              <div className="flex flex-col items-start justify-between gap-4">
                <p className="text-muted-foreground flex-1 text-base leading-7">
                  {faq.answer[lang]}
                </p>
                {faq.href && (
                  <a
                    href={faq.href}
                    className="text-primary hover:text-primary/80 shrink-0 whitespace-nowrap text-base font-medium leading-7 transition-colors duration-200"
                  >
                    {faqSection.learnMore[lang]} {lang === "ar" ? "←" : "→"}
                  </a>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
