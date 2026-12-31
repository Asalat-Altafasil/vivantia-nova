// VIVANTIA NOVA — guarded public-intake core (Stage 5/7/9, PROPOSED, V29).
//
// Pure composition for the public /request form: the rateLimit.ts
// "request" policy via an injected rateLimitStore.ts store, strict
// field validation/normalisation, a honeypot, and an injected save.
// Mirrors the V28 guarded public-tracking core.
//
// NOT wired into IntakePage or any Wasp action, and public intake is
// NOT live because of this file: the page remains a labelled demo that
// sends and stores nothing. Wiring is owed a privacy-minimised
// rate-limit key source (Stage 2 hosting decision), a real store/DB
// decision, spam controls beyond this core, coordinator contact facts
// (REQUIRED), and legal review of the privacy notice. The caller must
// supply an already-minimised/hashed key; this core never sees or
// stores a raw IP and never keys by email/name (personal data).
// See docs/vivantia-nova/PUBLIC-INTAKE-GUARD-DESIGN.md (PROPOSED).
//
// Medical boundary: there is deliberately NO medical-details field.
// A MEDICAL division request is coordination-only; any medical-detail
// field smuggled into the payload is rejected (never silently
// stripped, never stored), with the bilingual medical warning.
// Nothing here implies clinical, hospital, pharmacy, or
// patient-facing services. Outcomes never echo submitted values.

import type { RateLimitStore } from "./rateLimitStore";
import { DIVISIONS, type Division } from "./rbac";
import type { LocalizedLabel } from "./shipment";

export interface PublicIntakeRequest {
  name: string;
  organisation?: string;
  email: string;
  phone?: string;
  division: Division;
  originCity?: string;
  destinationCity?: string;
  message?: string;
  consent: true;
}

export interface PublicIntakeDeps {
  rateLimitStore: RateLimitStore;
  /** Injected persistence; return value is ignored, never echoed. */
  save: (request: PublicIntakeRequest) => Promise<unknown>;
}

export interface PublicIntakeInput {
  /** Raw form payload (unknown shape); only known fields are read. */
  payload: unknown;
  /** Already privacy-minimised/hashed key; missing/empty fails closed. */
  rateLimitKey: unknown;
  nowMs: number;
}

export interface PublicIntakeFieldError {
  field: string;
  code: string;
  message: LocalizedLabel;
}

export type PublicIntakeOutcome =
  | { kind: "accepted"; message: LocalizedLabel }
  | { kind: "invalid"; errors: PublicIntakeFieldError[] }
  | { kind: "blocked"; message: LocalizedLabel; retryAfterSeconds: number }
  | { kind: "unavailable"; message: LocalizedLabel };

export const PUBLIC_INTAKE_ACCEPTED_MESSAGE: LocalizedLabel = {
  en: "Thank you. A coordinator will review your request and reply.",
  ar: "شكراً لك. سيراجع المنسق طلبك ويرد عليك.",
};

const BLOCKED_MESSAGE: LocalizedLabel = {
  en: "Too many attempts. Please wait and try again, or contact the coordinator.",
  ar: "محاولات كثيرة جداً. يرجى الانتظار والمحاولة مجدداً، أو التواصل مع المنسق.",
};

const UNAVAILABLE_MESSAGE: LocalizedLabel = {
  en: "We could not receive your request right now. Please try again later, or contact the coordinator.",
  ar: "تعذر استلام طلبك الآن. يرجى المحاولة لاحقاً، أو التواصل مع المنسق.",
};

const MEDICAL_MESSAGE: LocalizedLabel = {
  en: "Never include medical details here. Medical coordination is handled privately by the Medical Coordinator only.",
  ar: "لا تُدخل أي تفاصيل طبية هنا. التنسيق الطبي يتم بشكل خاص عبر منسق القطاع الطبي فقط.",
};

/** Payload keys that must never arrive on a public form. */
const FORBIDDEN_MEDICAL_FIELDS = [
  "medicalNotes",
  "medicalDetails",
  "diagnosis",
  "patientName",
  "medicalRecord",
  "prescription",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s\-()]{5,18}[0-9]$/;
// Control characters other than tab/newline have no place in intake text.
// eslint-disable-next-line no-control-regex
const CONTROL_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function fieldError(
  field: string,
  code: string,
  en: string,
  ar: string,
): PublicIntakeFieldError {
  return { field, code, message: { en, ar } };
}

