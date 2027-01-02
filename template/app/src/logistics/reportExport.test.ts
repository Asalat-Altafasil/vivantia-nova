// V32 guarded report-export tests. node:test, fictional DEMO data.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  guardedReportExport,
  MAX_REPORT_EXPORT_ROWS,
  type ReportExportDeps,
} from "./reportExport";
import type { AuditEvent } from "./audit";

const row = (over: Record<string, unknown> = {}) => ({
  reference: "DEMO-1",
  division: "LOGISTICS",
  state: "IN_TRANSIT",
  driver: "DEMO-DRIVER-A",
  updatedAt: new Date("2026-12-24T00:00:00Z"),
  note: "demo note",
  ...over,
});

function harness(
  opts: {
    rows?: unknown[];
    loadThrows?: boolean;
    auditThrows?: boolean;
  } = {},
) {
  const audits: AuditEvent[] = [];
  const order: string[] = [];
  let loads = 0;
  const deps: ReportExportDeps = {
    loadRows: async () => {
      loads += 1;
      order.push("load");
      if (opts.loadThrows) throw new Error("db down DEMO-SECRET");
      return opts.rows ?? [row()];
    },
    recordAudit: async (e) => {
      order.push("audit");
      if (opts.auditThrows) throw new Error("audit down " + e.entityId);
      audits.push(e);
    },
    now: () => new Date("2027-01-01T00:00:00.000Z"),
  };
  return { deps, audits, order, loads: () => loads };
}

const ADMIN = {
  actorId: "user-1",
  role: "OWNER_ADMIN" as const,
  division: null,
};
const COORDINATOR = {
  actorId: "user-2",
  role: "COORDINATOR" as const,
  division: "LOGISTICS" as const,
};
const MEDICAL_COORDINATOR = {
  actorId: "user-9",
  role: "MEDICAL_COORDINATOR" as const,
  division: "MEDICAL" as const,
};

test("exported: audit recorded before return, metadata only", async () => {
  const h = harness();
  const out = await guardedReportExport(h.deps, {
    actor: COORDINATOR,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.equal(out.rowCount, 1);
    assert.ok(out.csv.startsWith("\uFEFFReference,Division,State"));
    assert.ok(out.csv.includes("DEMO-1"));
    assert.ok(out.csv.includes("2026-12-24T00:00:00.000Z"));
  }
  assert.deepEqual(h.order, ["load", "audit"]);
  assert.equal(h.audits.length, 1);
  assert.equal(h.audits[0].type, "EXPORT_GENERATED");
  assert.match(h.audits[0].summary, /lang=en, rows=1, scope=LOGISTICS/);
  // Audit metadata never carries row contents.
  assert.doesNotMatch(
    JSON.stringify(h.audits[0]),
    /DEMO-1|DEMO-DRIVER-A|demo note/,
  );
});

test("arabic export: Arabic headers, audit lang=ar", async () => {
  const h = harness();
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "ar" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.ok(out.csv.includes("المرجع"));
    assert.ok(out.csv.includes("قيد النقل"));
  }
  assert.match(h.audits[0].summary, /lang=ar, rows=1, scope=organisation-wide/);
});

test("medical-restricted rows excluded for coordinator and admin, silently", async () => {
  for (const actor of [COORDINATOR, ADMIN]) {
    const h = harness({
      rows: [
        row(),
        row({ reference: "DEMO-MED-1", medicalRestricted: true }),
        row({ reference: "DEMO-MED-2", medicalRestricted: "yes" }),
      ],
    });
    const out = await guardedReportExport(h.deps, {
      actor,
      payload: { lang: "en" },
    });
    assert.equal(out.kind, "exported");
    if (out.kind === "exported") {
      assert.equal(out.rowCount, 1);
      assert.doesNotMatch(out.csv, /DEMO-MED/);
    }
    assert.match(h.audits[0].summary, /rows=1/);
  }
});

test("medical coordinator: no export permission, generic denial, no load", async () => {
  const h = harness({
    rows: [row({ reference: "DEMO-MED-1", medicalRestricted: true })],
  });
  const out = await guardedReportExport(h.deps, {
    actor: MEDICAL_COORDINATOR,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "denied");
  if (out.kind === "denied") assert.match(out.message.ar, /[\u0600-\u06FF]/);
  assert.doesNotMatch(JSON.stringify(out), /DEMO-MED/);
  assert.equal(h.loads(), 0);
  assert.equal(h.audits.length, 0);
});

test("MEDICAL division rows excluded even without the restricted flag", async () => {
  const h = harness({
    rows: [
      row(),
      row({ reference: "DEMO-MEDDIV", division: "MEDICAL" }),
    ],
  });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.equal(out.rowCount, 1);
    assert.doesNotMatch(out.csv, /DEMO-MEDDIV|Medical \(coordination\)/);
  }
});

