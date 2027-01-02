import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveActorFromGrants } from "./actor";

test("valid grant resolves actor with division", () => {
  const r = resolveActorFromGrants("u1", [{ userId: "u1", role: "DISPATCHER", divisionCode: "LOGISTICS" }]);
  assert.deepEqual(r, { ok: true, actor: { id: "u1", role: "DISPATCHER", division: "LOGISTICS" } });
});
test("org-wide grant division null", () => {
  const r = resolveActorFromGrants("u1", [{ userId: "u1", role: "OWNER_ADMIN", divisionCode: null }]);
  assert.equal(r.ok && r.actor.division, null);
});
test("fails closed: unauthenticated, no grant, revoked, other user", () => {
  assert.equal(resolveActorFromGrants(null, []).ok, false);
  assert.equal(resolveActorFromGrants("u1", []).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u1", role: "DRIVER", revokedAt: "2026-01-01" }]).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u2", role: "DRIVER" }]).ok, false);
});
test("fails closed: ambiguous, unknown role/division, medical mis-scoped", () => {
  assert.equal(resolveActorFromGrants("u1", [
    { userId: "u1", role: "DRIVER" }, { userId: "u1", role: "COORDINATOR" }]).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u1", role: "SUPERUSER" }]).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u1", role: "DRIVER", divisionCode: "SPACE" }]).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u1", role: "MEDICAL_COORDINATOR", divisionCode: "LOGISTICS" }]).ok, false);
  assert.equal(resolveActorFromGrants("u1", [{ userId: "u1", role: "MEDICAL_COORDINATOR", divisionCode: "MEDICAL" }]).ok, true);
});
