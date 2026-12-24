import { LoginForm } from "wasp/client/auth";
import { Link as WaspRouterLink, routes } from "wasp/client/router";
import { AuthPageLayout } from "./AuthPageLayout";
import { RedirectIfLoggedIn } from "./RedirectIfLoggedIn";
import { authContent } from "./authContent";
import { useLang } from "./useLang";

// VIVANTIA NOVA (Stage 4): bilingual shell copy around Wasp's LoginForm.
// NOTE: LoginForm's internal labels are Wasp defaults (English) — localizing
// them needs a custom form or Wasp i18n support; not claimed done.
// Social providers: none enabled in auth.wasp.ts (google/gitHub/discord
// configs exist but are commented out) — ADR-004 decision for mu, kept as-is.
export function LoginPage() {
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
              {t(c.login.title)}
            </h1>
            <p className="mt-1 text-sm text-[#5b6b62]">{t(c.login.subtitle)}</p>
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
        <LoginForm />
        <br />
        <span className="text-sm font-medium text-gray-900 dark:text-gray-900">
          {t(c.login.noAccount)}{" "}
          <WaspRouterLink to={routes.SignupRoute.to} className="font-bold text-[#8a5a12] underline">
            {t(c.login.createAccount)}
          </WaspRouterLink>
          .
        </span>
        <br />
        <span className="text-sm font-medium text-gray-900">
          <WaspRouterLink
            to={routes.RequestPasswordResetRoute.to}
            className="font-bold text-[#8a5a12] underline"
          >
            {t(c.login.forgotPassword)}
          </WaspRouterLink>
        </span>
        <p className="mt-4 text-sm text-[#5b6b62]">{t(c.login.mfaNote)}</p>
        <p className="mt-1 text-sm text-[#5b6b62]">{t(c.common.supportNote)}</p>
      </AuthPageLayout>
    </RedirectIfLoggedIn>
  );
}
