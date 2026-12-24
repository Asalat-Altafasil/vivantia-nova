// VIVANTIA NOVA ONE — Prisma demo seed (V17, LOCAL-DEMO ONLY, UNCOMPILED).
// Writes the fictional seedDemo records through Prisma. Guarded: refuses
// unless VN_DEMO_SEED_ENV is exactly "local-demo" AND the caller passes
// environment: "local-demo" explicitly — no default, never production.
// Not wired into package.json / wasp db seed; run manually only after the
// schema migration is applied and the wasp build verifies. Medical demo
// row is Restricted flag-only; no medical details exist in the seed.
// Entity/field names assume the staged schema.prisma additions applied
// unchanged; originCity/weightKg etc. are not in the Prisma Shipment model
// yet, so only modelled fields are written (documented mismatch).
import { demoSeedAudit, demoSeedShipments } from "./seedDemo";

// Structural subset of PrismaClient used here, so this file typechecks
// without @prisma/client installed; replace with the real client type at
// wiring time.
export interface DemoSeedPrisma {
  organization: {
    upsert(args: unknown): Promise<{ id: string }>;
  };
  division: {
    upsert(args: unknown): Promise<{ id: string }>;
  };
  shipment: {
    upsert(args: unknown): Promise<{ id: string; reference: string }>;
  };
  auditEvent: {
    create(args: unknown): Promise<unknown>;
  };
}

export function assertLocalDemoSeedAllowed(
  env: Record<string, string | undefined>,
  options: { environment: "local-demo" },
): void {
  if (options.environment !== "local-demo") {
    throw new Error(
      "Demo seed is local-only: pass environment: 'local-demo' explicitly.",
    );
  }
  if (env.VN_DEMO_SEED_ENV !== "local-demo") {
    throw new Error(
      'Demo seed refused: VN_DEMO_SEED_ENV must be exactly "local-demo" ' +
        "(never set it in production).",
    );
  }
  if (env.NODE_ENV === "production") {
    throw new Error("Demo seed refused: NODE_ENV=production.");
  }
}

export async function seedDemoPrisma(
  prisma: DemoSeedPrisma,
  options: { environment: "local-demo" },
  env: Record<string, string | undefined> = process.env,
): Promise<{ shipments: number; auditEvents: number }> {
  assertLocalDemoSeedAllowed(env, options);

  const organization = await prisma.organization.upsert({
    where: { id: "demo-organization" },
    update: {},
    // legalName stays null: real company facts are REQUIRED from mu.
    create: { id: "demo-organization", legalName: null },
  });

  const divisionIds = new Map<string, string>();
  for (const code of ["LOGISTICS", "MEDICAL", "CONSTRUCTION", "CONTRACTS"]) {
    const division = await prisma.division.upsert({
      where: {
        organizationId_code: { organizationId: organization.id, code },
      },
      update: {},
      // isOperating=false: divisions proposed until mu confirms scope.
      create: { organizationId: organization.id, code, isOperating: false },
    });
    divisionIds.set(code, division.id);
  }

  const shipmentIds = new Map<string, string>();
  for (const record of demoSeedShipments) {
    const shipment = await prisma.shipment.upsert({
      where: {
        organizationId_reference: {
          organizationId: organization.id,
          reference: record.reference,
        },
      },
      update: {},
      create: {
        organizationId: organization.id,
        divisionId: divisionIds.get(record.division),
        reference: record.reference,
        state: record.state,
        isMedicalRestricted: record.medicalRestricted,
        createdById: "demo-coordinator",
      },
    });
    shipmentIds.set(record.reference, shipment.id);
  }

  for (const event of demoSeedAudit) {
    await prisma.auditEvent.create({
      data: {
        organizationId: organization.id,
        type: event.type,
        actorId: event.actorId,
        entityType: event.entityType,
        entityId: event.entityId,
        shipmentId: shipmentIds.get(event.entityId) ?? null,
        summary: event.summary,
        occurredAt: new Date(event.occurredAt),
      },
    });
  }

  return {
    shipments: demoSeedShipments.length,
    auditEvents: demoSeedAudit.length,
  };
}
