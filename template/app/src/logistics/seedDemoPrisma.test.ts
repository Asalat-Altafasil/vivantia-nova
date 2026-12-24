import assert from "node:assert/strict";
import test from "node:test";
import {
  assertLocalDemoSeedAllowed,
  seedDemoPrisma,
  type DemoSeedPrisma,
} from "./seedDemoPrisma";

function fakePrisma() {
  const calls: string[] = [];
  const prisma: DemoSeedPrisma = {
    organization: {
      upsert: async () => (calls.push("organization"), { id: "org-1" }),
    },
    division: {
      upsert: async () => (calls.push("division"), { id: "div-1" }),
    },
    shipment: {
      upsert: async () => (calls.push("shipment"), { id: "sh-1", reference: "DEMO" }),
    },
    auditEvent: {
      create: async () => (calls.push("audit"), {}),
    },
  };
  return { prisma, calls };
}

test("guard refuses without explicit local-demo env", () => {
  assert.throws(
    () => assertLocalDemoSeedAllowed({}, { environment: "local-demo" }),
    /VN_DEMO_SEED_ENV/,
  );
  assert.throws(
    () =>
      assertLocalDemoSeedAllowed(
        { VN_DEMO_SEED_ENV: "local-demo", NODE_ENV: "production" },
        { environment: "local-demo" },
      ),
    /production/,
  );
});

test("seed writes fictional records only when guard passes", async () => {
  const { prisma, calls } = fakePrisma();
  const result = await seedDemoPrisma(
    prisma,
    { environment: "local-demo" },
    { VN_DEMO_SEED_ENV: "local-demo" },
  );
  assert.equal(result.shipments, 7);
  assert.equal(result.auditEvents, 3);
  assert.equal(calls.filter((c) => c === "shipment").length, 7);
});
