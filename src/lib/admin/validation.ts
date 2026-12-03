import { z } from "zod";

export const WEREDAS = [
  { id: 1, name: "Tello" },
  { id: 2, name: "Anderacha" },
] as const;

export const ROLES = [
  { value: "coordinator", label: "Coordinator" },
  { value: "lead_technician", label: "Lead Technician" },
  { value: "technician", label: "Technician" },
] as const;

export type RoleValue = (typeof ROLES)[number]["value"];

/** Accepts 0911..., 911..., 251911..., +251 911 ... and returns +2519XXXXXXXX. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (/^0[79]\d{8}$/.test(digits)) return `+251${digits.slice(1)}`;
  if (/^[79]\d{8}$/.test(digits)) return `+251${digits}`;
  if (/^251[79]\d{8}$/.test(digits)) return `+${digits}`;
  return raw.trim();
}

/** Strips spaces / dashes from a Fayda number. */
export function normalizeFayda(raw: string): string {
  return raw.replace(/[\s-]/g, "");
}

/** Maps "Tello", "tello", "1" -> 1 ; "Anderacha", "2" -> 2 */
export function parseWereda(raw: string): number | null {
  const v = raw.trim().toLowerCase();
  const match = WEREDAS.find((w) => w.name.toLowerCase() === v || String(w.id) === v);
  return match ? match.id : null;
}

const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));

export const participantSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  fatherName: z.string().trim().min(1, "Father's name is required"),
  grandfatherName: optionalText,
  faydaId: z
    .string()
    .transform((v) => normalizeFayda(v))
    .refine((v) => v === "" || /^\d{16}$/.test(v), "Fayda FAN must be 16 digits")
    .transform((v) => (v === "" ? null : v)),
  phone: z
    .string()
    .transform((v) => (v.trim() === "" ? "" : normalizePhone(v)))
    .refine((v) => v === "" || /^\+251[79]\d{8}$/.test(v), "Phone must look like 0911234567")
    .transform((v) => (v === "" ? null : v)),
  householdSize: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+$/.test(v) && +v >= 1 && +v <= 30), "Household size must be 1–30")
    .transform((v) => (v === "" ? null : Number(v))),
  dateOfBirth: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Invalid date (use YYYY-MM-DD)")
    .transform((v) => (v === "" ? null : new Date(v))),
  weredaId: z
    .string()
    .transform((v) => parseWereda(v))
    .refine((v) => v !== null, "Wereda must be Tello or Anderacha")
    .transform((v) => v as number),
  kebele: optionalText,
});

export type ParticipantInput = z.output<typeof participantSchema>;

/** Reads the participant fields from a FormData into plain strings. */
export function participantFields(fd: FormData) {
  const get = (k: string) => String(fd.get(k) ?? "");
  return {
    firstName: get("firstName"),
    fatherName: get("fatherName"),
    grandfatherName: get("grandfatherName"),
    faydaId: get("faydaId"),
    phone: get("phone"),
    householdSize: get("householdSize"),
    dateOfBirth: get("dateOfBirth"),
    weredaId: get("weredaId"),
    kebele: get("kebele"),
  };
}

export type FieldErrors = Record<string, string>;

export function issuesToFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: FieldErrors;
  /** Submitted values, echoed back so the form can refill after an error. */
  values?: Record<string, string>;
};

/** Ethiopia's rough bounding box, to catch swapped / mistyped coordinates. */
export const ETHIOPIA_BOUNDS = { latMin: 3, latMax: 15, lngMin: 33, lngMax: 48 };
