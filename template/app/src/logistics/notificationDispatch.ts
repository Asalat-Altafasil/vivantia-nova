// VIVANTIA NOVA ONE — guarded notification dispatch core (Stage 8,
// PROPOSED, V30).
//
// Pure composition over the notify.ts templates: runtime validation,
// medical suppression, one-language/bilingual selection, optional
// de-duplication, and an injected sender. NOT wired into any action,
// job, or provider, and notifications are NOT live because of this
// file: no provider/channel is chosen (Stage 2 decision), no sender
// identity exists (REQUIRED), and nothing here sends anything by
// itself. See docs/vivantia-nova/NOTIFICATION-DISPATCH-DESIGN.md.
//
// Rules enforced here:
// - Medical-restricted events and MEDICAL-division events produce NO
//   notification on any channel (incl. WhatsApp), ever. Suppression
//   is checked before validation of anything else that could leak.
// - Smuggled sensitive fields (medical notes, diagnosis, patient
//   name, customer name, address, ...) are rejected, never copied
//   into a message, never echoed in an outcome.
// - Subjects/bodies come only from notify.ts templates (reference +
//   coarse state label); outcomes carry kind/channel/language mode
//   only — never recipient, reference, subject, or body.
// - Stored language exact 'en'/'ar' sends one language; unknown,
//   unset, or invalid falls back to a bilingual message, never a
//   guess. Sender/dedupe failure is generic, with no leak; a dedupe
//   check failure fails closed (nothing sent) so a retry cannot
//   double-send blindly.

import {
  buildNotification,
  type Notification,
  type NotifyChannel,
  type NotifyInput,
} from "./notify";
import { isShipmentState, type LocalizedLabel } from "./shipment";

export interface NotificationDispatchDeps {
  /** Injected delivery; return value is ignored, never echoed. */
  send: (message: Notification & { recipientId: string }) => Promise<unknown>;
  /**
   * Optional de-duplication store. Keys are opaque composites built
   * here; the store must treat them as internal identifiers.
   */
  dedupe?: {
    has: (key: string) => Promise<boolean>;
    add: (key: string) => Promise<unknown>;
  };
}

export interface NotificationDispatchInput {
  /** Raw event payload (unknown shape); only known fields are read. */
  payload: unknown;
}

export interface NotificationDispatchFieldError {
  field: string;
  code: string;
  message: LocalizedLabel;
}

export type NotificationDispatchOutcome =
  | {
      kind: "sent";
      channel: NotifyChannel;
      languageMode: "en" | "ar" | "bilingual";
      dedupeRecorded: boolean;
    }
  | { kind: "suppressed"; reason: "medical" }
  | { kind: "duplicate" }
  | { kind: "invalid"; errors: NotificationDispatchFieldError[] }
  | { kind: "unavailable"; message: LocalizedLabel };

const UNAVAILABLE_MESSAGE: LocalizedLabel = {
  en: "The notification could not be sent right now.",
  ar: "تعذر إرسال الإشعار الآن.",
};

const KINDS = ["status_changed", "exception_raised", "assignment_changed"] as const;
const CHANNELS = ["email", "in_app", "whatsapp"] as const;
const REFERENCE_SHAPE = /^[A-Z0-9][A-Z0-9-]{2,31}$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

// Fields that must never ride along on a notification event.
const SENSITIVE_FIELDS = [
  "medicalNotes",
  "medicalDetails",
  "diagnosis",
  "patientName",
  "medicalRestrictedDetails",
  "customerName",
  "recipientName",
  "address",
  "phone",
  "email",
  "notes",
  "message",
  "body",
  "subject",
] as const;

function err(
  field: string,
  code: string,
  en: string,
  ar: string,
): NotificationDispatchFieldError {
  return { field, code, message: { en, ar } };
}

