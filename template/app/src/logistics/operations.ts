// VIVANTIA NOVA ONE — server operations design (Stage 7, PROPOSED).
// Pure handlers over an injected store interface: no framework, DB or
// network imports, so they unit-test in isolation. In the app each handler
// becomes a Wasp action that MUST re-run these checks server-side in one
// transaction with the audit write; UI hiding is not security.
// ONE is planned/prototype, not deployed. No GPS/POD claims.
//
// Fleet policy is UNDECIDED by mu (shared / division-locked / coordinator
// override + audit). It is therefore a REQUIRED configurable parameter
// with NO default: callers must pass mu's decision explicitly once made.
// Until then handlers reject cross-division assignment under every policy
// except the explicit override path, which itself requires a coordinator
// actor and writes an audit event.
import { createAuditEvent, type AuditEvent } from "./audit";
import {
  can,
  canRoleTransitionTo,
  type Division,
  type Role,
} from "./rbac";
import {
  approveShipment,
  canTransition,
  transition,
  type ShipmentState,
} from "./shipment";
import {
  validateShipmentInput,
  type ShipmentInput,
  type ValidationError,
} from "./validate";

export type FleetPolicy =
  | "SHARED"
  | "DIVISION_LOCKED"
  | "COORDINATOR_OVERRIDE";

export interface Actor {
  id: string;
  role: Role;
  /** Division membership; null = organisation-wide grant. */
  division: Division | null;
}

export interface ShipmentRecord {
  reference: string;
  division: Division;
  state: ShipmentState;
  originCity: string;
  destinationCity: string;
  weightKg: number;
  readyDate: string;
  contactEmail?: string;
  medicalRestricted: boolean;
  assignedDriverId?: string;
  assignedVehicleDivision?: Division;
  createdAt: string;
  updatedAt: string;
}

/** Persistence seam. Real implementation: Prisma in a Wasp action. */
export interface OperationsStore {
  get(reference: string): ShipmentRecord | undefined;
  put(record: ShipmentRecord): void;
  appendAudit(event: AuditEvent): void;
  auditLog(): readonly AuditEvent[];
}

/** Reference in-memory store for tests/prototype only. Not production. */
export function createInMemoryStore(): OperationsStore {
  const records = new Map<string, ShipmentRecord>();
  const audit: AuditEvent[] = [];
  return {
    get: (reference) => records.get(reference),
    put: (record) => void records.set(record.reference, { ...record }),
    appendAudit: (event) => void audit.push(event),
    auditLog: () => [...audit],
  };
}

export type OperationErrorCode =
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "ALREADY_EXISTS"
  | "VALIDATION"
  | "INVALID_TRANSITION"
  | "FLEET_POLICY";

export interface OperationError {
  code: OperationErrorCode;
  message: { en: string; ar: string };
  validation?: ValidationError[];
}

export type OperationResult =
  | { ok: true; record: ShipmentRecord }
  | { ok: false; error: OperationError };

const fail = (
  code: OperationErrorCode,
  en: string,
  ar: string,
  validation?: ValidationError[],
): OperationResult => ({
  ok: false,
  error: { code, message: { en, ar }, validation },
});

const forbidden = () =>
  fail("FORBIDDEN", "Not permitted for this role/division.",
    "غير مسموح لهذا الدور/القطاع.");
const notFound = () =>
  fail("NOT_FOUND", "Shipment not found.", "الشحنة غير موجودة.");

export interface CreateOptions {
  now?: Date;
}

