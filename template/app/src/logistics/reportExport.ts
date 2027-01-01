// VIVANTIA NOVA ONE — guarded report-export core (Stage 8,
// PROPOSED, V32).
//
// Pure composition over reportCsv.ts + rbac.ts + audit.ts: runtime
// validation, export permission, silent medical/cross-division
// exclusion, a hard row cap, and audit-before-return with injected
// row source and audit sink. NOT wired into any query/action/route,
// and report export is NOT live because of this file: nothing here
// reads a database, writes a file, or serves a download by itself.
// See docs/vivantia-nova/REPORT-EXPORT-GUARD-DESIGN.md.
//
// Rules enforced here:
// - The actor is server-resolved by the caller (role/division/id
//   from the session + DB, never from the client payload). The
//   payload may carry only `lang`; actor/role/division/
//   includeMedicalRestricted or any other field is rejected with
//   bilingual errors, never honoured, values never echoed.
// - Export requires the rbac `export:generate` permission
//   (Stage 8 design). Roles without it — Medical Coordinator,
//   Dispatcher, Driver, Viewer/Auditor — get one generic bilingual
//   denial and no CSV.
// - Medical-restricted rows and MEDICAL-division rows are NEVER in
//   the export, for any role including Medical Coordinator and
//   Owner/Admin: export is a bulk-egress surface, and coordinator
//   access to Restricted information stays in-app (V31). They are
//   excluded silently, before counting, so neither the CSV nor the
//   row count leaks restricted volume. This guard never passes
//   reportCsv's includeMedicalRestricted override; that override
//   must not be wired to any caller. (Proposed policy for mu —
//   see the design doc.)
// - Cross-division rows are excluded per rbac can() shipment:read
//   semantics. Malformed stored rows are skipped silently, values
//   never echoed. search.ts / kpis.ts are deliberately NOT composed
//   here: both let the Medical Coordinator see restricted rows,
//   which is correct in-app and wrong for bulk export.
// - The visible-row cap is enforced after filtering, so exceeding
//   it reveals nothing about restricted or cross-division volume.
// - The EXPORT_GENERATED audit event (lang / row-count /
//   division-scope metadata only — never references, driver names,
//   notes, or medical details) is recorded BEFORE the CSV is
//   returned; audit failure fails closed — no CSV is returned.
// - Language is explicit en/ar only, never guessed; the CSV comes
//   from buildReportCsv (formula-injection escaping, BOM, UTC).

import { createAuditEvent, type AuditEvent } from "./audit";
import { buildReportCsv, type CsvLang, type ReportRow } from "./reportCsv";
import {
  can,
  DIVISIONS,
  hasPermission,
  ROLES,
  type Division,
  type Role,
} from "./rbac";
import { isShipmentState, type LocalizedLabel } from "./shipment";

/** Hard cap on visible rows per export; documented, not client-set. */
export const MAX_REPORT_EXPORT_ROWS = 5000;

export interface ReportExportActor {
  /** Server-resolved user id; never a shared account, never client-sent. */
  actorId: string;
  role: Role;
  /** Division the actor belongs to; null = organisation-wide grant. */
  division: Division | null;
}

export interface ReportExportDeps {
  /**
   * Injected row source (server-side query in real wiring). Rows are
   * untrusted shape: every field is re-validated and re-filtered
   * here, so an over-broad query cannot widen the export.
   */
  loadRows: () => Promise<readonly unknown[]>;
  /** Injected audit sink; must persist before this resolves. */
  recordAudit: (event: AuditEvent) => Promise<unknown>;
  /** Injectable clock for tests; defaults to the real current time. */
  now?: () => Date;
}

export interface ReportExportInput {
  actor: ReportExportActor;
  /** Raw client payload (unknown shape); only `lang` may be sent. */
  payload: unknown;
}

export interface ReportExportFieldError {
  field: string;
  code: string;
  message: LocalizedLabel;
}

