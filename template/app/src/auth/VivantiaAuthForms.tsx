// VIVANTIA NOVA — custom bilingual auth forms (Stage 4, Option B).
// Presentation/copy only: Wasp still owns hashing, sessions, verification
// and reset tokens via its generated `login`/`signup` client actions.
// Email-only auth (social configs stay commented out, ADR-004 PROPOSED).
// Errors render beside the form, follow the language toggle, and never
// show raw server text or reveal whether an account exists on login.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { login, requestPasswordReset, resetPassword, signup, verifyEmail } from "wasp/client/auth";
import { authContent, type Lang, type Localized } from "./authContent";
import { mapLoginError, mapResetError, mapSignupError, mapVerifyOutcome, requestResetOutcome, validateAuthFields, validateEmailOnly, validateResetPasswords, type FieldError } from "./authForm";

const inputCls =
  "mt-1 block w-full rounded-lg border border-[#012a1c]/30 bg-white px-3 py-2.5 text-[#10231b] focus:border-[#8a5a12] focus:outline-none focus:ring-2 focus:ring-[#ebbb66]";
const labelCls = "block text-sm font-bold text-[#10231b]";
const btnCls =
  "w-full rounded-full bg-[#012a1c] px-4 py-2.5 font-bold text-[#ffdf92] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#ebbb66]";

function Field({ id, label, error, lang, children }: {
  id: string; label: string; error?: Localized; lang: Lang; children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-red-700">
          {error[lang]}
        </p>
      )}
    </div>
  );
}

function useAuthForm(kind: "login" | "signup", lang: Lang) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [formError, setFormError] = useState<Localized | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors = validateAuthFields(email, password);
    setFieldErrors(errors);
    setFormError(null);
    if (errors.length) return;
    setBusy(true);
    try {
      if (kind === "login") {
        await login({ email: email.trim(), password });
        // RedirectIfLoggedIn / useAuth takes over from here.
      } else {
        // Wasp's EmailSignupData type requires the userSignupFields keys;
        // the server getters recompute username/isAdmin from the email
        // (getEmailUserFields) — client values are never trusted.
        // preferredLanguage carries the current UI language as the
        // account preference (V23); the server validates it ('en'|'ar',
        // else null) and it grants nothing.
        await signup({ email: email.trim(), password, username: email.trim(), isAdmin: false, preferredLanguage: lang });
        setSuccess(true);
      }
    } catch (err) {
      setFormError(kind === "login" ? mapLoginError(err) : mapSignupError(err));
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setBusy(false);
    }
  }
  const errFor = (f: "email" | "password") => fieldErrors.find((x) => x.field === f)?.message;
  return { email, setEmail, password, setPassword, errFor, formError, success, busy, onSubmit, errorRef };
}

function FormShell({ lang, formError, success, successMessage, errorRef, children }: {
  lang: Lang; formError: Localized | null; success: boolean;
  successMessage?: Localized;
  errorRef: React.RefObject<HTMLDivElement | null>; children: React.ReactNode;
}) {
  return (
    <>
      {formError && (
        <div ref={errorRef} tabIndex={-1} role="alert"
          className="mb-4 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 focus:outline-none focus:ring-2 focus:ring-red-300">
          {formError[lang]}
        </div>
      )}
      {success ? (
        <p role="status" className="rounded-xl border border-[#7fb98e] bg-[#e9f6ec] px-3 py-2 text-sm font-medium text-[#10231b]">
          {(successMessage ?? authContent.signup.success)[lang]}
        </p>
      ) : children}
    </>
  );
}

export function VivantiaLoginForm({ lang }: { lang: Lang }) {
  const c = authContent;
  const f = useAuthForm("login", lang);
  return (
    <FormShell lang={lang} formError={f.formError} success={false} errorRef={f.errorRef}>
      <form onSubmit={f.onSubmit} noValidate className="space-y-4">
        <Field id="login-email" label={c.login.emailLabel[lang]} error={f.errFor("email")} lang={lang}>
          <input id="login-email" name="email" type="email" autoComplete="email" dir="ltr"
            placeholder={c.login.emailPlaceholder[lang]} value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            aria-invalid={!!f.errFor("email")} aria-describedby={f.errFor("email") ? "login-email-error" : undefined}
            className={inputCls} />
        </Field>
        <Field id="login-password" label={c.login.passwordLabel[lang]} error={f.errFor("password")} lang={lang}>
          <input id="login-password" name="password" type="password" autoComplete="current-password"
            value={f.password} onChange={(e) => f.setPassword(e.target.value)}
            aria-invalid={!!f.errFor("password")} aria-describedby={f.errFor("password") ? "login-password-error" : undefined}
            className={inputCls} />
        </Field>
        <button type="submit" disabled={f.busy} className={btnCls}>
          {f.busy ? c.login.submitting[lang] : c.login.submit[lang]}
        </button>
      </form>
    </FormShell>
  );
}

