// VIVANTIA NOVA ONE — CSV report export (Stage 8, PROPOSED design).
// Pure TypeScript. Formula-injection protection per Stage 8 design:
// cells starting with = + - @ (after optional whitespace/tab/CR) are
// prefixed with a single quote so spreadsheets treat them as text.
// Dates are UTC ISO. Medical-restricted rows must be excluded by the
// caller via RBAC before export; this util also refuses rows flagged
// medicalRestricted unless explicitly overridden by a coordinator check
// done server-side (export:generate + medical:read) — default: refuse.
import { SHIPMENT_STATE_LABELS, type ShipmentState } from "./shipment";
import type { Division } from "./rbac";

export type CsvLang = "en" | "ar";

export function escapeCsvCell(value: string): string {
  let v = value;
  // Formula injection: leading =, +, -, @, tab or CR before them.
  if (/^[\t\r ]*[=+\-@]/.test(v)) v = "'" + v;
  if (/[",\n\r]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
  return v;
}

export interface ReportRow {
  reference: string;
  division: Division;
  state: ShipmentState;
  driver: string | null;
  updatedAt: Date;
  medicalRestricted?: boolean;
  note?: string;
}

export const REPORT_HEADERS: Record<CsvLang, readonly string[]> = {
  en: ["Reference", "Division", "State", "Driver", "Updated (UTC)", "Note"],
  ar: ["المرجع", "القطاع", "الحالة", "السائق", "آخر تحديث (UTC)", "ملاحظة"],
};

const DIVISION_LABELS: Record<Division, Record<CsvLang, string>> = {
  LOGISTICS: { en: "Logistics", ar: "الخدمات اللوجستية" },
  MEDICAL: { en: "Medical (coordination)", ar: "القطاع الطبي (تنسيق)" },
  CONSTRUCTION: { en: "Construction", ar: "الإنشاءات" },
  CONTRACTS: { en: "Contracts", ar: "العقود" },
};

export function buildReportCsv(
  rows: readonly ReportRow[],
  lang: CsvLang,
  opts: { includeMedicalRestricted?: boolean } = {},
): string {
  const lines: string[] = [REPORT_HEADERS[lang].map(escapeCsvCell).join(",")];
  for (const r of rows) {
    if (r.medicalRestricted && !opts.includeMedicalRestricted) {
      throw new Error(
        "Medical-restricted row refused in CSV export: filter by RBAC first",
      );
    }
    lines.push(
      [
        r.reference,
        DIVISION_LABELS[r.division][lang],
        SHIPMENT_STATE_LABELS[r.state][lang],
        r.driver ?? "",
        r.updatedAt.toISOString(), // UTC
        r.note ?? "",
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }
  // BOM so Excel opens Arabic UTF-8 correctly; CRLF per RFC 4180.
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