export type ReportExportOutcome =
  | {
      kind: "exported";
      /** The CSV itself; the only row contents the outcome carries. */
      csv: string;
      lang: CsvLang;
      /** Visible rows exported (after all exclusion). */
      rowCount: number;
    }
  | { kind: "invalid"; errors: ReportExportFieldError[] }
  | { kind: "denied"; message: LocalizedLabel }
  | { kind: "too_large"; message: LocalizedLabel }
  | { kind: "unavailable"; message: LocalizedLabel };

const DENIED_MESSAGE: LocalizedLabel = {
  en: "Report export is not available for this account.",
  ar: "تصدير التقارير غير متاح لهذا الحساب.",
};

const TOO_LARGE_MESSAGE: LocalizedLabel = {
  en: `This export has more than ${MAX_REPORT_EXPORT_ROWS} rows. Narrow the report and try again.`,
  ar: `يحتوي هذا التصدير على أكثر من ${MAX_REPORT_EXPORT_ROWS} صف. ضيّق نطاق التقرير وحاول مرة أخرى.`,
};

const UNAVAILABLE_MESSAGE: LocalizedLabel = {
  en: "This report could not be exported right now.",
  ar: "تعذر تصدير هذا التقرير الآن.",
};

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

/** Privilege fields a client must never supply; rejected outright. */
const FORBIDDEN_FIELDS = [
  "actorId",
  "actor",
  "role",
  "division",
  "actorDivision",
  "includeMedicalRestricted",
  "medicalRestricted",
  "isAdmin",
  "scope",
  "exportScope",
  "limit",
  "rowLimit",
  "maxRows",
] as const;

const err = (
  field: string,
  code: string,
  en: string,
  ar: string,
): ReportExportFieldError => ({ field, code, message: { en, ar } });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Re-validate one stored row. Returns null for anything malformed
 * (skipped silently) and for medical-restricted / MEDICAL-division
 * rows (excluded silently for every role). A medicalRestricted flag
 * that is present and not exactly false fails closed to restricted.
 */
function visibleRow(
  raw: unknown,
  actor: ReportExportActor,
): ReportRow | null {
  if (!isRecord(raw)) return null;
  if (raw.medicalRestricted !== undefined && raw.medicalRestricted !== false) {
    return null;
  }
  if (
    typeof raw.division !== "string" ||
    !(DIVISIONS as readonly string[]).includes(raw.division)
  ) {
    return null;
  }
  const division = raw.division as Division;
  if (division === "MEDICAL") return null;
  if (!isShipmentState(raw.state)) return null;
  if (
    typeof raw.reference !== "string" ||
    !raw.reference.trim() ||
    raw.reference.length > 64 ||
    CONTROL_CHARS.test(raw.reference)
  ) {
    return null;
  }
  if (
    raw.driver !== null &&
    raw.driver !== undefined &&
    (typeof raw.driver !== "string" ||
      raw.driver.length > 128 ||
      CONTROL_CHARS.test(raw.driver))
  ) {
    return null;
  }
  if (
    raw.note !== undefined &&
    (typeof raw.note !== "string" || raw.note.length > 2000)
  ) {
    return null;
  }
  const updatedAt =
    raw.updatedAt instanceof Date
      ? raw.updatedAt
      : typeof raw.updatedAt === "string"
        ? new Date(raw.updatedAt)
        : null;
  if (!updatedAt || Number.isNaN(updatedAt.getTime())) return null;

  const allowed = can(actor.role, "shipment:read", {
    actorDivision: actor.division,
    recordDivision: division,
    medicalRestricted: false,
  });
  if (!allowed) return null;

  return {
    reference: raw.reference,
    division,
    state: raw.state,
    driver: typeof raw.driver === "string" ? raw.driver : null,
    updatedAt,
    ...(typeof raw.note === "string" ? { note: raw.note } : {}),
  };
}

/**
 * Decide a report export. Pure decision + injected effects:
 * validate → permission → load → filter → cap → audit → CSV.
 * Any doubt fails closed to the generic outcomes above.
 */