export function createShipment(
  store: OperationsStore,
  actor: Actor,
  input: ShipmentInput,
  options: CreateOptions = {},
): OperationResult {
  const now = options.now ?? new Date();
  const validation = validateShipmentInput(input, actor.role, now);
  if (!validation.ok) {
    return fail("VALIDATION", "Input failed validation.",
      "فشل التحقق من المدخلات.", validation.errors);
  }
  const division = input.division as Division;
  const medicalRestricted = input.medicalRestricted === true;
  // Medical creation is coordinator-only even where validate passed:
  // validate already rejects medical fields/division for other roles.
  if (!can(actor.role, "shipment:create", {
    actorDivision: actor.division,
    recordDivision: division,
    medicalRestricted,
  }) && !(medicalRestricted && actor.role === "MEDICAL_COORDINATOR")) {
    return forbidden();
  }
  const reference = input.reference as string;
  if (store.get(reference)) {
    return fail("ALREADY_EXISTS", "Reference already exists.",
      "المرجع موجود مسبقاً.");
  }
  const record: ShipmentRecord = {
    reference,
    division,
    state: "DRAFT",
    originCity: (input.originCity as string).trim(),
    destinationCity: (input.destinationCity as string).trim(),
    weightKg: input.weightKg as number,
    readyDate: input.readyDate as string,
    contactEmail: input.contactEmail as string | undefined,
    medicalRestricted,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  store.put(record);
  store.appendAudit(createAuditEvent({
    type: "SHIPMENT_CREATED",
    actorId: actor.id,
    entityType: "shipment",
    entityId: reference,
    // Metadata only; never medical details.
    summary: `created division=${division} state=DRAFT`,
    now,
  }));
  return { ok: true, record };
}

export interface TransitionOptions {
  now?: Date;
  /** Required for EXCEPTION / ON_HOLD / CANCELLED; stored in audit. */
  reason?: string;
}

export function transitionShipment(
  store: OperationsStore,
  actor: Actor,
  reference: string,
  to: ShipmentState,
  options: TransitionOptions = {},
): OperationResult {
  const now = options.now ?? new Date();
  const record = store.get(reference);
  if (!record) return notFound();
  const ctx = {
    actorDivision: actor.division,
    recordDivision: record.division,
    medicalRestricted: record.medicalRestricted,
  };
  const isApproval = record.state === "DRAFT" && to === "READY";
  if (isApproval) {
    if (!can(actor.role, "shipment:approve", ctx)) return forbidden();
  } else if (
    !can(actor.role, "shipment:transition", ctx) ||
    !canRoleTransitionTo(actor.role, to)
  ) {
    return forbidden();
  }
  if (!canTransition(record.state, to)) {
    return fail("INVALID_TRANSITION",
      `Cannot move ${record.state} -> ${to}.`,
      `لا يمكن الانتقال من ${record.state} إلى ${to}.`);
  }
  if ((to === "EXCEPTION" || to === "ON_HOLD" || to === "CANCELLED") &&
      !options.reason?.trim()) {
    return fail("VALIDATION", "A reason is required for this change.",
      "السبب مطلوب لهذا التغيير.");
  }
  const from = record.state;
  const next = isApproval ? approveShipment(from) : transition(from, to);
  const updated = { ...record, state: next, updatedAt: now.toISOString() };
  store.put(updated);
  store.appendAudit(createAuditEvent({
    type: isApproval
      ? "APPROVAL_GRANTED"
      : to === "EXCEPTION"
        ? "EXCEPTION_RAISED"
        : "STATUS_CHANGED",
    actorId: actor.id,
    entityType: "shipment",
    entityId: reference,
    summary: `${from} -> ${next}${options.reason ? ` reason=${options.reason.trim()}` : ""}`,
    now,
  }));
  return { ok: true, record: updated };
}

export interface AssignInput {
  driverId: string;
  /** Division the vehicle/driver belongs to (fleet policy input). */
  resourceDivision: Division;
}

export interface AssignOptions {
  now?: Date;
  /**
   * REQUIRED, no default: cross-division fleet assignment is undecided.
   * SHARED = any division resource; DIVISION_LOCKED = same division only;
   * COORDINATOR_OVERRIDE = cross-division only by COORDINATOR/OWNER_ADMIN
   * with an audit event naming the override.
   */
  fleetPolicy: FleetPolicy;
}

export function assignShipment(
  store: OperationsStore,
  actor: Actor,
  reference: string,
  input: AssignInput,
  options: AssignOptions,
): OperationResult {
  const now = options.now ?? new Date();
  const record = store.get(reference);
  if (!record) return notFound();
  if (!input.driverId.trim()) {
    return fail("VALIDATION", "Driver is required.", "السائق مطلوب.");
  }
  if (!can(actor.role, "shipment:assign", {
    actorDivision: actor.division,
    recordDivision: record.division,
    medicalRestricted: record.medicalRestricted,
  })) {
    return forbidden();
  }
  if (record.state !== "READY" && record.state !== "EXCEPTION") {
    return fail("INVALID_TRANSITION",
      `Cannot assign from ${record.state}; shipment must be READY.`,
      "لا يمكن الإسناد إلا لشحنة جاهزة.");
  }
  const crossDivision = input.resourceDivision !== record.division;
  let override = false;
  if (crossDivision) {
    if (options.fleetPolicy === "DIVISION_LOCKED") {
      return fail("FLEET_POLICY",
        "Cross-division assignment is locked by fleet policy.",
        "الإسناد عبر القطاعات مقفل حسب سياسة الأسطول.");
    }
    if (options.fleetPolicy === "COORDINATOR_OVERRIDE") {
      if (actor.role !== "COORDINATOR" && actor.role !== "OWNER_ADMIN") {
        return fail("FLEET_POLICY",
          "Cross-division assignment needs a coordinator override.",
          "الإسناد عبر القطاعات يحتاج تجاوزاً من المنسق.");
      }
      override = true;
    }
    // SHARED: allowed, still audited below.
  }
  const updated: ShipmentRecord = {
    ...record,
    state: "ASSIGNED",
    assignedDriverId: input.driverId.trim(),
    assignedVehicleDivision: input.resourceDivision,
    updatedAt: now.toISOString(),
  };
  store.put(updated);
  store.appendAudit(createAuditEvent({
    type: "ASSIGNMENT_CHANGED",
    actorId: actor.id,
    entityType: "shipment",
    entityId: reference,
    summary:
      `driver=${updated.assignedDriverId} resourceDivision=${input.resourceDivision}` +
      ` fleetPolicy=${options.fleetPolicy}${override ? " override=true" : ""}`,
    now,
  }));
  return { ok: true, record: updated };
}
