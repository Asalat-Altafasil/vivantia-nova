// V31 guarded document-access tests. node:test, fictional DEMO data.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  guardedDocumentAccess,
  type DocumentAccessDeps,
  type StoredDocument,
} from "./documentAccess";
import type { AuditEvent } from "./audit";

function harness(
  opts: {
    doc?: StoredDocument | null;
    lookupThrows?: boolean;
    auditThrows?: boolean;
    mintThrows?: boolean;
    mintReturns?: string;
  } = {},
) {
  const audits: AuditEvent[] = [];
  const mints: { documentId: string; ttlSeconds: number }[] = [];
  const order: string[] = [];
  const deps: DocumentAccessDeps = {
    lookup: async () => {
      if (opts.lookupThrows) throw new Error("db down for doc-secret-1");
      return opts.doc === undefined
        ? { kind: "WAYBILL", division: "LOGISTICS", classification: "INTERNAL" }
        : opts.doc;
    },
    recordAudit: async (e) => {
      order.push("audit");
      if (opts.auditThrows) throw new Error("audit down " + e.entityId);
      audits.push(e);
    },
    mintSignedUrl: async (m) => {
      order.push("mint");
      if (opts.mintThrows) throw new Error("storage down " + m.documentId);
      mints.push(m);
      return opts.mintReturns ?? "https://example.invalid/signed/demo";
    },
    now: () => new Date("2027-01-01T00:00:00.000Z"),
  };
  return { deps, audits, mints, order };
}

const DISPATCHER = {
  actorId: "user-7",
  role: "DISPATCHER" as const,
  division: "LOGISTICS" as const,
};
const PAYLOAD = { documentId: "doc-1001" };

test("granted: audit recorded before mint, TTL clamped to 900", async () => {
  const h = harness();
  const out = await guardedDocumentAccess(h.deps, {
    actor: DISPATCHER,
    payload: { ...PAYLOAD, requestedTtlSeconds: 86400 },
  });
  assert.deepEqual(out, {
    kind: "granted",
    url: "https://example.invalid/signed/demo",
    ttlSeconds: 900,
    classification: "INTERNAL",
    documentKind: "WAYBILL",
  });
  assert.deepEqual(h.order, ["audit", "mint"]);
  assert.equal(h.audits[0].type, "DOCUMENT_ACCESSED");
  assert.doesNotMatch(h.audits[0].summary, /doc-1001|user-7/);
});

test("shorter requested TTL is honoured, never extended", async () => {
  const h = harness();
  const out = await guardedDocumentAccess(h.deps, {
    actor: DISPATCHER,
    payload: { ...PAYLOAD, requestedTtlSeconds: 60 },
  });
  assert.equal(out.kind, "granted");
  if (out.kind === "granted") assert.equal(out.ttlSeconds, 60);
});

test("medical document: coordinator-only, TTL 300, medical audit event", async () => {
  const doc = {
    kind: "MEDICAL_COORDINATION",
    division: "MEDICAL",
    classification: "RESTRICTED",
  };
  const h = harness({ doc });
  const out = await guardedDocumentAccess(h.deps, {
    actor: {
      actorId: "user-9",
      role: "MEDICAL_COORDINATOR",
      division: "MEDICAL",
    },
    payload: { ...PAYLOAD, requestedTtlSeconds: 86400 },
  });
  assert.equal(out.kind, "granted");
  if (out.kind === "granted") {
    assert.equal(out.ttlSeconds, 300);
    assert.equal(out.classification, "RESTRICTED");
  }
  assert.equal(h.audits[0].type, "MEDICAL_RECORD_ACCESSED");
});

test("denied, unknown, malformed and lookup failure are identical", async () => {
  const medical = {
    kind: "MEDICAL_COORDINATION",
    division: "MEDICAL",
    classification: "RESTRICTED",
  };
  const cases = [
    // Owner/Admin is still denied medical-Restricted documents.
    harness({ doc: medical }),
    harness({ doc: null }),
    harness({ doc: { kind: "NOPE", division: "LOGISTICS" } }),
    harness({ lookupThrows: true }),
    // Cross-division internal document.
    harness({
      doc: { kind: "CONTRACT", division: "CONTRACTS", classification: "INTERNAL" },
    }),
  ];
  const actors = [
    { actorId: "user-1", role: "OWNER_ADMIN" as const, division: null },
    DISPATCHER,
    DISPATCHER,
    DISPATCHER,
    DISPATCHER,
  ];
  const outcomes = [];
  for (let i = 0; i < cases.length; i++) {
    outcomes.push(
      await guardedDocumentAccess(cases[i].deps, {
        actor: actors[i],
        payload: PAYLOAD,
      }),
    );
    assert.equal(cases[i].mints.length, 0);
    assert.equal(cases[i].audits.length, 0);
  }
  for (const out of outcomes) assert.deepEqual(out, outcomes[0]);
  assert.equal(outcomes[0].kind, "not_found");
  assert.doesNotMatch(JSON.stringify(outcomes), /doc-1001|MEDICAL|CONTRACT/);
});

