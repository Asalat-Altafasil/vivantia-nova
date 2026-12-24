// VIVANTIA NOVA ONE — KPI aggregation (Stage 7/8, PROPOSED design).
// Pure TypeScript. Medical-restricted shipments are EXCLUDED from every
// aggregate unless the caller is the Medical Coordinator — counts must
// not leak restricted volume to other roles, including Owner/Admin.
// Cross-division rows are excluded when an actor division is given.
// This must ALSO run server-side; client-side aggregation is not security.
import { can, DIVISIONS, type Division, type Role } from "./rbac";
import { SHIPMENT_STATES, type ShipmentState } from "./shipment";

export interface KpiShipment {
  division: Division;
  state: ShipmentState;
  medicalRestricted?: boolean;
}

export interface KpiSummary {
  /** Shipments visible to this caller (after medical/division filtering). */
  total: number;
  byState: Record<ShipmentState, number>;
  byDivision: Record<Division, number>;
  /** EXCEPTION / total, 0 when total is 0. */
  exceptionRate: number;
  /** DELIVERED / (DELIVERED + CANCELLED), 0 when neither exists. */
  completionRate: number;
  /** True when restricted rows were excluded from this summary. */
  medicalExcluded: boolean;
}

export function summarizeKpis(
  rows: readonly KpiShipment[],
  role: Role,
  actorDivision: Division | null,
): KpiSummary {
  const byState = Object.fromEntries(
    SHIPMENT_STATES.map((s) => [s, 0]),
  ) as Record<ShipmentState, number>;
  const byDivision = Object.fromEntries(
    DIVISIONS.map((d) => [d, 0]),
  ) as Record<Division, number>;

  let total = 0;
  let medicalExcluded = false;
  for (const row of rows) {
    const visible = can(role, "shipment:read", {
      actorDivision,
      recordDivision: row.division,
      medicalRestricted: row.medicalRestricted === true,
    });
    if (!visible) {
      if (row.medicalRestricted && role !== "MEDICAL_COORDINATOR") {
        medicalExcluded = true;
      }
      continue;
    }
    total += 1;
    byState[row.state] += 1;
    byDivision[row.division] += 1;
  }

  const closed = byState.DELIVERED + byState.CANCELLED;
  return {
    total,
    byState,
    byDivision,
    exceptionRate: total === 0 ? 0 : byState.EXCEPTION / total,
    completionRate: closed === 0 ? 0 : byState.DELIVERED / closed,
    medicalExcluded,
  };
}
