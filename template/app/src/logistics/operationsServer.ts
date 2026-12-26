// VIVANTIA NOVA ONE — Wasp server operations (Stage 7, PROPOSED).
//
// UNCOMPILED: staged following this template's server conventions
// (src/user/operations.ts, src/file-upload/operations.ts: zod schemas,
// ensureArgsSchemaOrThrowHttpError, HttpError, context.user,
// context.entities, generated types from "wasp/server/operations").
// It becomes real only after: successful `wasp install && wasp build`,
// Prisma draft applied (docs/vivantia-nova/PRISMA-SCHEMA-DRAFT.prisma.txt),
// operations.wasp.ts fragment applied to main.wasp.ts, and mu's decisions
// (ADRs, fleet policy). Entity/field names assume that draft unchanged;
// ShipmentRecord fields originCity/destinationCity/weightKg/readyDate/
// contactEmail/assignedDriverId are NOT in the draft yet and must be added
// to the schema (or the record narrowed) before this compiles against a
// real client. Do not claim this runs.
//
// Rules enforced here (WASP-ACTIONS-WIRING.md): authenticated only; actor
// role/division resolved from UserRole in DB, never from client input;
// pure handlers re-run RBAC+validation server-side; audit written in the
// same Prisma transaction; medical-restricted existence never leaked
// (generic 404 for non-Medical-Coordinators); fleet policy is required
// config with NO default until mu decides.
import { HttpError } from "wasp/errors";
import { prisma } from "wasp/server";
import type {
  AssignShipmentAction,
  CreateShipmentAction,
  GetDocumentUrlQuery,
  GetKpisQuery,
  GetShipmentQuery,
  GetShipmentsQuery,
  PublicTrackingQuery,
  TransitionShipmentAction,
} from "wasp/server/operations";
import * as z from "zod";
import { ensureArgsSchemaOrThrowHttpError } from "../server/validation";
import {
  canReadDocument,
  classifyDocument,
  makeDocumentRecord,
  signedUrlTtlSeconds,
  type DocumentKind,
} from "./documents";
import { summarizeKpis } from "./kpis";
import {
  assignShipment,
  createShipment,
  transitionShipment,
  type Actor,
  type FleetPolicy,
  type OperationResult,
  type OperationsStore,
  type ShipmentRecord,
} from "./operations";
import { resolveActorFromGrants } from "./actor";
import { can, DIVISIONS, type Division } from "./rbac";
import { searchShipments } from "./search";
import { SHIPMENT_STATES, type ShipmentState } from "./shipment";

// REQUIRED config, no default: set only from mu's fleet-policy decision.
const FLEET_POLICY: FleetPolicy | undefined = undefined;

type ShipmentPayload = { [key: string]: string | number | boolean | undefined };
type ResultPayload = { ok: boolean; record?: ShipmentPayload; error?: { code: string; messageEn: string; messageAr: string; validationJson?: string } };
function toPayload(r: ShipmentRecord): ShipmentPayload { return { ...r }; }
function resultPayload(r: OperationResult): ResultPayload {
  return r.ok ? { ok: true, record: toPayload(r.record) } : { ok: false, error: { code: r.error.code, messageEn: r.error.message.en, messageAr: r.error.message.ar, validationJson: r.error.validation ? JSON.stringify(r.error.validation) : undefined } };
}
const divisionSchema = z.enum(DIVISIONS);
const stateSchema = z.enum(SHIPMENT_STATES);

async function resolveActor(context: {
  user?: { id: string } | null;
  entities: { UserRole: { findMany: (args: any) => Promise<unknown> } };
}): Promise<Actor> {
  if (!context.user) throw new HttpError(401, "Authentication required.");
  const rows = (await context.entities.UserRole.findMany({
    where: { userId: context.user.id, revokedAt: null },
    include: { division: true },
  })) as { userId: string; role: string; division: { code: string } | null }[];
  const resolved = resolveActorFromGrants(
    context.user.id,
    rows.map((r) => ({ userId: r.userId, role: r.role, divisionCode: r.division?.code ?? null })),
  );
  if (!resolved.ok) throw new HttpError(403, "No VIVANTIA NOVA role grant.");
  return resolved.actor;
}