test("stored classification can raise but never lower access", async () => {
  // Kind says INTERNAL but storage says RESTRICTED: fail closed.
  const raised = harness({
    doc: { kind: "WAYBILL", division: "LOGISTICS", classification: "RESTRICTED" },
  });
  const denied = await guardedDocumentAccess(raised.deps, {
    actor: DISPATCHER,
    payload: PAYLOAD,
  });
  assert.equal(denied.kind, "not_found");
  // Kind says RESTRICTED but storage says INTERNAL: still Restricted.
  const lowered = harness({
    doc: { kind: "MEDICAL_COORDINATION", division: "MEDICAL", classification: "INTERNAL" },
  });
  const stillDenied = await guardedDocumentAccess(lowered.deps, {
    actor: { actorId: "user-1", role: "OWNER_ADMIN", division: null },
    payload: PAYLOAD,
  });
  assert.equal(stillDenied.kind, "not_found");
  // MEDICAL division is Restricted whatever the kind.
  const medDiv = harness({
    doc: { kind: "OTHER", division: "MEDICAL", classification: "INTERNAL" },
  });
  const medDenied = await guardedDocumentAccess(medDiv.deps, {
    actor: { actorId: "user-2", role: "COORDINATOR", division: null },
    payload: PAYLOAD,
  });
  assert.equal(medDenied.kind, "not_found");
});

test("client-supplied actor/classification fields are rejected bilingually", async () => {
  const h = harness();
  const out = await guardedDocumentAccess(h.deps, {
    actor: DISPATCHER,
    payload: { ...PAYLOAD, role: "MEDICAL_COORDINATOR", classification: "INTERNAL" },
  });
  assert.equal(out.kind, "invalid");
  if (out.kind === "invalid") {
    assert.equal(out.errors.length, 2);
    for (const e of out.errors) assert.match(e.message.ar, /[\u0600-\u06FF]/);
  }
  assert.equal(h.mints.length, 0);
});

test("malformed payloads are bilingual invalid, nothing looked up or minted", async () => {
  for (const payload of [
    null,
    { documentId: "../etc/passwd" },
    { documentId: "doc-1001", requestedTtlSeconds: -5 },
    { documentId: 42 },
  ]) {
    const h = harness();
    const out = await guardedDocumentAccess(h.deps, {
      actor: DISPATCHER,
      payload,
    });
    assert.equal(out.kind, "invalid");
    assert.equal(h.mints.length, 0);
    assert.equal(h.audits.length, 0);
  }
});

test("audit failure fails closed: nothing minted, generic bilingual outcome", async () => {
  const h = harness({ auditThrows: true });
  const out = await guardedDocumentAccess(h.deps, {
    actor: DISPATCHER,
    payload: PAYLOAD,
  });
  assert.equal(out.kind, "unavailable");
  if (out.kind === "unavailable") assert.match(out.message.ar, /[\u0600-\u06FF]/);
  assert.deepEqual(h.order, ["audit"]);
  assert.doesNotMatch(JSON.stringify(out), /doc-1001|user-7/);
});

test("mint failure or empty URL is generic, no leak", async () => {
  for (const opts of [{ mintThrows: true }, { mintReturns: "  " }]) {
    const h = harness(opts);
    const out = await guardedDocumentAccess(h.deps, {
      actor: DISPATCHER,
      payload: PAYLOAD,
    });
    assert.equal(out.kind, "unavailable");
    assert.doesNotMatch(JSON.stringify(out), /doc-1001|storage/);
  }
});

test("malformed server actor fails closed before any lookup effect", async () => {
  const h = harness();
  const out = await guardedDocumentAccess(h.deps, {
    // Runtime-invalid actor (server bug / forged session shape).
    actor: { actorId: "", role: "SUPERUSER", division: "LOGISTICS" } as never,
    payload: PAYLOAD,
  });
  assert.equal(out.kind, "unavailable");
  assert.equal(h.mints.length, 0);
  assert.equal(h.audits.length, 0);
});
