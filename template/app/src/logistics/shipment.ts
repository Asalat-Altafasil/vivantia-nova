// VIVANTIA NOVA ONE — shipment lifecycle (Stage 7 domain, PROPOSED design).
// Canonical states from Ultra Pack 15 status unification. Do not reinvent:
// DRAFT -> READY -> ASSIGNED -> DISPATCHED -> PICKED_UP -> IN_TRANSIT ->
// DELIVERED, plus EXCEPTION / ON_HOLD / CANCELLED paths.
// "Approved" is an audit approval EVENT that moves DRAFT -> READY; it is
// NOT a shipment state. Pure TypeScript: no framework, DB or network imports.
// ONE is a planned internal platform (prototype); nothing here claims GPS,
// proof-of-delivery, or a deployed product.

export const SHIPMENT_STATES = [
  "DRAFT",
  "READY",
  "ASSIGNED",
  "DISPATCHED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "EXCEPTION",
  "ON_HOLD",
  "CANCELLED",
] as const;

export type ShipmentState = (typeof SHIPMENT_STATES)[number];

export interface LocalizedLabel {
  en: string;
  ar: string;
}

export const SHIPMENT_STATE_LABELS: Record<ShipmentState, LocalizedLabel> = {
  DRAFT: { en: "Draft", ar: "مسودة" },
  READY: { en: "Ready", ar: "جاهز" },
  ASSIGNED: { en: "Assigned", ar: "تم الإسناد" },
  DISPATCHED: { en: "Dispatched", ar: "تم الإرسال" },
  PICKED_UP: { en: "Picked up", ar: "تم الاستلام" },
  IN_TRANSIT: { en: "In transit", ar: "قيد النقل" },
  DELIVERED: { en: "Delivered", ar: "تم التسليم" },
  EXCEPTION: { en: "Exception", ar: "استثناء" },
  ON_HOLD: { en: "On hold", ar: "قيد الانتظار" },
  CANCELLED: { en: "Cancelled", ar: "ملغي" },
};

export const TERMINAL_STATES: ReadonlySet<ShipmentState> = new Set([
  "DELIVERED",
  "CANCELLED",
]);

/**
 * Allowed transitions. Resume paths from EXCEPTION / ON_HOLD return to an
 * operational state explicitly; the caller records why in the audit event.
 * No transition may skip the approval gate: DRAFT can only reach READY
 * (via the approval event) or CANCELLED.
 */
export const TRANSITIONS: Record<ShipmentState, readonly ShipmentState[]> = {
  DRAFT: ["READY", "CANCELLED"],
  READY: ["ASSIGNED", "ON_HOLD", "CANCELLED"],
  ASSIGNED: ["DISPATCHED", "EXCEPTION", "ON_HOLD", "CANCELLED"],
  DISPATCHED: ["PICKED_UP", "EXCEPTION", "ON_HOLD"],
  PICKED_UP: ["IN_TRANSIT", "EXCEPTION"],
  IN_TRANSIT: ["DELIVERED", "EXCEPTION", "ON_HOLD"],
  DELIVERED: [],
  EXCEPTION: ["ASSIGNED", "DISPATCHED", "IN_TRANSIT", "ON_HOLD", "CANCELLED"],
  ON_HOLD: ["READY", "ASSIGNED", "DISPATCHED", "IN_TRANSIT", "CANCELLED"],
  CANCELLED: [],
};

export function isShipmentState(value: unknown): value is ShipmentState {
  return (
    typeof value === "string" &&
    (SHIPMENT_STATES as readonly string[]).includes(value)
  );
}

export function canTransition(from: ShipmentState, to: ShipmentState): boolean {
  return TRANSITIONS[from].includes(to);
}

export function allowedNextStates(
  from: ShipmentState,
): readonly ShipmentState[] {
  return TRANSITIONS[from];
}

export class InvalidTransitionError extends Error {
  readonly from: ShipmentState;
  readonly to: ShipmentState;
  constructor(from: ShipmentState, to: ShipmentState) {
    super(`Invalid shipment transition: ${from} -> ${to}`);
    this.name = "InvalidTransitionError";
    this.from = from;
    this.to = to;
  }
}

/** Validate and return the next state, or throw InvalidTransitionError. */
export function transition(
  from: ShipmentState,
  to: ShipmentState,
): ShipmentState {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
  return to;
}

/**
 * Approval is an event, not a state. Approving is only meaningful from
 * DRAFT and lands in READY. Callers must persist an APPROVAL_GRANTED
 * audit event (see audit.ts) in the same transaction as the state change.
 */
export const APPROVAL_EVENT = "APPROVAL_GRANTED" as const;

export function approveShipment(from: ShipmentState): ShipmentState {
  if (from !== "DRAFT") throw new InvalidTransitionError(from, "READY");
  return "READY";
}

export function stateLabel(state: ShipmentState, lang: "en" | "ar"): string {
  return SHIPMENT_STATE_LABELS[state][lang];
}