function toRecord(row: Record<string, unknown>): ShipmentRecord {
  return {
    reference: String(row.reference),
    division: (row.division as { code: Division }).code,
    state: row.state as ShipmentState,
    originCity: String(row.originCity ?? ""),
    destinationCity: String(row.destinationCity ?? ""),
    weightKg: Number(row.weightKg ?? 0),
    readyDate: String(row.readyDate ?? ""),
    contactEmail: (row.contactEmail as string | null) ?? undefined,
    medicalRestricted: row.isMedicalRestricted === true,
    assignedDriverId: (row.assignedDriverId as string | null) ?? undefined,
    createdAt: new Date(row.createdAt as string).toISOString(),
    updatedAt: new Date(row.updatedAt as string).toISOString(),
  };
}

/** Preload one shipment, run the pure handler, persist + audit atomically. */
async function runHandler(
  reference: string,
  run: (store: OperationsStore) => OperationResult,
): Promise<OperationResult> {
  const row = await prisma.shipment.findFirst({
    where: { reference },
    include: { division: true },
  });
  let pending: ShipmentRecord | undefined;
  const audit: Parameters<OperationsStore["appendAudit"]>[0][] = [];
  const store: OperationsStore = {
    get: (ref) => (row && ref === reference ? toRecord(row) : undefined),
    put: (record) => void (pending = record),
    appendAudit: (event) => void audit.push(event),
    auditLog: () => [...audit],
  };
  const result = run(store);
  if (!result.ok) return result;
  await prisma.$transaction(async (tx) => {
    if (pending) {
      const division = await tx.division.findFirstOrThrow({
        where: { code: pending.division },
      });
      await tx.shipment.upsert({
        where: {
          organizationId_reference: {
            organizationId: division.organizationId,
            reference: pending.reference,
          },
        },
        create: {
          organizationId: division.organizationId,
          divisionId: division.id,
          reference: pending.reference,
          state: pending.state,
          isMedicalRestricted: pending.medicalRestricted,
          createdById: audit[0]?.actorId ?? "REQUIRED",
        },
        update: { state: pending.state },
      });
    }
    for (const event of audit) {
      await tx.auditEvent.create({
        data: {
          organizationId: "REQUIRED", // resolve from actor's organization
          type: event.type,
          actorId: event.actorId,
          entityType: event.entityType,
          entityId: event.entityId,
          summary: event.summary, // never medical details (audit.ts)
          occurredAt: new Date(event.occurredAt),
        },
      });
    }
  });
  return result;
}

const createSchema = z.object({
  reference: z.string().nonempty(),
  division: divisionSchema,
  originCity: z.string().nonempty(),
  destinationCity: z.string().nonempty(),
  weightKg: z.number().positive(),
  readyDate: z.string().nonempty(),
  contactEmail: z.string().email().optional(),
  medicalRestricted: z.boolean().optional(),
});

export const createShipmentAction: CreateShipmentAction<
  z.infer<typeof createSchema>,
  ResultPayload
> = async (rawArgs, context) => {
  const args = ensureArgsSchemaOrThrowHttpError(createSchema, rawArgs);
  const actor = await resolveActor(context);
  return resultPayload(await runHandler(args.reference, (store) =>
    createShipment(store, actor, args),
  ));
};

const transitionSchema = z.object({
  reference: z.string().nonempty(),
  to: stateSchema,
  reason: z.string().optional(),
});

export const transitionShipmentAction: TransitionShipmentAction<
  z.infer<typeof transitionSchema>,
  ResultPayload
> = async (rawArgs, context) => {
  const args = ensureArgsSchemaOrThrowHttpError(transitionSchema, rawArgs);
  const actor = await resolveActor(context);
  const result = await runHandler(args.reference, (store) =>
    transitionShipment(store, actor, args.reference, args.to, {
      reason: args.reason,
    }),
  );
  // Never confirm restricted existence to non-coordinators.
  if (!result.ok && result.error.code === "FORBIDDEN" &&
      actor.role !== "MEDICAL_COORDINATOR") {
    throw new HttpError(404, "Shipment not found.");
  }
  return resultPayload(result);
};

const assignSchema = z.object({
  reference: z.string().nonempty(),
  driverId: z.string().nonempty(),
  resourceDivision: divisionSchema,
});

export const assignShipmentAction: AssignShipmentAction<
  z.infer<typeof assignSchema>,
  ResultPayload
> = async (rawArgs, context) => {
  const args = ensureArgsSchemaOrThrowHttpError(assignSchema, rawArgs);
  const actor = await resolveActor(context);
  if (!FLEET_POLICY) {
    throw new HttpError(501, "Fleet policy undecided — REQUIRED from mu.");
  }
  return resultPayload(await runHandler(args.reference, (store) =>
    assignShipment(store, actor, args.reference, args, {
      fleetPolicy: FLEET_POLICY,
    }),
  ));
};

