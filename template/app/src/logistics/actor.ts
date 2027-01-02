// VIVANTIA NOVA ONE — auth actor resolution (Stage 6, PROPOSED).
// Pure: UserRole grant rows (from DB, never client input) -> Actor.
// Fails closed: no grant, revoked grant, unknown role/division, user
// mismatch, or ambiguous multiple active grants all resolve to null.
// Medical Coordinator is a distinct role; nothing here grants medical
// access to any other role.
import type { Actor } from "./operations";
import { DIVISIONS, ROLES, type Division, type Role } from "./rbac";

export interface UserRoleGrant {
  userId: string;
  role: string;
  /** Division code, or null/undefined for organisation-wide grant. */
  divisionCode?: string | null;
  revokedAt?: string | Date | null;
}

export type ActorResolution =
  | { ok: true; actor: Actor }
  | { ok: false; reason: "UNAUTHENTICATED" | "NO_GRANT" | "AMBIGUOUS_GRANTS" | "INVALID_GRANT" };

export function resolveActorFromGrants(
  userId: string | null | undefined,
  grants: readonly UserRoleGrant[],
): ActorResolution {
  if (!userId) return { ok: false, reason: "UNAUTHENTICATED" };
  const active = grants.filter((g) => g.userId === userId && !g.revokedAt);
  if (active.length === 0) return { ok: false, reason: "NO_GRANT" };
  if (active.length > 1) return { ok: false, reason: "AMBIGUOUS_GRANTS" };
  const g = active[0];
  if (!(ROLES as readonly string[]).includes(g.role)) {
    return { ok: false, reason: "INVALID_GRANT" };
  }
  let division: Division | null = null;
  if (g.divisionCode != null) {
    if (!(DIVISIONS as readonly string[]).includes(g.divisionCode)) {
      return { ok: false, reason: "INVALID_GRANT" };
    }
    division = g.divisionCode as Division;
  }
  // Medical Coordinator must be division-scoped to MEDICAL or org-wide;
  // a medical role bound to another division is a data error: fail closed.
  if (g.role === "MEDICAL_COORDINATOR" && division !== null && division !== "MEDICAL") {
    return { ok: false, reason: "INVALID_GRANT" };
  }
  return { ok: true, actor: { id: userId, role: g.role as Role, division } };
}
