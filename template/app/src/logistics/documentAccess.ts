// VIVANTIA NOVA ONE — guarded document-access core (Stage 8,
// PROPOSED, V31).
//
// Pure composition over documents.ts + rbac.ts + audit.ts: runtime
// validation, existence-hiding denial, classification recomputed
// server-side, audit-before-mint, and an injected signed-URL minter.
// NOT wired into any query/action/route, and document download is
// NOT live because of this file: no storage bucket exists, the
// storage region/provider are Stage 2 decisions (PDPL first), and
// nothing here reads or serves a file by itself. See
// docs/vivantia-nova/DOCUMENT-ACCESS-GUARD-DESIGN.md.
//
// Rules enforced here:
// - The actor is server-resolved by the caller (role/division/id
//   from the session + DB, never from the client payload); a payload
//   that tries to carry role/division/actor/classification fields is
//   rejected, never honoured.
// - Unknown document, denied document (incl. medical-Restricted for
//   everyone except the Medical Coordinator, Owner/Admin included),
//   cross-division document, malformed stored record, and lookup
//   failure all collapse to the identical generic not-found outcome
//   — no existence leak, values never echoed.
// - Classification is recomputed from kind (and MEDICAL division is
//   always Restricted); a stored classification that disagrees
//   fails closed to Restricted, never downgrades access.
// - The audit event (DOCUMENT_ACCESSED / MEDICAL_RECORD_ACCESSED,
//   summary free of file names and medical details) is recorded
//   BEFORE any URL is minted; audit failure fails closed — nothing
//   is minted. Mint failure is generic, with no leak.
// - TTL is clamped by signedUrlTtlSeconds (INTERNAL ≤900s,
//   RESTRICTED ≤300s), never extended by the request.

import { createAuditEvent, type AuditEvent } from "./audit";
import {
  classifyDocument,
  signedUrlTtlSeconds,
  DOCUMENT_KINDS,
  type DocumentClassification,
  type DocumentKind,
} from "./documents";
import { can, DIVISIONS, ROLES, type Division, type Role } from "./rbac";
import type { LocalizedLabel } from "./shipment";

export interface DocumentAccessActor {
  /** Server-resolved user id; never a shared account, never client-sent. */
  actorId: string;
  role: Role;
  /** Division the actor belongs to; null = organisation-wide grant. */
  division: Division | null;
}

/** Stored record as the lookup returns it; every field is re-validated. */
export interface StoredDocument {
  kind: unknown;
  division: unknown;
  classification?: unknown;
}

export interface DocumentAccessDeps {
  /** Injected record lookup; return null/undefined when absent. */
  lookup: (documentId: string) => Promise<StoredDocument | null | undefined>;
  /**
   * Injected signed-URL minter (server-side storage call in real
   * wiring). Receives only the document id and the clamped TTL.
   */
  mintSignedUrl: (input: {
    documentId: string;
    ttlSeconds: number;
  }) => Promise<string>;
  /** Injected audit sink; must persist before this resolves. */
  recordAudit: (event: AuditEvent) => Promise<unknown>;
  /** Injectable clock for tests; defaults to the real current time. */
  now?: () => Date;
}

export interface DocumentAccessInput {
  actor: DocumentAccessActor;
  /** Raw client payload (unknown shape); only known fields are read. */
  payload: unknown;
}

export interface DocumentAccessFieldError {
  field: string;
  code: string;
  message: LocalizedLabel;
}

export type DocumentAccessOutcome =
  | {
      kind: "granted";
      /** Short-lived signed URL for the authorised actor only. */
      url: string;
      ttlSeconds: number;
      classification: DocumentClassification;
      documentKind: DocumentKind;
    }
  | { kind: "not_found"; message: LocalizedLabel }
  | { kind: "invalid"; errors: DocumentAccessFieldError[] }
  | { kind: "unavailable"; message: LocalizedLabel };

const NOT_FOUND_MESSAGE: LocalizedLabel = {
  en: "This document could not be found.",
  ar: "تعذر العثور على هذا المستند.",
};

const UNAVAILABLE_MESSAGE: LocalizedLabel = {
  en: "This document could not be opened right now.",
  ar: "تعذر فتح هذا المستند الآن.",
};

const DOCUMENT_ID_SHAPE = /^[A-Za-z0-9][A-Za-z0-9_-]{2,63}$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