/** Trimmed string within cap, or undefined when absent/blank/invalid. */
function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return undefined;
  if (CONTROL_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

function blocked(retryAfterSeconds: number): PublicIntakeOutcome {
  return {
    kind: "blocked",
    message: BLOCKED_MESSAGE,
    retryAfterSeconds: Math.max(1, Math.ceil(retryAfterSeconds)),
  };
}

const ACCEPTED: PublicIntakeOutcome = {
  kind: "accepted",
  message: PUBLIC_INTAKE_ACCEPTED_MESSAGE,
};

/**
 * Guarded public intake submission.
 *
 * Order matters: the rate-limit attempt is recorded first — including
 * for malformed and honeypot submissions, so abuse still counts — and
 * a blocked attempt never validates or saves. A filled honeypot then
 * returns the identical accepted outcome without saving, so bots get
 * no signal. Only then is the payload validated and saved.
 */
export async function guardedPublicIntake(
  deps: PublicIntakeDeps,
  input: PublicIntakeInput,
): Promise<PublicIntakeOutcome> {
  if (typeof input.rateLimitKey !== "string" || !input.rateLimitKey.trim()) {
    return blocked(60);
  }
  if (!Number.isFinite(input.nowMs)) return blocked(60);

  const decision = deps.rateLimitStore.attempt(
    "request",
    input.rateLimitKey,
    input.nowMs,
  );
  if (!decision.allowed) return blocked(decision.retryAfterSeconds);

  const payload =
    input.payload && typeof input.payload === "object"
      ? (input.payload as Record<string, unknown>)
      : {};

  // Honeypot: humans never see/fill it. Same outcome as success,
  // nothing saved, no signal about which check fired.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return ACCEPTED;
  }

  const errors: PublicIntakeFieldError[] = [];

  const hasMedical =
    payload.medicalRestricted === true ||
    FORBIDDEN_MEDICAL_FIELDS.some((field) => {
      const value = payload[field];
      return typeof value === "string" ? value.trim().length > 0 : value != null;
    });
  if (hasMedical) {
    errors.push({
      field: "message",
      code: "MEDICAL_DETAILS_FORBIDDEN",
      message: MEDICAL_MESSAGE,
    });
  }

  const name = cleanText(payload.name, 120);
  if (!name) {
    errors.push(fieldError("name", "NAME_REQUIRED",
      "Please enter your name (up to 120 characters).",
      "يرجى إدخال اسمك (حتى 120 حرفاً)."));
  }

  const emailRaw = cleanText(payload.email, 254);
  const email = emailRaw?.toLowerCase();
  if (!email || !EMAIL_PATTERN.test(email)) {
    errors.push(fieldError("email", "EMAIL_INVALID",
      "Please enter a valid email address.",
      "يرجى إدخال بريد إلكتروني صحيح."));
  }

  const division =
    typeof payload.division === "string" &&
    (DIVISIONS as readonly string[]).includes(payload.division)
      ? (payload.division as Division)
      : undefined;
  if (!division) {
    errors.push(fieldError("division", "DIVISION_INVALID",
      "Please choose a service area.",
      "يرجى اختيار مجال الخدمة."));
  }

  if (payload.consent !== true) {
    errors.push(fieldError("consent", "CONSENT_REQUIRED",
      "Please agree to be contacted about this request.",
      "يرجى الموافقة على التواصل معك بشأن هذا الطلب."));
  }

  // Optional fields: present-but-invalid is an error, never silently
  // dropped or truncated; absent/blank simply stays absent.
  const optional: Partial<PublicIntakeRequest> = {};
  const optionalSpecs = [
    ["organisation", 160, "Organisation is too long (up to 160 characters).", "اسم الجهة طويل جداً (حتى 160 حرفاً)."],
    ["originCity", 80, "Origin city is too long (up to 80 characters).", "مدينة الانطلاق طويلة جداً (حتى 80 حرفاً)."],
    ["destinationCity", 80, "Destination city is too long (up to 80 characters).", "مدينة الوصول طويلة جداً (حتى 80 حرفاً)."],
    ["message", 2000, "Message is too long (up to 2000 characters).", "الرسالة طويلة جداً (حتى 2000 حرف)."],
  ] as const;
  for (const [field, cap, en, ar] of optionalSpecs) {
    const raw = payload[field];
    if (raw === undefined || raw === null || raw === "") continue;
    const cleaned = cleanText(raw, cap);
    if (!cleaned) errors.push(fieldError(field, "FIELD_INVALID", en, ar));
    else optional[field] = cleaned;
  }

  let phone: string | undefined;
  if (payload.phone !== undefined && payload.phone !== null && payload.phone !== "") {
    const cleaned = cleanText(payload.phone, 20);
    if (!cleaned || !PHONE_PATTERN.test(cleaned)) {
      errors.push(fieldError("phone", "PHONE_INVALID",
        "Please enter a valid phone number, or leave it blank.",
        "يرجى إدخال رقم هاتف صحيح، أو تركه فارغاً."));
    } else {
      phone = cleaned;
    }
  }

  if (errors.length > 0 || !name || !email || !division) {
    return { kind: "invalid", errors };
  }

  const request: PublicIntakeRequest = {
    name,
    email,
    division,
    consent: true,
    ...optional,
    ...(phone ? { phone } : {}),
  };

  try {
    await deps.save(request);
  } catch {
    // Save failure reveals nothing: generic outcome, no error text,
    // no submitted value carried out.
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }
  return ACCEPTED;
}
