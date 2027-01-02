import { Link as WaspRouterLink, routes } from "wasp/client/router";
import { AuthPageLayout } from "../AuthPageLayout";
import { authContent } from "../authContent";
import { useLang } from "../useLang";
import { VivantiaRequestResetForm } from "../VivantiaAuthForms";

// VIVANTIA NOVA (Stage 4, Option B, V21): custom bilingual EN/AR RTL page
// on Wasp's auth actions; Wasp owns tokens. Generic messages only — no
// account-existence leak, raw server text never shown.
export function RequestPasswordResetPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = authContent;
  return (
    <AuthPageLayout>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold tracking-[0.14em] text-[#012a1c]">{t(c.brand)}</p>
          <h1 className="mt-2 text-2xl font-bold text-[#10231b]">{t(c.requestPasswordReset.title)}</h1>
          SUBc.requestPasswordReset.title
        </div>
        <button type="button" onClick={toggleLang}
          className="rounded-full border border-[#012a1c]/30 px-3 py-1.5 text-sm font-bold text-[#012a1c]">
          {t(c.common.languageToggle)}
        </button>
      </div>
      <p className="mb-4 rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-3 py-2 text-sm text-[#10231b]" role="note">
        {t(c.internalNotice)}
      </p>
      <VivantiaRequestResetForm lang={lang} />
      <br />
      <span className="text-sm font-medium text-gray-900">
        <WaspRouterLink to={routes.LoginRoute.to} className="font-bold text-[#8a5a12] underline">
          {t(c.requestPasswordReset.backToLogin)}
        </WaspRouterLink>
      </span>
      <p className="mt-4 text-sm text-[#5b6b62]">{t(c.common.supportNote)}</p>
    </AuthPageLayout>
  );
}