export async function guardedNotificationDispatch(
  deps: NotificationDispatchDeps,
  input: NotificationDispatchInput,
): Promise<NotificationDispatchOutcome> {
  const payload =
    typeof input.payload === "object" && input.payload !== null
      ? (input.payload as Record<string, unknown>)
      : null;
  if (!payload) {
    return {
      kind: "invalid",
      errors: [err("payload", "invalid", "Invalid notification event.", "حدث إشعار غير صالح.")],
    };
  }

  // Medical suppression first: no notification, any channel, and no
  // further processing that could surface detail.
  if (payload.medicalRestricted === true || payload.division === "MEDICAL") {
    return { kind: "suppressed", reason: "medical" };
  }

  const errors: NotificationDispatchFieldError[] = [];
  for (const field of SENSITIVE_FIELDS) {
    if (field in payload) {
      errors.push(
        err(
          field,
          "sensitive_field",
          "Sensitive details must not be included in notifications.",
          "يجب عدم تضمين تفاصيل حساسة في الإشعارات.",
        ),
      );
    }
  }

  const kind = KINDS.includes(payload.kind as (typeof KINDS)[number])
    ? (payload.kind as NotifyInput["kind"])
    : null;
  if (!kind) {
    errors.push(err("kind", "invalid", "Unknown notification kind.", "نوع إشعار غير معروف."));
  }

  const channel = CHANNELS.includes(payload.channel as NotifyChannel)
    ? (payload.channel as NotifyChannel)
    : null;
  if (!channel) {
    errors.push(err("channel", "invalid", "Unknown notification channel.", "قناة إشعار غير معروفة."));
  }

  const reference =
    typeof payload.reference === "string"
      ? payload.reference.trim().toUpperCase()
      : "";
  if (!REFERENCE_SHAPE.test(reference)) {
    errors.push(err("reference", "invalid", "Invalid shipment reference.", "مرجع شحنة غير صالح."));
  }

  const recipientId =
    typeof payload.recipientId === "string" ? payload.recipientId.trim() : "";
  if (
    recipientId.length === 0 ||
    recipientId.length > 128 ||
    CONTROL_CHARS.test(recipientId)
  ) {
    errors.push(err("recipientId", "invalid", "Invalid recipient.", "مستلم غير صالح."));
  }

  let toState: NotifyInput["toState"];
  if (kind === "status_changed") {
    if (isShipmentState(payload.toState)) {
      toState = payload.toState;
    } else {
      errors.push(err("toState", "invalid", "Invalid shipment state.", "حالة شحنة غير صالحة."));
    }
  } else if (payload.toState !== undefined && !isShipmentState(payload.toState)) {
    errors.push(err("toState", "invalid", "Invalid shipment state.", "حالة شحنة غير صالحة."));
  }

  if (errors.length > 0 || !kind || !channel) {
    return { kind: "invalid", errors };
  }

  const languageMode: "en" | "ar" | "bilingual" =
    payload.preferredLanguage === "en"
      ? "en"
      : payload.preferredLanguage === "ar"
        ? "ar"
        : "bilingual";

  const base: NotifyInput = {
    kind,
    reference,
    toState,
    medicalRestricted: false,
    channel,
  };
  const en = buildNotification(base, "en");
  const ar = buildNotification(base, "ar");
  if (!en || !ar) {
    // Defensive: suppression above already handled medical; never send.
    return { kind: "suppressed", reason: "medical" };
  }
  const message: Notification =
    languageMode === "en"
      ? en
      : languageMode === "ar"
        ? ar
        : {
            channel,
            subject: `${en.subject} / ${ar.subject}`,
            body: `${en.body}\n\n${ar.body}`,
          };

  const dedupeKey = [kind, reference, toState ?? "-", channel, recipientId].join("|");
  if (deps.dedupe) {
    let seen: boolean;
    try {
      seen = await deps.dedupe.has(dedupeKey);
    } catch {
      return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
    }
    if (seen) return { kind: "duplicate" };
  }

  try {
    await deps.send({ ...message, recipientId });
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  let dedupeRecorded = false;
  if (deps.dedupe) {
    try {
      await deps.dedupe.add(dedupeKey);
      dedupeRecorded = true;
    } catch {
      dedupeRecorded = false; // sent honestly; retry may duplicate
    }
  }
  return { kind: "sent", channel, languageMode, dedupeRecorded };
}
