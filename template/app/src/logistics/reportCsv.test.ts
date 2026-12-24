// Stage 8 report/notify tests. node:test, no external deps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReportCsv, escapeCsvCell } from "./reportCsv";
import { buildNotification } from "./notify";

const row = {
  reference: "DEMO-1",
  division: "LOGISTICS" as const,
  state: "IN_TRANSIT" as const,
  driver: "DEMO-DRIVER-A",
  updatedAt: new Date("2026-12-24T00:00:00Z"),
};

test("formula injection escaped for = + - @ and leading space/tab", () => {
  for (const v of ["=1+1", "+1", "-1", "@SUM(A1)", " =cmd", "\t=cmd"]) {
    assert.ok(escapeCsvCell(v).replace(/^"/, "").startsWith("'"), v);
  }
  assert.equal(escapeCsvCell("normal"), "normal");
});

test("quoting for comma/quote/newline", () => {
  assert.equal(escapeCsvCell('a,"b"\nc'), '"a,""b""\nc"');
});

test("EN csv: BOM, headers, UTC date, state label", () => {
  const csv = buildReportCsv([row], "en");
  assert.ok(csv.startsWith("\uFEFFReference,Division,State"));
  assert.ok(csv.includes("2026-12-24T00:00:00.000Z"));
  assert.ok(csv.includes("In transit"));
});

test("AR csv: Arabic headers and state label", () => {
  const csv = buildReportCsv([row], "ar");
  assert.ok(csv.includes("المرجع"));
  assert.ok(csv.includes("قيد النقل"));
});

test("medical-restricted row refused by default", () => {
  assert.throws(() =>
    buildReportCsv([{ ...row, medicalRestricted: true }], "en"),
  );
});

test("notify EN/AR status, non-sensitive subject", () => {
  const en = buildNotification(
    { kind: "status_changed", reference: "DEMO-1", toState: "DELIVERED", channel: "email" },
    "en",
  );
  assert.equal(en?.subject, "Shipment DEMO-1 update");
  assert.ok(en?.body.includes("Delivered"));
  const ar = buildNotification(
    { kind: "exception_raised", reference: "DEMO-1", channel: "in_app" },
    "ar",
  );
  assert.ok(ar && /[\u0600-\u06FF]/.test(ar.subject + ar.body));
});

test("medical-restricted never notified, any channel incl WhatsApp", () => {
  for (const channel of ["email", "in_app", "whatsapp"] as const) {
    assert.equal(
      buildNotification(
        { kind: "status_changed", reference: "X", toState: "READY", medicalRestricted: true, channel },
        "en",
      ),
      null,
    );
  }
});
