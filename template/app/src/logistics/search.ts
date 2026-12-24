// VIVANTIA NOVA ONE — shipment search/filter (Stage 7/8, PROPOSED design).
// Pure TypeScript: no framework, DB or network imports. Visibility is
// decided by the existing RBAC check (rbac.ts can()): a medical-restricted
// row is returned only to the Medical Coordinator, never to any other
// role — including Owner/Admin — and cross-division rows are denied when
// an actor division is given. This must ALSO run server-side in the real
// app; filtering in the UI is not security. ONE is planned/prototype.
import { can, type Division, type Role } from "./rbac";
import type { ShipmentState } from "./shipment";

export interface SearchableShipment {
  reference: string;
  division: Division;
  state: ShipmentState;
  /** Creation time; the date-range filter applies to this field. */
  createdAt: Date;
  medicalRestricted?: boolean;
}

export interface ShipmentSearchQuery {
  /** Case-insensitive substring match on the reference. Blank = no filter. */
  text?: string;
  /** Allowed states. Empty/omitted = no state restriction. */
  states?: readonly ShipmentState[];
  /** Allowed divisions. Empty/omitted = no division restriction. */
  divisions?: readonly Division[];
  /** Inclusive lower bound on createdAt. */
  from?: Date;
  /** Inclusive upper bound on createdAt. */
  to?: Date;
}

function assertValidDate(value: Date | undefined, name: string): void {
  if (value !== undefined && Number.isNaN(value.getTime())) {
    throw new RangeError(`${name} must be a valid date`);
  }
}

/**
 * Filter shipments for a caller. Medical-restricted rows are excluded
 * unless can() allows the role (Medical Coordinator only). Results are
 * sorted deterministically: newest createdAt first, reference ascending
 * as the tiebreak. The input array is not mutated.
 */
export function searchShipments<T extends SearchableShipment>(
  rows: readonly T[],
  query: ShipmentSearchQuery,
  role: Role,
  actorDivision: Division | null = null,
): T[] {
  assertValidDate(query.from, "from");
  assertValidDate(query.to, "to");
  if (query.from && query.to && query.from.getTime() > query.to.getTime()) {
    throw new RangeError("from must not be after to");
  }
  const needle = (query.text ?? "").trim().toLowerCase();
  const states = query.states && query.states.length > 0 ? new Set(query.states) : null;
  const divisions =
    query.divisions && query.divisions.length > 0 ? new Set(query.divisions) : null;
  const fromMs = query.from?.getTime();
  const toMs = query.to?.getTime();

  return rows
    .filter((row) =>
      can(role, "shipment:read", {
        actorDivision,
        recordDivision: row.division,
        medicalRestricted: row.medicalRestricted === true,
      }),
    )
    .filter((row) => needle === "" || row.reference.toLowerCase().includes(needle))
    .filter((row) => states === null || states.has(row.state))
    .filter((row) => divisions === null || divisions.has(row.division))
    .filter((row) => fromMs === undefined || row.createdAt.getTime() >= fromMs)
    .filter((row) => toMs === undefined || row.createdAt.getTime() <= toMs)
    .sort((a, b) => {
      const byDate = b.createdAt.getTime() - a.createdAt.getTime();
      if (byDate !== 0) return byDate;
      return a.reference < b.reference ? -1 : a.reference > b.reference ? 1 : 0;
    });
}
