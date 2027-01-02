// VIVANTIA NOVA announcement bar (V15): replaces template GitHub-star
// announcement. Bilingual, honest planned status, no invented claims.
import { useLang } from "../../../auth/useLang";
import { navContent } from "../../../landing-page/landingContent";

export function Announcement() {
  const [lang] = useLang();
  return (
    <div className="relative flex w-full items-center justify-center gap-3 bg-[#012a1c] p-3 text-center font-semibold text-[#ffdf92]">
      <a href="/divisions" className="cursor-pointer transition-opacity hover:opacity-90">
        {navContent.announcement[lang]}
      </a>
      <div className="hidden h-5 w-0.5 self-stretch bg-[#ebbb66]/40 lg:block"></div>
      <a
        href="/divisions"
        className="hidden cursor-pointer rounded-full bg-[#ebbb66]/20 px-2.5 py-1 text-xs tracking-wider transition-colors hover:bg-[#ebbb66]/30 lg:block"
      >
        {navContent.announcementCta[lang]}
      </a>
    </div>
  );
}
