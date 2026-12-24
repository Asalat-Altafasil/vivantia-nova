// VIVANTIA NOVA landing page — same Open SaaS structure/order as the
// template (Hero -> divisions -> highlighted -> features -> principles ->
// FAQ -> contact -> footer), VIVANTIA NOVA content only. Demo components
// ExamplesCarousel / AIReady / Testimonials are NOT used.
import { ContactDemo } from "./components/ContactDemo";
import { Divisions } from "./components/Divisions";
import { FAQ } from "./components/FAQ";
import { FeaturesGrid } from "./components/FeaturesGrid";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { OneHighlight } from "./components/OneHighlight";
import { Principles } from "./components/Principles";
import { SchemaMarkup } from "./components/SchemaMarkup";
import { faqs, features, footerNavigation } from "./contentSections";

export function LandingPage() {
  return (
    <div className="bg-background text-foreground">
      <SchemaMarkup />
      <main className="isolate">
        <Hero />
        <Divisions />
        <OneHighlight />
        <FeaturesGrid features={features} />
        <Principles />
        <FAQ faqs={faqs} />
        <ContactDemo />
      </main>
      <Footer footerNavigation={footerNavigation} />
    </div>
  );
}
