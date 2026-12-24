// Stage 8 document policy tests. node:test, fictional DEMO data.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canReadDocument,
  classifyDocument,
  makeDocumentRecord,
  signedUrlTtlSeconds,
  validateDocumentInput,
  MAX_DOCUMENT_BYTES,
} from "./documents";

const ok = {
  kind: "WAYBILL" as const,
  fileName: "demo-waybill.pdf",
  mimeType: "application/pdf",
  sizeBytes: 1024,
};

test("valid document passes; type/size/name violations are bilingual errors", () => {
  assert.deepEqual(validateDocumentInput(ok), []);
  const bad = validateDocumentInput({
    kind: "WAYBILL",
    fileName: "../escape.pdf",
    mimeType: "application/x-msdownload",
    sizeBytes: MAX_DOCUMENT_BYTES + 1,
  });
  assert.equal(bad.length, 3);
  for (const e of bad) assert.match(e.message.ar, /[\u0600-\u06FF]/);
  assert.equal(validateDocumentInput({ ...ok, sizeBytes: 0 }).length, 1);
});

test("medical coordination documents are RESTRICTED, coordinator-only", () => {
  assert.equal(classifyDocument("MEDICAL_COORDINATION"), "RESTRICTED");
  assert.equal(classifyDocument("WAYBILL"), "INTERNAL");
  const doc = makeDocumentRecord(
    { ...ok, kind: "MEDICAL_COORDINATION" },
    "MEDICAL",
  );
  assert.equal(doc.classification, "RESTRICTED");
  assert.equal(canReadDocument("MEDICAL_COORDINATOR", "MEDICAL", doc), true);
  assert.equal(canReadDocument("OWNER_ADMIN", null, doc), false);
  assert.equal(canReadDocument("COORDINATOR", null, doc), false);
  assert.equal(canReadDocument("DRIVER", "MEDICAL", doc), false);
});

test("internal documents respect division scope", () => {
  const doc = makeDocumentRecord(ok, "LOGISTICS");
  assert.equal(canReadDocument("DISPATCHER", "LOGISTICS", doc), true);
  assert.equal(canReadDocument("DISPATCHER", "CONSTRUCTION", doc), false);
  assert.equal(canReadDocument("OWNER_ADMIN", null, doc), true);
});

test("signed-url TTL is clamped to classification maximum", () => {
  assert.equal(signedUrlTtlSeconds("INTERNAL"), 900);
  assert.equal(signedUrlTtlSeconds("RESTRICTED"), 300);
  assert.equal(signedUrlTtlSeconds("RESTRICTED", 86400), 300);
  assert.equal(signedUrlTtlSeconds("INTERNAL", 60), 60);
  assert.equal(signedUrlTtlSeconds("INTERNAL", -5), 900);
});
