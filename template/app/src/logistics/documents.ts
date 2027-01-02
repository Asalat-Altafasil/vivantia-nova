// VIVANTIA NOVA ONE — document policy (Stage 8, PROPOSED design).
// Pure TypeScript: no framework, DB, storage or network imports. This is
// the policy layer only — no bucket, signed URL or upload exists yet, and
// storage region/provider remain Stage 2 decisions (PDPL first).
// Medical documents are Restricted: Medical-Coordinator-only, never in
// notifications, public forms or WhatsApp, never an ordinary attachment.
import { can, type Division, type Role } from "./rbac";

export const DOCUMENT_KINDS = [
  "WAYBILL",
  "PROOF_OF_DELIVERY",
  "CONTRACT",
  "INVOICE",
  "PHOTO_EVIDENCE",
  "MEDICAL_COORDINATION",
  "OTHER",
] as const;

export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

export const DOCUMENT_KIND_LABELS: Record<
  DocumentKind,
  { en: string; ar: string }
> = {
  WAYBILL: { en: "Waybill", ar: "بوليصة شحن" },
  PROOF_OF_DELIVERY: { en: "Proof of delivery", ar: "إثبات التسليم" },
  CONTRACT: { en: "Contract", ar: "عقد" },
  INVOICE: { en: "Invoice", ar: "فاتورة" },
  PHOTO_EVIDENCE: { en: "Photo evidence", ar: "دليل مصور" },
  MEDICAL_COORDINATION: {
    en: "Medical coordination (Restricted)",
    ar: "تنسيق طبي (مقيّد)",
  },
  OTHER: { en: "Other", ar: "أخرى" },
};

/** Classification drives access; RESTRICTED = Medical Coordinator only. */
export type DocumentClassification = "INTERNAL" | "RESTRICTED";

export function classifyDocument(kind: DocumentKind): DocumentClassification {
  return kind === "MEDICAL_COORDINATION" ? "RESTRICTED" : "INTERNAL";
}

export const ALLOWED_MIME_TYPES: readonly string[] = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

/** 10 MiB per file (Stage 8 design limit, PROPOSED). */
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export interface DocumentInput {
  kind: DocumentKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface DocumentValidationError {
  field: "kind" | "fileName" | "mimeType" | "sizeBytes";
  message: { en: string; ar: string };
}

const err = (
  field: DocumentValidationError["field"],
  en: string,
  ar: string,
): DocumentValidationError => ({ field, message: { en, ar } });

export function validateDocumentInput(
  input: DocumentInput,
): DocumentValidationError[] {
  const errors: DocumentValidationError[] = [];
  if (!(DOCUMENT_KINDS as readonly string[]).includes(input.kind)) {
    errors.push(err("kind", "Unknown document kind.", "نوع مستند غير معروف."));
  }
  const name = input.fileName.trim();
  if (!name || name.length > 180 || /[/\\]/.test(name)) {
    errors.push(
      err(
        "fileName",
        "File name is required (max 180 chars, no path separators).",
        "اسم الملف مطلوب (بحد أقصى 180 حرفاً، دون فواصل مسار).",
      ),
    );
  }
  if (!ALLOWED_MIME_TYPES.includes(input.mimeType)) {
    errors.push(
      err(
        "mimeType",
        "Only PDF, JPEG, PNG or WebP files are allowed.",
        "يُسمح فقط بملفات PDF أو JPEG أو PNG أو WebP.",
      ),
    );
  }
  if (
    !Number.isFinite(input.sizeBytes) ||
    input.sizeBytes <= 0 ||
    input.sizeBytes > MAX_DOCUMENT_BYTES
  ) {
    errors.push(
      err(
        "sizeBytes",
        "File must be between 1 byte and 10 MiB.",
        "يجب أن يكون حجم الملف بين 1 بايت و10 ميغابايت.",
      ),
    );
  }
  return errors;
}

export interface DocumentRecord extends DocumentInput {
  division: Division;
  /** Derived from kind at write time; never trust a client-supplied flag. */
  classification: DocumentClassification;
}

export function makeDocumentRecord(
  input: DocumentInput,
  division: Division,
): DocumentRecord {
  return { ...input, division, classification: classifyDocument(input.kind) };
}

/**
 * May this actor read the document? RESTRICTED documents fail closed for
 * every role except the Medical Coordinator (including Owner/Admin),
 * reusing the RBAC medical rule. Cross-division reads are denied when an
 * actor division is given.
 */
export function canReadDocument(
  role: Role,
  actorDivision: Division | null,
  doc: DocumentRecord,
): boolean {
  return can(role, "shipment:read", {
    actorDivision,
    recordDivision: doc.division,
    medicalRestricted: doc.classification === "RESTRICTED",
  });
}

/**
 * Signed-URL expiry policy (pure): INTERNAL links live at most 15 minutes,
 * RESTRICTED at most 5, and a requested TTL is clamped down, never up.
 * Returns expiry in seconds; the caller mints the URL server-side only
 * after canReadDocument passes. No URL is generated here.
 */
export const SIGNED_URL_MAX_TTL_SECONDS: Record<DocumentClassification, number> =
  { INTERNAL: 900, RESTRICTED: 300 };

export function signedUrlTtlSeconds(
  classification: DocumentClassification,
  requestedSeconds?: number,
): number {
  const max = SIGNED_URL_MAX_TTL_SECONDS[classification];
  if (
    requestedSeconds === undefined ||
    !Number.isFinite(requestedSeconds) ||
    requestedSeconds <= 0
  ) {
    return max;
  }
  return Math.min(Math.floor(requestedSeconds), max);
}