export function VivantiaSignupForm({ lang }: { lang: Lang }) {
  const c = authContent;
  const f = useAuthForm("signup", lang);
  return (
    <FormShell lang={lang} formError={f.formError} success={f.success} errorRef={f.errorRef}>
      <form onSubmit={f.onSubmit} noValidate className="space-y-4">
        <Field id="signup-email" label={c.signup.emailLabel[lang]} error={f.errFor("email")} lang={lang}>
          <input id="signup-email" name="email" type="email" autoComplete="email" dir="ltr"
            placeholder={c.login.emailPlaceholder[lang]} value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            aria-invalid={!!f.errFor("email")} aria-describedby={f.errFor("email") ? "signup-email-error" : undefined}
            className={inputCls} />
        </Field>
        <Field id="signup-password" label={c.signup.passwordLabel[lang]} error={f.errFor("password")} lang={lang}>
          <input id="signup-password" name="password" type="password" autoComplete="new-password"
            value={f.password} onChange={(e) => f.setPassword(e.target.value)}
            aria-invalid={!!f.errFor("password")}
            aria-describedby={f.errFor("password") ? "signup-password-error" : "signup-password-hint"}
            className={inputCls} />
          <p id="signup-password-hint" className="mt-1 text-sm text-[#5b6b62]">{c.signup.passwordHint[lang]}</p>
        </Field>
        <button type="submit" disabled={f.busy} className={btnCls}>
          {f.busy ? c.signup.submitting[lang] : c.signup.submit[lang]}
        </button>
      </form>
    </FormShell>
  );
}

// --- V21: request-reset / reset-password / email-verify (Option B) ---
// Same rules: Wasp owns tokens; generic messages, no existence leak,
// raw server text never shown, feedback follows the language toggle.

function tokenFromUrl(): string | null {
  return typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("token");
}

export function VivantiaRequestResetForm({ lang }: { lang: Lang }) {
  const c = authContent;
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const err = fieldErrors.find((x) => x.field === "email")?.message;
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors = validateEmailOnly(email);
    setFieldErrors(errors);
    if (errors.length) return;
    setBusy(true);
    try {
      await requestPasswordReset({ email: email.trim() });
    } catch {
      // Anti-enumeration: identical generic outcome whatever happened.
    } finally {
      setBusy(false);
      setDone(true);
    }
  }
  return (
    <FormShell lang={lang} formError={null} success={done}
      successMessage={requestResetOutcome()} errorRef={errorRef}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field id="reset-request-email" label={c.requestPasswordReset.emailLabel[lang]} error={err} lang={lang}>
          <input id="reset-request-email" name="email" type="email" autoComplete="email" dir="ltr"
            placeholder={c.login.emailPlaceholder[lang]} value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!err} aria-describedby={err ? "reset-request-email-error" : undefined}
            className={inputCls} />
        </Field>
        <button type="submit" disabled={busy} className={btnCls}>
          {busy ? c.requestPasswordReset.submitting[lang] : c.requestPasswordReset.submit[lang]}
        </button>
      </form>
    </FormShell>
  );
}

export function VivantiaResetPasswordForm({ lang }: { lang: Lang }) {
  const c = authContent;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [formError, setFormError] = useState<Localized | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const errFor = (f: "password" | "confirmPassword") =>
    fieldErrors.find((x) => x.field === f)?.message;
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors = validateResetPasswords(password, confirm);
    setFieldErrors(errors);
    setFormError(null);
    if (errors.length) return;
    const token = tokenFromUrl();
    if (!token) {
      setFormError(c.passwordReset.missingToken);
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setBusy(true);
    try {
      await resetPassword({ token, password });
      setSuccess(true);
    } catch (err) {
      setFormError(mapResetError(err));
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setBusy(false);
    }
  }
  return (
    <FormShell lang={lang} formError={formError} success={success}
      successMessage={c.passwordReset.success} errorRef={errorRef}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field id="reset-password" label={c.passwordReset.newPasswordLabel[lang]} error={errFor("password")} lang={lang}>
          <input id="reset-password" name="password" type="password" autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errFor("password")}
            aria-describedby={errFor("password") ? "reset-password-error" : "reset-password-hint"}
            className={inputCls} />
          <p id="reset-password-hint" className="mt-1 text-sm text-[#5b6b62]">{c.signup.passwordHint[lang]}</p>
        </Field>
        <Field id="reset-confirm" label={c.passwordReset.confirmPasswordLabel[lang]} error={errFor("confirmPassword")} lang={lang}>
          <input id="reset-confirm" name="confirmPassword" type="password" autoComplete="new-password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)}
            aria-invalid={!!errFor("confirmPassword")}
            aria-describedby={errFor("confirmPassword") ? "reset-confirm-error" : undefined}
            className={inputCls} />
        </Field>
        <button type="submit" disabled={busy} className={btnCls}>
          {busy ? c.passwordReset.submitting[lang] : c.passwordReset.submit[lang]}
        </button>
      </form>
    </FormShell>
  );
}

export function VivantiaVerifyEmail({ lang }: { lang: Lang }) {
  const c = authContent;
  const [state, setState] = useState<"verifying" | "done">("verifying");
  const [message, setMessage] = useState<Localized | null>(null);
  const [ok, setOk] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return; // token is single-use; never verify twice
    started.current = true;
    const token = tokenFromUrl();
    if (!token) {
      setMessage(c.emailVerification.missingToken);
      setState("done");
      return;
    }
    verifyEmail({ token })
      .then((result) => {
        setOk(!!result?.success);
        setMessage(mapVerifyOutcome(result ?? null));
      })
      .catch((err) => setMessage(mapVerifyOutcome(null, err)))
      .finally(() => setState("done"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (state === "verifying") {
    return (
      <p role="status" aria-live="polite" className="text-sm font-medium text-[#10231b]">
        {c.emailVerification.verifying[lang]}
      </p>
    );
  }
  return (
    <p role={ok ? "status" : "alert"}
      className={ok
        ? "rounded-xl border border-[#7fb98e] bg-[#e9f6ec] px-3 py-2 text-sm font-medium text-[#10231b]"
        : "rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-800"}>
      {message?.[lang]}
    </p>
  );
}
