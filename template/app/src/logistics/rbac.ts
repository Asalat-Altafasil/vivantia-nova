// VIVANTIA NOVA ONE — role-based access (Stage 6 design, PROPOSED).
// Aligned with docs/vivantia-nova/STAGE6-ROLES-ORG-AUDIT-DESIGN.md.
// Pure functions only. In the app these checks MUST also run server-side in
// every Wasp query/action; UI hiding is not security. Cross-division fleet
// assignment is UNDECIDED (shared / division-locked / coordinator override)
// — this module deliberately does not implement a fleet guard.

import type { ShipmentState } from "./shipment";

export const ROLES = [
  "OWNER_ADMIN",
  "COORDINATOR",
  "MEDICAL_COORDINATOR",
  "DISPATCHER",
  "DRIVER",
  "CONTRACTS_MANAGER",
  "VIEWER_AUDITOR",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, { en: string; ar: string }> = {
  OWNER_ADMIN: { en: "Owner / Admin", ar: "المالك / المسؤول" },
  COORDINATOR: { en: "Coordinator", ar: "منسق" },
  MEDICAL_COORDINATOR: { en: "Medical Coordinator", ar: "منسق القطاع الطبي" },
  DISPATCHER: { en: "Dispatcher", ar: "مسؤول الإرسال" },
  DRIVER: { en: "Driver / Field Worker", ar: "سائق / عامل ميداني" },
  CONTRACTS_MANAGER: { en: "Contracts Manager", ar: "مدير العقود" },
  VIEWER_AUDITOR: { en: "Viewer / Auditor", ar: "مشاهد / مدقق" },
};

export const DIVISIONS = [
  "LOGISTICS",
  "MEDICAL",
  "CONSTRUCTION",
  "CONTRACTS",
] as const;

export type Division = (typeof DIVISIONS)[number];

export type Action =
  | "shipment:create"
  | "shipment:read"
  | "shipment:update"
  | "shipment:approve"
  | "shipment:assign"
  | "shipment:transition"
  | "medical:read"
  | "medical:write"
  | "audit:read"
  | "export:generate";

const PERMISSIONS: Record<Role, readonly Action[]> = {
  OWNER_ADMIN: [
    "shipment:create",
    "shipment:read",
    "shipment:update",
    "shipment:approve",
    "shipment:assign",
    "shipment:transition",
    "audit:read",
    "export:generate",
    // NOTE: no medical:* — medical information is Restricted and
    // Medical-Coordinator-only, including from admins (Stage 6 design).
  ],
  COORDINATOR: [
    "shipment:create",
    "shipment:read",
    "shipment:update",
    "shipment:approve",
    "shipment:assign",
    "shipment:transition",
    "export:generate",
  ],
  MEDICAL_COORDINATOR: ["medical:read", "medical:write", "shipment:read"],
  DISPATCHER: [
    "shipment:create",
    "shipment:read",
    "shipment:update",
    "shipment:assign",
    "shipment:transition",
  ],
  DRIVER: ["shipment:read", "shipment:transition"],
  CONTRACTS_MANAGER: ["shipment:read", "export:generate"],
  VIEWER_AUDITOR: ["shipment:read", "audit:read"],
};

export interface AccessContext {
  /** Division the actor is a member of; null = organisation-wide grant. */
  actorDivision: Division | null;
  /** Division that owns the record being accessed. */
  recordDivision: Division;
  /** True when the record carries Restricted medical information. */
  medicalRestricted?: boolean;
}

export function hasPermission(role: Role, action: Action): boolean {
  return PERMISSIONS[role].includes(action);
}

/**
 * Full check: permission + division scope + medical restriction.
 * Fails closed: cross-division access is denied by default, and any
 * medical-restricted record is denied to everyone except the
 * Medical Coordinator, whatever the action.
 */
export function can(role: Role, action: Action, ctx: AccessContext): boolean {
  if (ctx.medicalRestricted && role !== "MEDICAL_COORDINATOR") return false;
  if (action.startsWith("medical:") && role !== "MEDICAL_COORDINATOR") {
    return false;
  }
  if (!hasPermission(role, action)) return false;
  if (ctx.actorDivision !== null && ctx.actorDivision !== ctx.recordDivision) {
    return false;
  }
  return true;
}

/**
 * Which target states each role may move a shipment into.
 * Drivers report field progress only; approval/hold/cancel stay with
 * coordinators (and owner/admin). Viewer/auditor and contracts roles
 * never transition shipments.
 */
const TRANSITION_TARGETS: Record<Role, readonly ShipmentState[]> = {
  OWNER_ADMIN: [
    "READY",
    "ASSIGNED",
    "DISPATCHED",
    "PICKED_UP",
    "IN_TRANSIT",
    "DELIVERED",
    "EXCEPTION",
    "ON_HOLD",
    "CANCELLED",
  ],
  COORDINATOR: [
    "READY",
    "ASSIGNED",
    "DISPATCHED",
    "EXCEPTION",
    "ON_HOLD",
    "CANCELLED",
  ],
  MEDICAL_COORDINATOR: [],
  DISPATCHER: ["ASSIGNED", "DISPATCHED", "EXCEPTION", "ON_HOLD"],
  DRIVER: ["PICKED_UP", "IN_TRANSIT", "DELIVERED", "EXCEPTION"],
  CONTRACTS_MANAGER: [],
  VIEWER_AUDITOR: [],
};

export function canRoleTransitionTo(role: Role, to: ShipmentState): boolean {
  return TRANSITION_TARGETS[role].includes(to);
}