test("cross-division rows excluded per shipment:read scope", async () => {
  const h = harness({
    rows: [
      row(),
      row({ reference: "DEMO-CON-1", division: "CONSTRUCTION" }),
      row({ reference: "DEMO-CTR-1", division: "CONTRACTS" }),
    ],
  });
  const out = await guardedReportExport(h.deps, {
    actor: COORDINATOR,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.equal(out.rowCount, 1);
    assert.doesNotMatch(out.csv, /DEMO-CON-1|DEMO-CTR-1/);
  }
});

test("client privilege fields rejected bilingually, never honoured or echoed", async () => {
  const h = harness();
  const out = await guardedReportExport(h.deps, {
    actor: COORDINATOR,
    payload: {
      lang: "en",
      role: "OWNER_ADMIN",
      division: "MEDICAL",
      includeMedicalRestricted: true,
      actorId: "user-999",
      smuggledField: "DEMO-SECRET",
    },
  });
  assert.equal(out.kind, "invalid");
  if (out.kind === "invalid") {
    assert.equal(out.errors.length, 5);
    for (const e of out.errors) {
      assert.match(e.message.ar, /[\u0600-\u06FF]/);
      assert.ok(e.message.en.length > 0);
    }
  }
  assert.doesNotMatch(JSON.stringify(out), /DEMO-SECRET|user-999|OWNER_ADMIN/);
  assert.equal(h.loads(), 0);
  assert.equal(h.audits.length, 0);
});

test("invalid or missing lang rejected bilingually, never guessed", async () => {
  for (const payload of [{}, { lang: "fr" }, { lang: "EN" }, { lang: 42 }, null]) {
    const h = harness();
    const out = await guardedReportExport(h.deps, {
      actor: ADMIN,
      payload,
    });
    assert.equal(out.kind, "invalid");
    if (out.kind === "invalid") {
      for (const e of out.errors) assert.match(e.message.ar, /[\u0600-\u06FF]/);
    }
    assert.equal(h.loads(), 0);
  }
});

test("audit failure fails closed: no CSV returned", async () => {
  const h = harness({ auditThrows: true });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "unavailable");
  if (out.kind === "unavailable") assert.match(out.message.ar, /[\u0600-\u06FF]/);
  assert.doesNotMatch(JSON.stringify(out), /DEMO-1|csv/);
});

test("row cap enforced after filtering, bilingual, no exact count", async () => {
  const many = Array.from({ length: MAX_REPORT_EXPORT_ROWS + 1 }, (_, i) =>
    row({ reference: `DEMO-${i}` }),
  );
  const h = harness({ rows: many });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "ar" },
  });
  assert.equal(out.kind, "too_large");
  if (out.kind === "too_large") {
    assert.match(out.message.ar, /[\u0600-\u06FF]/);
    assert.ok(out.message.en.includes(String(MAX_REPORT_EXPORT_ROWS)));
    assert.ok(!out.message.en.includes(String(MAX_REPORT_EXPORT_ROWS + 1)));
  }
  assert.equal(h.audits.length, 0);

  // Restricted rows do not count toward the cap (no volume leak):
  // cap-many visible + restricted extras still exports.
  const h2 = harness({
    rows: [
      ...many.slice(0, MAX_REPORT_EXPORT_ROWS),
      row({ reference: "DEMO-MED-1", medicalRestricted: true }),
    ],
  });
  const out2 = await guardedReportExport(h2.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out2.kind, "exported");
  if (out2.kind === "exported") {
    assert.equal(out2.rowCount, MAX_REPORT_EXPORT_ROWS);
    assert.doesNotMatch(out2.csv, /DEMO-MED-1/);
  }
});

test("malformed stored rows skipped silently, values never echoed", async () => {
  const h = harness({
    rows: [
      row(),
      null,
      "DEMO-SECRET",
      row({ reference: "" }),
      row({ reference: "DEMO-BAD-STATE", state: "FLYING" }),
      row({ reference: "DEMO-BAD-DIV", division: "SPACE" }),
      row({ reference: "DEMO-BAD-DATE", updatedAt: "not-a-date" }),
      row({ reference: "DEMO-BAD-DRIVER", driver: 42 }),
      row({ reference: "DEMO-BAD-NOTE", note: { text: "DEMO-SECRET" } }),
    ],
  });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.equal(out.rowCount, 1);
    assert.doesNotMatch(out.csv, /DEMO-BAD|DEMO-SECRET/);
  }
});

test("formula-injection cells still escaped in exported CSV", async () => {
  const h = harness({
    rows: [
      row({
        reference: "=DEMO-CMD",
        driver: "+DEMO-DRIVER",
        note: "@SUM(DEMO)",
      }),
    ],
  });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.ok(out.csv.includes("'=DEMO-CMD"));
    assert.ok(out.csv.includes("'+DEMO-DRIVER"));
    assert.ok(out.csv.includes("'@SUM(DEMO)"));
  }
});

test("load failure and malformed actor are generic, no leak", async () => {
  const h = harness({ loadThrows: true });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "unavailable");
  assert.doesNotMatch(JSON.stringify(out), /DEMO-SECRET|db down/);
  assert.equal(h.audits.length, 0);

  const h2 = harness();
  const out2 = await guardedReportExport(h2.deps, {
    actor: { actorId: "", role: "SUPERUSER", division: null } as never,
    payload: { lang: "en" },
  });
  assert.equal(out2.kind, "unavailable");
  assert.equal(h2.loads(), 0);
});

test("empty visible set exports header only, audit rows=0", async () => {
  const h = harness({
    rows: [row({ reference: "DEMO-MED-1", medicalRestricted: true })],
  });
  const out = await guardedReportExport(h.deps, {
    actor: ADMIN,
    payload: { lang: "en" },
  });
  assert.equal(out.kind, "exported");
  if (out.kind === "exported") {
    assert.equal(out.rowCount, 0);
    assert.equal(out.csv.trim().split("\r\n").length, 1);
  }
  assert.match(h.audits[0].summary, /rows=0/);
});