/** Fields a client must never supply; presence is rejected outright. */
const FORBIDDEN_FIELDS = [
  "actorId",
  "role",
  "division",
  "actorDivision",
  "classification",
  "medicalRestricted",
  "isAdmin",
  "fileName",
  "storageKey",
  "bucket",
  "url",
] as const;

const err = (
  field: string,
  code: string,
  en: string,
  ar: string,
): DocumentAccessFieldError => ({ field, code, message: { en, ar } });

const notFound = (): DocumentAccessOutcome => ({
  kind: "not_found",
  message: NOT_FOUND_MESSAGE,
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Decide a document download. Pure decision + injected effects:
 * validate → lookup → recompute classification → RBAC → audit →
 * mint. Any doubt fails closed to the generic outcomes above.
 */
export async function guardedDocumentAccess(
  deps: DocumentAccessDeps,
  input: DocumentAccessInput,
): Promise<DocumentAccessOutcome> {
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

  const errors: DocumentAccessFieldError[] = [];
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

  const rawId = payload.documentId;
  const documentId = typeof rawId === "string" ? rawId.trim() : "";
  if (!DOCUMENT_ID_SHAPE.test(documentId)) {
    errors.push(
      err(
        "documentId",
        "invalid",
        "A valid document reference is required.",
        "يلزم مرجع مستند صالح.",
      ),
    );
  }

  let requestedTtl: number | undefined;
  if ("requestedTtlSeconds" in payload) {
    const raw = payload.requestedTtlSeconds;
    if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
      errors.push(
        err(
          "requestedTtlSeconds",
          "invalid",
          "The requested link lifetime is not valid.",
          "مدة صلاحية الرابط المطلوبة غير صالحة.",
        ),
      );
    } else {
      requestedTtl = raw;
    }
  }

  if (errors.length > 0) return { kind: "invalid", errors };

  let stored: StoredDocument | null | undefined;
  try {
    stored = await deps.lookup(documentId);
  } catch {
    return notFound();
  }
  if (!isRecord(stored)) return notFound();

  // Re-validate the stored record; anything unrecognised fails closed
  // to the same not-found outcome (never a distinguishable error).
  if (
    typeof stored.kind !== "string" ||
    !(DOCUMENT_KINDS as readonly string[]).includes(stored.kind) ||
    typeof stored.division !== "string" ||
    !(DIVISIONS as readonly string[]).includes(stored.division)
  ) {
    return notFound();
  }
  const kind = stored.kind as DocumentKind;
  const division = stored.division as Division;

  // Classification recomputed here, never trusted from storage or the
  // client. MEDICAL-division documents are Restricted whatever their
  // kind; a stored flag that disagrees can only raise, never lower.
  let classification = classifyDocument(kind);
  if (division === "MEDICAL") classification = "RESTRICTED";
  if (stored.classification === "RESTRICTED") classification = "RESTRICTED";
  if (
    stored.classification !== undefined &&
    stored.classification !== "INTERNAL" &&
    stored.classification !== "RESTRICTED"
  ) {
    classification = "RESTRICTED";
  }

  const allowed = can(actor.role, "shipment:read", {
    actorDivision: actor.division,
    recordDivision: division,
    medicalRestricted: classification === "RESTRICTED",
  });
  if (!allowed) return notFound();

  // Audit before mint: if the access cannot be recorded, no URL is
  // created. Summary carries kind/classification only — no file
  // name, no medical details, no document contents.
  let event: AuditEvent;
  try {
    const now = deps.now ? deps.now() : new Date();
    event = createAuditEvent({
      type:
        classification === "RESTRICTED"
          ? "MEDICAL_RECORD_ACCESSED"
          : "DOCUMENT_ACCESSED",
      actorId: actor.actorId,
      entityType: "Document",
      entityId: documentId,
      summary: `Document accessed (${kind}, ${classification})`,
      now,
    });
    await deps.recordAudit(event);
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  const ttlSeconds = signedUrlTtlSeconds(classification, requestedTtl);
  let url: string;
  try {
    url = await deps.mintSignedUrl({ documentId, ttlSeconds });
  } catch {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }
  if (typeof url !== "string" || !url.trim() || CONTROL_CHARS.test(url)) {
    return { kind: "unavailable", message: UNAVAILABLE_MESSAGE };
  }

  return { kind: "granted", url, ttlSeconds, classification, documentKind: kind };
}
