// VIVANTIA NOVA — ADR-004 one-language email send path (V27, pure).
//
// Wasp's built-in verify/reset send passes only the link, so wired
// sends stay bilingual (see emails.ts header). This module is the
// tested core of the replacement send path mu must approve under
// ADR-004 before it is wired: look the account up by email through an
// injected lookup, read its stored preferredLanguage, build the
// one-language (or bilingual-fallback) content with the existing V23
// builders, and hand it to an injected sender.
//
// Safety rules, enforced by tests:
// - Unknown account, missing/invalid stored language, or a lookup
//   failure NEVER blocks the email and never guesses: bilingual.
// - The result metadata carries mode/lang only — never the link, the
//   email address, or the stored value.
// - A sender failure propagates as a generic error; the link and
//   address are not embedded in it.
// - Nothing here sends mail by itself, reads a database, or logs.
//   Wiring (custom action/hook replacing Wasp's send, sender/domain
//   REQUIRED, migration for preferredLanguage) is mu's ADR-004 /
//   sender decision. Until then actual emails stay bilingual.
import { resolveEmailLanguage } from "../accountLanguage";
import {
  buildPasswordResetEmailContent,
  buildVerificationEmailContent,
  getInviteEmailContent,
} from "./emails";

export type AuthEmailKind = "verify" | "reset" | "invite";

export interface AuthEmailContent {
  subject: string;
  text: string;
  html: string;
}

export interface EmailSendPathDeps {
  /** Returns the account's stored preferredLanguage, or null/undefined. */
  lookupPreferredLanguage: (email: string) => Promise<unknown>;
  /** Sends one built email. Injected; no provider is chosen here. */
  send: (message: { to: string } & AuthEmailContent) => Promise<void>;
}

export interface EmailSendResult {
  kind: AuthEmailKind;
  mode: "single" | "bilingual";
  lang: "en" | "ar" | null;
  /** True when the lookup failed and bilingual fallback was used. */
  lookupFailed: boolean;
}

const BUILDERS: Record<
  AuthEmailKind,
  (link: string, preferredLanguage?: unknown) => AuthEmailContent
> = {
  verify: (link, preferredLanguage) =>
    buildVerificationEmailContent({ verificationLink: link, preferredLanguage }),
  reset: (link, preferredLanguage) =>
    buildPasswordResetEmailContent({ passwordResetLink: link, preferredLanguage }),
  invite: (link, preferredLanguage) =>
    getInviteEmailContent({ inviteLink: link, preferredLanguage }),
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Build and send one auth email through the injected deps.
 * Throws only a generic Error when the sender fails, or when the
 * address/link are empty (programmer error, no values echoed).
 */
export async function sendAuthEmail(
  deps: EmailSendPathDeps,
  input: { kind: AuthEmailKind; to: string; link: string },
): Promise<EmailSendResult> {
  const to = normalizeEmail(input.to ?? "");
  const link = (input.link ?? "").trim();
  if (!to || !link) {
    throw new Error("Auth email could not be sent.");
  }
  let preferredLanguage: unknown;
  let lookupFailed = false;
  try {
    preferredLanguage = await deps.lookupPreferredLanguage(to);
  } catch {
    lookupFailed = true;
    preferredLanguage = undefined;
  }
  const resolution = resolveEmailLanguage(preferredLanguage);
  const content = BUILDERS[input.kind](link, preferredLanguage);
  try {
    await deps.send({ to, ...content });
  } catch {
    throw new Error("Auth email could not be sent.");
  }
  return {
    kind: input.kind,
    mode: resolution.mode,
    lang: resolution.mode === "single" ? resolution.lang : null,
    lookupFailed,
  };
}
