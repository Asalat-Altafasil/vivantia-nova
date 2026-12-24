// VIVANTIA NOVA ONE — fictional demo seed (V16, LOCAL ONLY).
// Every record is invented for prototype/testing: DEMO- references, demo
// cities are generic, no real customer/driver/vehicle/contact exists.
// NEVER run against production, never present as company data. Divisions
// are proposed until verified; medical demo row is Restricted and carries
// no medical details (flag only). Pure data + in-memory store loader so it
// unit-tests without Prisma; a Prisma seed script is owed at wiring time,
// gated on an explicit local-environment check.
import type { AuditEvent } from "./audit";
import {
  createInMemoryStore,
  type OperationsStore,
  type ShipmentRecord,
} from "./operations";

export const DEMO_SEED_NOTICE = {
  en: "FICTIONAL DEMO DATA — local prototype only, not company data.",
  ar: "بيانات تجريبية خيالية — للنموذج المحلي فقط، ليست بيانات شركة.",
} as const;

const T = "2027-01-05T08:00:00.000Z";

export const demoSeedShipments: readonly ShipmentRecord[] = [
  {
    reference: "DEMO-001", division: "LOGISTICS", state: "DRAFT",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 120, readyDate: "2027-01-06", medicalRestricted: false,
    createdAt: T, updatedAt: T,
  },
  {
    reference: "DEMO-002", division: "LOGISTICS", state: "READY",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 450, readyDate: "2027-01-06", medicalRestricted: false,
    createdAt: T, updatedAt: T,
  },
  {
    reference: "DEMO-003", division: "LOGISTICS", state: "IN_TRANSIT",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 900, readyDate: "2027-01-05", medicalRestricted: false,
    assignedDriverId: "demo-driver-1", assignedVehicleDivision: "LOGISTICS",
    createdAt: T, updatedAt: T,
  },
  {
    reference: "DEMO-004", division: "LOGISTICS", state: "EXCEPTION",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 60, readyDate: "2027-01-05", medicalRestricted: false,
    assignedDriverId: "demo-driver-2", assignedVehicleDivision: "LOGISTICS",
    createdAt: T, updatedAt: T,
  },
  {
    reference: "DEMO-005", division: "CONSTRUCTION", state: "ASSIGNED",
    originCity: "Demo Origin", destinationCity: "Demo Site",
    weightKg: 2000, readyDate: "2027-01-07", medicalRestricted: false,
    assignedDriverId: "demo-driver-3",
    assignedVehicleDivision: "CONSTRUCTION",
    createdAt: T, updatedAt: T,
  },
  {
    // Restricted flag only — no medical details anywhere in the seed.
    reference: "DEMO-006", division: "MEDICAL", state: "READY",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 10, readyDate: "2027-01-06", medicalRestricted: true,
    createdAt: T, updatedAt: T,
  },
  {
    reference: "DEMO-007", division: "CONTRACTS", state: "DELIVERED",
    originCity: "Demo Origin", destinationCity: "Demo Destination",
    weightKg: 5, readyDate: "2027-01-04", medicalRestricted: false,
    createdAt: T, updatedAt: T,
  },
];

export const demoSeedAudit: readonly AuditEvent[] = [
  {
    type: "SHIPMENT_CREATED", actorId: "demo-coordinator",
    entityType: "Shipment", entityId: "DEMO-002",
    summary: "Demo shipment created (fictional).", occurredAt: T,
  },
  {
    type: "APPROVAL_GRANTED", actorId: "demo-coordinator",
    entityType: "Shipment", entityId: "DEMO-002",
    summary: "Demo approval event DRAFT -> READY (fictional).", occurredAt: T,
  },
  {
    type: "EXCEPTION_RAISED", actorId: "demo-driver-2",
    entityType: "Shipment", entityId: "DEMO-004",
    summary: "Demo exception raised (fictional).", occurredAt: T,
  },
];

/**
 * Load the fictional seed into an in-memory store (tests/prototype).
 * Refuses unless the caller explicitly confirms a local/demo environment —
 * there is no default, mirroring the fleet-policy pattern.
 */
export function loadDemoSeed(options: {
  environment: "local-demo";
}): OperationsStore {
  if (options.environment !== "local-demo") {
    throw new Error(
      "Demo seed is local-only: pass environment: 'local-demo' explicitly.",
    );
  }
  const store = createInMemoryStore();
  for (const record of demoSeedShipments) store.put({ ...record });
  for (const event of demoSeedAudit) store.appendAudit({ ...event });
  return store;
}
