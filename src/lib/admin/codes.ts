import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

type Tx = Prisma.TransactionClient | typeof db;

const CODE_SOURCES = {
  participant: { prefix: "BLM-P-", width: 4, table: Prisma.raw(`registry.participants`), column: Prisma.raw(`participant_code`) },
  enterprise: { prefix: "BLM-E-", width: 3, table: Prisma.raw(`enterprise.enterprises`), column: Prisma.raw(`enterprise_code`) },
  unit: { prefix: "BLM-U-", width: 3, table: Prisma.raw(`enterprise.bloom_units`), column: Prisma.raw(`unit_code`) },
} as const;

export type CodeKind = keyof typeof CODE_SOURCES;

/** Next free number for a code kind, e.g. 42 for BLM-P-0042. */
export async function nextCodeNumber(kind: CodeKind, tx: Tx = db): Promise<number> {
  const s = CODE_SOURCES[kind];
  const rows = await tx.$queryRaw<{ n: number }[]>`
    SELECT COALESCE(MAX(substring(${s.column} from '[0-9]+$')::int), 0) + 1 AS n
    FROM ${s.table}
    WHERE ${s.column} LIKE ${s.prefix + "%"}`;
  return Number(rows[0]?.n ?? 1);
}

export function formatCode(kind: CodeKind, n: number): string {
  const s = CODE_SOURCES[kind];
  return s.prefix + String(n).padStart(s.width, "0");
}

export async function nextCode(kind: CodeKind, tx: Tx = db): Promise<string> {
  return formatCode(kind, await nextCodeNumber(kind, tx));
}

/** Friendly text for Postgres/Prisma errors shown to admins. */
export function dbErrorMessage(error: unknown): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = JSON.stringify(error.meta ?? {});
      if (target.includes("fayda")) return "This Fayda ID is already registered.";
      if (target.includes("participant_id")) return "This participant is already in an enterprise.";
      if (target.includes("role")) return "That role is already filled in this enterprise.";
      return "A record with the same unique value already exists.";
    }
  }
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes("not in the same wereda")) return "All members must be from the enterprise's wereda.";
  if (msg.includes("already has 3 members")) return "This enterprise already has 3 members.";
  if (msg.includes("fayda_id_format")) return "Fayda FAN must be 16 digits.";
  if (msg.includes("phone_format")) return "Phone number format is invalid.";
  if (msg.includes("installed_has_location")) return "An installed unit needs latitude, longitude and install date.";
  if (msg.includes("fayda_id")) return "This Fayda ID is already registered.";
  console.error(error);
  return "Something went wrong saving to the database.";
}
