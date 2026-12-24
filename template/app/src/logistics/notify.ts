// VIVANTIA NOVA ONE — notifications (Stage 8, PROPOSED design).
// Pure TypeScript templates only; no sending, no provider chosen
// (Stage 2 decision). Rules enforced here:
// - Subjects never carry sensitive detail (reference only, no customer
//   names, no medical content ever).
// - Medical-restricted events produce NO notification at all.
// - WhatsApp channel is refused for anything medical (and medical
//   produces nothing anyway); channel choice is recorded, not sent.
import { SHIPMENT_STATE_LABELS, type ShipmentState } from "./shipment";

export type NotifyLang = "en" | "ar";
export type NotifyChannel = "email" | "in_app" | "whatsapp";

export interface NotifyInput {
  kind: "status_changed" | "exception_raised" | "assignment_changed";
  reference: string;
  toState?: ShipmentState;
  medicalRestricted?: boolean;
  channel: NotifyChannel;
}

export interface Notification {
  channel: NotifyChannel;
  subject: string;
  body: string;
}

const TEMPLATES = {
  status_changed: {
    en: {
      subject: (r: string) => `Shipment ${r} update`,
      body: (r: string, s: string) =>
        `Shipment ${r} is now: ${s}. Sign in to VIVANTIA NOVA ONE for details.`,
    },
    ar: {
      subject: (r: string) => `تحديث الشحنة ${r}`,
      body: (r: string, s: string) =>
        `الشحنة ${r} الآن: ${s}. سجّل الدخول إلى فيفانتيا نوفا ONE للتفاصيل.`,
    },
  },
  exception_raised: {
    en: {
      subject: (r: string) => `Shipment ${r} needs attention`,
      body: (r: string) =>
        `An exception was raised on shipment ${r}. Sign in to review. No details are included in this message.`,
    },
    ar: {
      subject: (r: string) => `الشحنة ${r} تحتاج إلى انتباه`,
      body: (r: string) =>
        `سُجّل استثناء على الشحنة ${r}. سجّل الدخول للمراجعة. لا تتضمن هذه الرسالة أي تفاصيل.`,
    },
  },
  assignment_changed: {
    en: {
      subject: (r: string) => `Shipment ${r} assignment updated`,
      body: (r: string) =>
        `The assignment for shipment ${r} changed. Sign in to see your jobs.`,
    },
    ar: {
      subject: (r: string) => `تحديث إسناد الشحنة ${r}`,
      body: (r: string) =>
        `تغيّر إسناد الشحنة ${r}. سجّل الدخول لرؤية مهامك.`,
    },
  },
} as const;

/** Returns null when no notification may be sent (medical-restricted). */
export function buildNotification(
  input: NotifyInput,
  lang: NotifyLang,
): Notification | null {
  if (input.medicalRestricted) return null; // never, any channel
  if (!input.reference.trim()) throw new Error("reference is required");
  const t = TEMPLATES[input.kind][lang];
  const stateLabel = input.toState
    ? SHIPMENT_STATE_LABELS[input.toState][lang]
    : "";
  const body =
    input.kind === "status_changed"
      ? (t.body as (r: string, s: string) => string)(input.reference, stateLabel)
      : (t.body as (r: string) => string)(input.reference);
  return { channel: input.channel, subject: t.subject(input.reference), body };
}