export async function guardedReportExport(
  deps: ReportExportDeps,
  input: ReportExportInput,
): Promise<ReportExportOutcome> {
  // Actor must be server-resolved and well-formed; a malformed actor
  // is a server bug, so fail closed generically rather than guess.
  const actor = input.actor;
  if (
    !isRecord(actor) ||
    typeof actor.actorId !== "string" ||
    !actor.actorId.trim() ||
    CONTROL_CHARS.test(actor.actorId) ||
    !(ROLES as readonly string[]).includes(actor.role) ||
    (actor.division !== null &&
      !(DIVISIONS as readonly string[]).includes(actor.division))
  ) {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  if (!isRecord(input.payload)) {
    return {
      kind: "invalid",
      errors: [
        err(
          "payload",
          "invalid",
          "The request could not be read.",
          "تعذر قراءة الطلب.",
        ),
      ],
    };
  }
  const payload = input.payload;

  const errors: ReportExportFieldError[] = [];
  for (const field of FORBIDDEN_FIELDS) {
    if (field in payload) {
      errors.push(
        err(
          field,
          "forbidden",
          "This field must not be sent.",
          "يجب عدم إرسال هذا الحقل.",
        ),
      );
    }
  }
  // Strict shape: `lang` is the only field a client may send. An
  // unknown key is rejected without echoing its name or value.
  const hasUnknownField = Object.keys(payload).some(
    (key) =>
      key !== "lang" &&
      !(FORBIDDEN_FIELDS as readonly string[]).includes(key),
  );
  if (hasUnknownField) {
    errors.push(
      err(
        "payload",
        "unknown_field",
        "This request contains a field that must not be sent.",
        "يحتوي هذا الطلب على حقل يجب عدم إرساله.",
      ),
    );
  }

  const lang = payload.lang;
  if (lang !== "en" && lang !== "ar") {
    errors.push(
      err(
        "lang",
        "invalid",
        "Choose a report language: English or Arabic.",
        "اختر لغة التقرير: الإنجليزية أو العربية.",
      ),
    );
  }
  if (errors.length > 0) return { kind: "invalid", errors };
  const csvLang = lang as CsvLang;

  // Permission before loading anything: a denied actor causes no
  // row-source read and learns nothing about volume.
  if (!hasPermission(actor.role, "export:generate")) {
    return { kind: "denied", message: DENIED_MESSAGE };
  }

  let rawRows: readonly unknown[];
  try {
    rawRows = await deps.loadRows();
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }
  if (!Array.isArray(rawRows)) {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  const rows: ReportRow[] = [];
  for (const raw of rawRows) {
    const row = visibleRow(raw, actor);
    if (row) rows.push(row);
  }

  // Cap after filtering: the error reveals only that the caller's
  // own visible set is large, never restricted/cross-division volume.
  if (rows.length > MAX_REPORT_EXPORT_ROWS) {
    return { kind: "too_large", message: TOO_LARGE_MESSAGE };
  }

  // Audit before return: if the export cannot be recorded, no CSV
  // leaves. Summary carries lang/row-count/division-scope only —
  // never references, driver names, notes, or medical details.
  try {
    const now = deps.now ? deps.now() : new Date();
    const event = createAuditEvent({
      type: "EXPORT_GENERATED",
      actorId: actor.actorId,
      entityType: "ReportExport",
      entityId: "shipment-report",
      summary:
        `Report export generated (lang=${csvLang}, rows=${rows.length}, ` +
        `scope=${actor.division ?? "organisation-wide"})`,
      now,
    });
    await deps.recordAudit(event);
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  let csv: string;
  try {
    // No includeMedicalRestricted override — ever. Restricted and
    // MEDICAL rows were already excluded above, so buildReportCsv's
    // own refusal stays as defence in depth.
    csv = buildReportCsv(rows, csvLang);
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  return { kind: "exported", csv, lang: csvLang, rowCount: rows.length };
}
