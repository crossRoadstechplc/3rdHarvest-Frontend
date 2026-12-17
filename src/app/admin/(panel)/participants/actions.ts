"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { dbErrorMessage, formatCode, nextCode, nextCodeNumber } from "@/lib/admin/codes";
import { parseCsv } from "@/lib/admin/csv";
import {
  type ActionState,
  issuesToFieldErrors,
  participantFields,
  participantSchema,
  type ParticipantInput,
} from "@/lib/admin/validation";

export async function createParticipant(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = participantFields(fd);
  const parsed = participantSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error), values };

  let id: number;
  try {
    const created = await db.$transaction(async (tx) =>
      tx.participant.create({ data: { ...parsed.data, participantCode: await nextCode("participant", tx) } }),
    );
    id = created.id;
  } catch (e) {
    return { error: dbErrorMessage(e), values };
  }
  revalidatePath("/admin", "layout");
  if (fd.get("addAnother")) redirect("/admin/participants/new?added=1");
  redirect(`/admin/participants/${id}?saved=1`);
}

export async function updateParticipant(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = participantFields(fd);
  const parsed = participantSchema.safeParse(values);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error), values };

  const current = await db.participant.findUnique({ where: { id }, include: { membership: { include: { enterprise: true } } } });
  if (!current) return { error: "Participant not found." };
  if (current.membership && current.membership.enterprise.weredaId !== parsed.data.weredaId) {
    return { error: "She is in an enterprise in another wereda. Remove her from the enterprise before changing wereda.", values };
  }

  try {
    await db.participant.update({
      where: { id },
      // A valid phone now replaces the number that was listed incorrectly.
      data: { ...parsed.data, ...(parsed.data.phone && { phoneAsListed: null }) },
    });
  } catch (e) {
    return { error: dbErrorMessage(e), values };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved.", values };
}

export async function setParticipantWithdrawn(id: number, withdrawn: boolean) {
  await requireAdmin();
  const p = await db.participant.findUnique({ where: { id }, include: { membership: true } });
  if (!p || p.membership) return; // members must be removed from the enterprise first
  await db.participant.update({ where: { id }, data: { status: withdrawn ? "withdrawn" : "registered" } });
  revalidatePath("/admin", "layout");
}

/** Clear the "to check" list once someone has looked into it. */
export async function clearDataIssues(id: number) {
  await requireAdmin();
  await db.participant.update({ where: { id }, data: { dataIssues: [] } });
  revalidatePath("/admin", "layout");
}

export async function deleteParticipant(id: number) {
  await requireAdmin();
  const p = await db.participant.findUnique({ where: { id }, include: { membership: true } });
  if (!p || p.membership) return;
  await db.participant.delete({ where: { id } });
  revalidatePath("/admin", "layout");
  redirect("/admin/participants?deleted=1");
}

// ---------------------------------------------------------------------------
// CSV import
// ---------------------------------------------------------------------------

const HEADER_ALIASES: Record<string, keyof ReturnType<typeof participantFields>> = {
  first_name: "firstName",
  firstname: "firstName",
  name: "firstName",
  father_name: "fatherName",
  fathername: "fatherName",
  grandfather_name: "grandfatherName",
  grandfathername: "grandfatherName",
  fayda_id: "faydaId",
  fayda: "faydaId",
  fan: "faydaId",
  phone: "phone",
  phone_number: "phone",
  mobile: "phone",
  household_size: "householdSize",
  household: "householdSize",
  family_size: "householdSize",
  household_members: "householdSize",
  date_of_birth: "dateOfBirth",
  dob: "dateOfBirth",
  birth_date: "dateOfBirth",
  wereda: "weredaId",
  woreda: "weredaId",
  kebele: "kebele",
};

const MAX_ROWS = 5000;

export type ImportState = ActionState & {
  rowErrors?: { row: number; message: string }[];
  imported?: number;
};

export async function importParticipants(_prev: ImportState, fd: FormData): Promise<ImportState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file to import." };
  if (file.size > 3 * 1024 * 1024) return { error: "File is too large (max 3 MB)." };

  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { error: "The file has no data rows." };
  if (rows.length - 1 > MAX_ROWS) return { error: `Too many rows (max ${MAX_ROWS} per import).` };

  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, "_"));
  const columns = header.map((h) => HEADER_ALIASES[h]);
  for (const required of ["firstName", "fatherName", "weredaId"] as const) {
    if (!columns.includes(required)) {
      return { error: `Missing column for ${required === "weredaId" ? "wereda" : required}. Download the template to see the expected columns.` };
    }
  }

  const valid: ParticipantInput[] = [];
  const rowErrors: { row: number; message: string }[] = [];
  const seenFayda = new Map<string, number>();

  rows.slice(1).forEach((cells, i) => {
    const rowNumber = i + 2; // spreadsheet row number (header is row 1)
    const raw = { firstName: "", fatherName: "", grandfatherName: "", faydaId: "", phone: "", householdSize: "", dateOfBirth: "", weredaId: "", kebele: "" };
    columns.forEach((key, c) => {
      if (key) raw[key] = (cells[c] ?? "").trim();
    });
    const parsed = participantSchema.safeParse(raw);
    if (!parsed.success) {
      rowErrors.push({ row: rowNumber, message: parsed.error.issues.map((x) => x.message).join("; ") });
      return;
    }
    if (parsed.data.faydaId) {
      const first = seenFayda.get(parsed.data.faydaId);
      if (first) {
        rowErrors.push({ row: rowNumber, message: `Same Fayda ID as row ${first}` });
        return;
      }
      seenFayda.set(parsed.data.faydaId, rowNumber);
    }
    valid.push(parsed.data);
  });

  if (seenFayda.size) {
    const existing = await db.participant.findMany({
      where: { faydaId: { in: [...seenFayda.keys()] } },
      select: { faydaId: true, participantCode: true },
    });
    for (const e of existing) {
      rowErrors.push({ row: seenFayda.get(e.faydaId!)!, message: `Fayda ID already registered as ${e.participantCode}` });
    }
  }

  if (rowErrors.length) {
    rowErrors.sort((a, b) => a.row - b.row);
    return {
      error: `Nothing was imported. ${rowErrors.length} row(s) need fixing; correct them in the file and upload again.`,
      rowErrors: rowErrors.slice(0, 200),
    };
  }

  try {
    await db.$transaction(
      async (tx) => {
        const start = await nextCodeNumber("participant", tx);
        await tx.participant.createMany({
          data: valid.map((p, i) => ({ ...p, participantCode: formatCode("participant", start + i) })),
        });
      },
      { timeout: 60_000 },
    );
  } catch (e) {
    return { error: dbErrorMessage(e) };
  }

  revalidatePath("/admin", "layout");
  return { ok: true, imported: valid.length, message: `Imported ${valid.length} participants.` };
}