async function visibleShipments(actor: Actor): Promise<ShipmentRecord[]> {
  const rows = await prisma.shipment.findMany({ include: { division: true } });
  return rows.map(toRecord).filter((r: ShipmentRecord) =>
    can(actor.role, "shipment:read", {
      actorDivision: actor.division,
      recordDivision: r.division,
      medicalRestricted: r.medicalRestricted,
    }),
  );
}

const searchSchema = z.object({
  text: z.string().optional(),
  state: stateSchema.optional(),
  division: divisionSchema.optional(),
});

export const getShipmentsQuery: GetShipmentsQuery<
  z.infer<typeof searchSchema>,
  ShipmentPayload[]
> = async (rawArgs, context) => {
  const args = ensureArgsSchemaOrThrowHttpError(searchSchema, rawArgs);
  const actor = await resolveActor(context);
  const rows = (await visibleShipments(actor)).map((r) => ({
    ...r, createdAt: new Date(r.createdAt),
  }));
  return searchShipments(rows, {
    text: args.text,
    states: args.state ? [args.state] : undefined,
    divisions: args.division ? [args.division] : undefined,
  }, actor.role, actor.division).map((r) => ({
    ...r, createdAt: r.createdAt.toISOString(),
  }));
};

export const getShipmentQuery: GetShipmentQuery<
  { reference: string },
  ShipmentPayload
> = async (rawArgs, context) => {
  const { reference } = ensureArgsSchemaOrThrowHttpError(
    z.object({ reference: z.string().nonempty() }), rawArgs);
  const actor = await resolveActor(context);
  const found = (await visibleShipments(actor)).find(
    (r) => r.reference === reference);
  if (!found) throw new HttpError(404, "Shipment not found.");
  return toPayload(found);
};

export const getKpisQuery: GetKpisQuery<
  Record<string, never>,
  { total: number; byState: { [key: string]: number }; byDivision: { [key: string]: number }; exceptionRate: number; completionRate: number; medicalExcluded: boolean }
> = async (_rawArgs, context) => {
  const actor = await resolveActor(context);
  return { ...summarizeKpis(await visibleShipments(actor), actor.role, actor.division) };
};

export const getDocumentUrlQuery: GetDocumentUrlQuery<
  { kind: DocumentKind; division: Division; medicalRestricted: boolean },
  { ttlSeconds: number }
> = async (rawArgs, context) => {
  const actor = await resolveActor(context);
  const doc = makeDocumentRecord(
    { kind: rawArgs.kind, fileName: "REQUIRED", mimeType: "application/pdf",
      sizeBytes: 1 },
    rawArgs.division,
  );
  if (!canReadDocument(actor.role, actor.division, doc)) {
    throw new HttpError(404, "Not found.");
  }
  // Mint the signed URL server-side here once storage (Stage 2) exists.
  return { ttlSeconds: signedUrlTtlSeconds(classifyDocument(doc.kind)) };
};

const COARSE: Partial<Record<ShipmentState, { en: string; ar: string }>> = {
  DRAFT: { en: "Received", ar: "تم الاستلام" },
  READY: { en: "Preparing", ar: "قيد التحضير" },
  ASSIGNED: { en: "Preparing", ar: "قيد التحضير" },
  DISPATCHED: { en: "On its way", ar: "في الطريق" },
  PICKED_UP: { en: "On its way", ar: "في الطريق" },
  IN_TRANSIT: { en: "On its way", ar: "في الطريق" },
  DELIVERED: { en: "Delivered", ar: "تم التسليم" },
};

export const publicTrackingQuery: PublicTrackingQuery<
  { reference: string },
  { status: { en: string; ar: string } | null }
> = async (rawArgs) => {
  // Rate-limit adapter ready + tested (rateLimitStore.ts, V19) but NOT
  // wired: handler context exposes no client IP, and keying by reference
  // would store the protected identifier. Wire once a privacy-minimised
  // key source exists (Stage 2); owed before any public launch.
  const { reference } = ensureArgsSchemaOrThrowHttpError(
    z.object({ reference: z.string().nonempty() }), rawArgs);
  const row = await prisma.shipment.findFirst({ where: { reference } });
  // Unknown, restricted and exception states: identical generic response.
  if (!row || row.isMedicalRestricted || !COARSE[row.state as ShipmentState]) {
    return { status: null };
  }
  return { status: COARSE[row.state as ShipmentState]! };
};
