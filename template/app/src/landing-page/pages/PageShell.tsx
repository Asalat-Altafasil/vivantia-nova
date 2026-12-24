// VIVANTIA NOVA — shared shell for Stage 5 corporate pages.
// Language: ?lang=ar opens Arabic RTL; toggle switches in place and every
// string (incl. form feedback) re-renders in the new language.
import { useEffect, useState, type ReactNode } from "react";
import vivantiaLogo from "../../client/static/vivantia_nova_logo_transparent.svg";
import {
  footerLinks,
  navLinks,
  pagesContent,
  shellText,
  type CorporatePage,
  type Lang,
} from "./pagesContent";

export function useLang(): [Lang, () => void] {
  const [lang, setLang] = useState<Lang>(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("lang") === "ar"
      ? "ar"
      : "en",
  );
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return [lang, () => setLang((l) => (l === "ar" ? "en" : "ar"))];
}

export function PageShell({
  page,
  lang,
  onToggleLang,
  children,
  showCta = true,
}: {
  page: CorporatePage;
  lang: Lang;
  onToggleLang: () => void;
  children?: ReactNode;
  showCta?: boolean;
}) {
  const t = (s: { en: string; ar: string }) => s[lang];
  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#10231b]">
      <header className="sticky top-0 z-20 bg-[#012a1c]/95 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-7 px-6 py-3.5">
          <a href="/" className="flex items-center gap-3 font-extrabold tracking-[0.14em]">
            <img src={vivantiaLogo} alt={t(shellText.logoAlt)} width={44} height={44} />
            <span>
              VIVANTIA NOVA
              <small className="block font-semibold tracking-normal text-[#ebbb66]">
                فيفانتيا نوفا
              </small>
            </span>
          </a>
          <nav className="ms-auto hidden gap-6 font-semibold md:flex" aria-label="Main">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-[#ebbb66]">
                {t(l.label)}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={onToggleLang}
            className="ms-auto rounded-full border border-white/45 px-4 py-2 font-bold md:ms-0"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </header>

      <section className="bg-[#012a1c] px-6 py-20 text-center text-white">
        <span className="inline-block rounded-full border border-[#ebbb66]/60 px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#ebbb66]">
          {t(page.kicker)}
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
          {t(page.title)}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#d8e6dd]">
          {t(page.intro)}
        </p>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-16">
        {page.notice && (
          <p className="mx-auto mb-10 max-w-3xl rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-4 py-3.5 leading-relaxed" role="note">
            {t(page.notice)}
          </p>
        )}
        {children ?? (
          <div className="grid gap-5 sm:grid-cols-2">
            {page.sections.map((s) => (
              <article key={s.heading.en} className="rounded-2xl border border-[#ddd6c4] bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-xl font-bold">{t(s.heading)}</h2>
                <p className="leading-relaxed text-[#5b6b62]">{t(s.body)}</p>
                {s.href && s.linkLabel && (
                  <a href={s.href} className="mt-4 inline-block font-extrabold text-[#8a5a12]">
                    {t(s.linkLabel)}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
        {showCta && (
          <section className="mt-16 text-center">
            <h2 className="text-3xl font-bold">{t(shellText.ctaTitle)}</h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#5b6b62]">
              {t(shellText.ctaBody)}
            </p>
            <a
              href="/contact"
              className="mt-6 inline-block rounded-full bg-[#012a1c] px-6 py-3 font-extrabold text-white"
            >
              {t(shellText.ctaButton)}
            </a>
          </section>
        )}
      </main>

      <footer className="bg-[#012a1c] px-6 py-14 text-[#d8e6dd]">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
          <div>
            <p className="font-bold text-white">{t(shellText.tagline)}</p>
            <p className="mt-3 leading-loose">
              {t(shellText.legalLine)}{" "}
              <span className="font-bold text-[#ebbb66]">REQUIRED</span>
            </p>
          </div>
          <nav aria-label={t(shellText.company)}>
            <h3 className="mb-2 font-bold text-white">{t(shellText.company)}</h3>
            {footerLinks.map((l) => (
              <a key={l.href} href={l.href} className="block leading-loose hover:text-[#ebbb66]">
                {t(l.label)}
              </a>
            ))}
          </nav>
          <div>
            <h3 className="mb-2 font-bold text-white">{t(shellText.honestHeading)}</h3>
            <p className="leading-relaxed">{t(shellText.honestBody)}</p>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/20 pt-5 text-sm">
          {t(shellText.copyright)}
        </p>
      </footer>
    </div>
  );
}

export function CorporatePageView({ pageKey }: { pageKey: string }) {
  const [lang, toggle] = useLang();
  return <PageShell page={pagesContent[pageKey]} lang={lang} onToggleLang={toggle} />;
}
