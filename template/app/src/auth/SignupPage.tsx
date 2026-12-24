import { SignupForm } from "wasp/client/auth";
import { Link as WaspRouterLink, routes } from "wasp/client/router";
import { AuthPageLayout } from "./AuthPageLayout";
import { RedirectIfLoggedIn } from "./RedirectIfLoggedIn";
import { authContent } from "./authContent";
import { useLang } from "./useLang";

// VIVANTIA NOVA (Stage 4): bilingual shell copy around Wasp's SignupForm.
// NOTE: SignupForm's internal labels are Wasp defaults (English) — localizing
// them needs a custom form or Wasp i18n support; not claimed done.
// Social providers: none enabled in auth.wasp.ts — ADR-004 decision for mu.
export function SignupPage() {
  const [lang, toggleLang] = useLang();
  const t = (s: { en: string; ar: string }) => s[lang];
  const c = authContent;
  return (
    <RedirectIfLoggedIn>
      <AuthPageLayout>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em] text-[#012a1c]">
              {t(c.brand)}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[#10231b]">
              {t(c.signup.title)}
            </h1>
            <p className="mt-1 text-sm text-[#5b6b62]">{t(c.signup.subtitle)}</p>
          </div>
          <button
            type="button"
            onClick={toggleLang}
            className="rounded-full border border-[#012a1c]/30 px-3 py-1.5 text-sm font-bold text-[#012a1c]"
          >
            {t(c.common.languageToggle)}
          </button>
        </div>
        <p className="mb-4 rounded-xl border border-[#ebbb66] bg-[#fff8e6] px-3 py-2 text-sm text-[#10231b]" role="note">
          {t(c.internalNotice)}
        </p>
        <SignupForm />
        <br />
        <span className="text-sm font-medium text-gray-900">
          {t(c.signup.haveAccount)}{" "}
          <WaspRouterLink to={routes.LoginRoute.to} className="font-bold text-[#8a5a12] underline">
            {t(c.signup.signIn)}
          </WaspRouterLink>
          .
        </span>
        <br />
        <p className="mt-4 text-sm text-[#5b6b62]">{t(c.signup.passwordHint)}</p>
        <p className="mt-1 text-sm text-[#5b6b62]">{t(c.signup.termsNotice)}</p>
        <p className="mt-1 text-sm text-[#5b6b62]">{t(c.common.supportNote)}</p>
      </AuthPageLayout>
    </RedirectIfLoggedIn>
  );
}
