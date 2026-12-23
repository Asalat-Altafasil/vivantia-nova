// VIVANTIA NOVA ONE — audit events (Stage 6 design, PROPOSED).
// Approvals are recorded as events, never as silent edits or status alone.
// Pure TypeScript; persistence is the app layer's job, in the same
// transaction as the change being audited. Timestamps are UTC ISO strings;
// backdating is rejected (no unauthorized backdating, playbook Stage 7).

export const AUDIT_EVENT_TYPES = [
  "SHIPMENT_CREATED",
  "APPROVAL_GRANTED",
  "STATUS_CHANGED",
  "ASSIGNMENT_CHANGED",
  "EXCEPTION_RAISED",
  "MEDICAL_RECORD_ACCESSED",
  "MEDICAL_RECORD_UPDATED",
  "DOCUMENT_ACCESSED",
  "EXPORT_GENERATED",
  "ROLE_GRANTED",
  "ROLE_REVOKED",
  "SIGN_IN",
] as const;

export type AuditEventType = (typeof AUDIT_EVENT_TYPES)[number];

export interface AuditEvent {
  type: AuditEventType;
  /** User id of the actor. REQUIRED in real use; never a shared account. */
  actorId: string;
  entityType: string;
  entityId: string;
  /** Short before/after summary. Must never contain medical details. */
  summary: string;
  /** UTC ISO-8601 timestamp of when the event occurred. */
  occurredAt: string;
}

export interface AuditEventInput {
  type: AuditEventType;
  actorId: string;
  entityType: string;
  entityId: string;
  summary: string;
  occurredAt?: Date;
  /** Injectable clock for tests; defaults to the real current time. */
  now?: Date;
}

const MEDICAL_DETAIL_PATTERN =
  /\b(diagnosis|patient|treatment|prescription|تشخيص|مريض|علاج)\b/i;

export function createAuditEvent(input: AuditEventInput): AuditEvent {
  if (!(AUDIT_EVENT_TYPES as readonly string[]).includes(input.type)) {
    throw new Error(`Unknown audit event type: ${String(input.type)}`);
  }
  if (!input.actorId.trim()) throw new Error("actorId is required");
  if (!input.entityId.trim()) throw new Error("entityId is required");
  if (MEDICAL_DETAIL_PATTERN.test(input.summary)) {
    // Defence in depth: summaries are metadata, never a place for
    // Restricted medical content (also never in notifications/WhatsApp).
    throw new Error("Audit summary must not contain medical details");
  }
  const now = input.now ?? new Date();
  const occurredAt = input.occurredAt ?? now;
  if (occurredAt.getTime() > now.getTime()) {
    throw new Error("Audit event cannot be future-dated");
  }
  // Backdating beyond a small clock-skew allowance is not permitted here;
  // historical corrections need a separate, approved process.
  const MAX_BACKDATE_MS = 5 * 60 * 1000;
  if (now.getTime() - occurredAt.getTime() > MAX_BACKDATE_MS) {
    throw new Error("Audit event backdating is not permitted");
  }
  return {
    type: input.type,
    actorId: input.actorId,
    entityType: input.entityType,
    entityId: input.entityId,
    summary: input.summary,
    occurredAt: occurredAt.toISOString(),
  };
}

export function isMedicalAuditEvent(event: AuditEvent): boolean {
  return (
    event.type === "MEDICAL_RECORD_ACCESSED" ||
    event.type === "MEDICAL_RECORD_UPDATED"
  );
}
