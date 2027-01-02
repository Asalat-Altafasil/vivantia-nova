// VIVANTIA NOVA ONE — shipment input validation (Stage 7, PROPOSED).
// Pure functions, bilingual error messages. Medical fields are Restricted:
// only the Medical Coordinator may submit them; every other role is
// rejected (never silently stripped). Server-side use is mandatory —
// client validation alone is not a control.
import { DIVISIONS, type Division, type Role } from "./rbac";

export interface ShipmentInput {
  reference?: unknown;
  division?: unknown;
  originCity?: unknown;
  destinationCity?: unknown;
  weightKg?: unknown;
  readyDate?: unknown;
  contactEmail?: unknown;
  medicalRestricted?: unknown;
  medicalNotes?: unknown;
}

export interface ValidationError {
  field: string;
  code: string;
  message: { en: string; ar: string };
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationError[];
}

const REFERENCE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,31}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_WEIGHT_KG = 40000;

function err(field: string, code: string, en: string, ar: string): ValidationError {
  return { field, code, message: { en, ar } };
}

export function validateShipmentInput(
  input: ShipmentInput,
  role: Role,
  now: Date = new Date(),
): ValidationResult {
  const errors: ValidationError[] = [];

  if (typeof input.reference !== "string" || !REFERENCE_PATTERN.test(input.reference)) {
    errors.push(err("reference", "REFERENCE_INVALID",
      "Reference must be 3-32 characters: capital letters, digits and hyphens.",
      "يجب أن يكون المرجع من 3 إلى 32 حرفاً: أحرف كبيرة وأرقام وشرطات."));
  }

  if (typeof input.division !== "string" ||
      !(DIVISIONS as readonly string[]).includes(input.division)) {
    errors.push(err("division", "DIVISION_INVALID",
      "Division must be one of LOGISTICS, MEDICAL, CONSTRUCTION, CONTRACTS.",
      "يجب أن يكون القطاع أحد: الخدمات اللوجستية، الطبي، الإنشاءات، العقود."));
  }

  const origin = typeof input.originCity === "string" ? input.originCity.trim() : "";
  const destination = typeof input.destinationCity === "string" ? input.destinationCity.trim() : "";
  if (!origin) errors.push(err("originCity", "ORIGIN_REQUIRED",
    "Origin city is required.", "مدينة الانطلاق مطلوبة."));
  if (!destination) errors.push(err("destinationCity", "DESTINATION_REQUIRED",
    "Destination city is required.", "مدينة الوصول مطلوبة."));
  if (origin && destination && origin.toLowerCase() === destination.toLowerCase()) {
    errors.push(err("destinationCity", "SAME_CITY",
      "Origin and destination must differ.", "يجب أن تختلف مدينة الانطلاق عن مدينة الوصول."));
  }

  if (typeof input.weightKg !== "number" || !Number.isFinite(input.weightKg) ||
      input.weightKg <= 0 || input.weightKg > MAX_WEIGHT_KG) {
    errors.push(err("weightKg", "WEIGHT_INVALID",
      `Weight must be greater than 0 and at most ${MAX_WEIGHT_KG} kg.`,
      `يجب أن يكون الوزن أكبر من صفر وبحد أقصى ${MAX_WEIGHT_KG} كجم.`));
  }

  const ready = typeof input.readyDate === "string" ? new Date(input.readyDate) : null;
  if (!ready || Number.isNaN(ready.getTime())) {
    errors.push(err("readyDate", "READY_DATE_INVALID",
      "Ready date must be a valid date.", "يجب أن يكون تاريخ الجاهزية تاريخاً صالحاً."));
  } else if (ready.getTime() < now.getTime()) {
    errors.push(err("readyDate", "READY_DATE_PAST",
      "Ready date must not be in the past.", "يجب ألا يكون تاريخ الجاهزية في الماضي."));
  }

  if (input.contactEmail !== undefined &&
      (typeof input.contactEmail !== "string" || !EMAIL_PATTERN.test(input.contactEmail))) {
    errors.push(err("contactEmail", "EMAIL_INVALID",
      "Contact email is not a valid email address.", "البريد الإلكتروني للتواصل غير صالح."));
  }

  const hasMedical =
    input.medicalRestricted === true ||
    (typeof input.medicalNotes === "string" && input.medicalNotes.trim().length > 0);
  if (hasMedical && role !== "MEDICAL_COORDINATOR") {
    errors.push(err("medicalNotes", "MEDICAL_RESTRICTED",
      "Medical information is Restricted: only the Medical Coordinator may submit it.",
      "المعلومات الطبية مقيّدة: لا يجوز إدخالها إلا من منسق القطاع الطبي."));
  }
  if ((input.division as Division) === "MEDICAL" && role !== "MEDICAL_COORDINATOR") {
    errors.push(err("division", "MEDICAL_DIVISION_RESTRICTED",
      "Medical-division shipments are coordination-only via the Medical Coordinator.",
      "شحنات القطاع الطبي تنسيقية فقط عبر منسق القطاع الطبي."));
  }

  return { ok: errors.length === 0, errors };
}
