"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { dbErrorMessage, nextCode } from "@/lib/admin/codes";
import { type ActionState, ETHIOPIA_BOUNDS, ROLES, type RoleValue, parseWereda } from "@/lib/admin/validation";

type Tx = Prisma.TransactionClient;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const today = () => new Date(new Date().toISOString().slice(0, 10));

/** Keep enterprise status in step with its member count. */
async function syncFormationStatus(tx: Tx, enterpriseId: number) {
  const e = await tx.enterprise.findUnique({ where: { id: enterpriseId }, include: { _count: { select: { members: true } } } });
  if (!e) return;
  const full = e._count.members === 3;
  if (full && e.status === "forming") {
    await tx.enterprise.update({ where: { id: e.id }, data: { status: "formed", formedAt: e.formedAt ?? today() } });
  } else if (!full && (e.status === "formed" || e.status === "operational")) {
    await tx.enterprise.update({ where: { id: e.id }, data: { status: "forming" } });
  }
}

/** Checks participants can join an enterprise in this wereda. Returns an error message or null. */
async function checkCandidates(ids: number[], weredaId: number): Promise<string | null> {
  if (new Set(ids).size !== ids.length) return "The same woman was chosen for more than one role.";
  const people = await db.participant.findMany({ where: { id: { in: ids } }, include: { membership: true } });
  if (people.length !== ids.length) return "One of the chosen participants no longer exists.";
  for (const p of people) {
    const name = `${p.firstName} ${p.fatherName} (${p.participantCode})`;
    if (p.membership) return `${name} is already in an enterprise.`;
    if (p.status === "withdrawn") return `${name} is marked withdrawn.`;
    if (p.weredaId !== weredaId) return `${name} is registered in a different wereda.`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Enterprises
// ---------------------------------------------------------------------------

export async function createEnterprise(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const weredaId = parseWereda(str(fd, "weredaId"));
  if (!weredaId) return { error: "Choose a wereda.", fieldErrors: { weredaId: "Required" } };

  const picks = ROLES.map((r) => ({ role: r.value, id: Number(str(fd, r.value)) || null })).filter(
    (p): p is { role: RoleValue; id: number } => p.id !== null,
  );
  if (picks.length === 0) return { error: "Choose at least one member. An enterprise has 3: coordinator, lead technician and technician." };

  const problem = await checkCandidates(picks.map((p) => p.id), weredaId);
  if (problem) return { error: problem };

  let id: number;
  try {
    id = await db.$transaction(async (tx) => {
      const enterprise = await tx.enterprise.create({
        data: {
          enterpriseCode: await nextCode("enterprise", tx),
          name: str(fd, "name") || null,
          weredaId,
          kebele: str(fd, "kebele") || null,
        },
      });
      await tx.member.createMany({ data: picks.map((p) => ({ enterpriseId: enterprise.id, participantId: p.id, role: p.role })) });
      await tx.participant.updateMany({ where: { id: { in: picks.map((p) => p.id) } }, data: { status: "grouped" } });
      await syncFormationStatus(tx, enterprise.id);
      return enterprise.id;
    });
  } catch (e) {
    return { error: dbErrorMessage(e) };
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/enterprises/${id}?created=1`);
}

export async function updateEnterprise(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const status = str(fd, "status");
  if (!["forming", "formed", "operational", "inactive"].includes(status)) return { error: "Invalid status." };
  const e = await db.enterprise.findUnique({ where: { id }, include: { _count: { select: { members: true } } } });
  if (!e) return { error: "Enterprise not found." };
  if ((status === "formed" || status === "operational") && e._count.members < 3) {
    return { error: "An enterprise needs all 3 members before it can be marked formed or operational." };
  }
  await db.enterprise.update({
    where: { id },
    data: {
      name: str(fd, "name") || null,
      kebele: str(fd, "kebele") || null,
      status: status as "forming" | "formed" | "operational" | "inactive",
      formedAt: status !== "forming" && !e.formedAt ? today() : e.formedAt,
    },
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved." };
}

export async function addMember(enterpriseId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const roleRaw = str(fd, "role");
  const role = roleRaw ? ROLES.find((r) => r.value === roleRaw)?.value : null;
  const participantId = Number(str(fd, "participantId"));
  if (role === undefined || !participantId) return { error: "Choose a participant." };

  const e = await db.enterprise.findUnique({ where: { id: enterpriseId }, include: { _count: { select: { members: true } } } });
  if (!e) return { error: "Enterprise not found." };
  if (e._count.members >= 3) return { error: "This enterprise already has 3 members." };
  const problem = await checkCandidates([participantId], e.weredaId);
  if (problem) return { error: problem };

  try {
    await db.$transaction(async (tx) => {
      await tx.member.create({ data: { enterpriseId, participantId, role } });
      await tx.participant.update({ where: { id: participantId }, data: { status: "grouped" } });
      await syncFormationStatus(tx, enterpriseId);
    });
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Member added." };
}

/** Give a member a role, or clear it ("" = not assigned). */
export async function setMemberRole(enterpriseId: number, participantId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const roleRaw = str(fd, "role");
  const role = roleRaw ? ROLES.find((r) => r.value === roleRaw)?.value : null;
  if (role === undefined) return { error: "Unknown role." };
  try {
    await db.member.update({ where: { participantId, enterpriseId }, data: { role } });
  } catch (err) {
    return { error: dbErrorMessage(err) };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Role saved." };
}

export async function removeMember(enterpriseId: number, participantId: number) {
  await requireAdmin();
  await db.$transaction(async (tx) => {
    const m = await tx.member.findUnique({ where: { participantId } });
    if (!m || m.enterpriseId !== enterpriseId) return;
    await tx.member.delete({ where: { participantId } });
    await tx.participant.update({ where: { id: participantId }, data: { status: "registered" } });
    await syncFormationStatus(tx, enterpriseId);
  });
  revalidatePath("/admin", "layout");
}

export async function deleteEnterprise(id: number) {
  await requireAdmin();
  const e = await db.enterprise.findUnique({ where: { id }, include: { bloomUnit: true, members: true } });
  if (!e) redirect("/admin/enterprises");
  if (e.bloomUnit && e.bloomUnit.status !== "pending") {
    // Never silently drop installation data.
    redirect(`/admin/enterprises/${id}?error=unit-installed`);
  }
  await db.$transaction(async (tx) => {
    await tx.participant.updateMany({ where: { id: { in: e.members.map((m) => m.participantId) } }, data: { status: "registered" } });
    if (e.bloomUnit) await tx.bloomUnit.delete({ where: { id: e.bloomUnit.id } });
    await tx.enterprise.delete({ where: { id } }); // members + coffee rows cascade
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/enterprises?deleted=1");
}

// ---------------------------------------------------------------------------
// Bloom Unit
// ---------------------------------------------------------------------------

const UNIT_STATUSES = ["pending", "installed", "operational", "faulty", "decommissioned"] as const;

export async function saveUnit(enterpriseId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = {
    siteName: str(fd, "siteName"),
    latitude: str(fd, "latitude"),
    longitude: str(fd, "longitude"),
    installedAt: str(fd, "installedAt"),
    status: str(fd, "status"),
  };
  const fieldErrors: Record<string, string> = {};
  const status = UNIT_STATUSES.find((s) => s === values.status);
  if (!status) fieldErrors.status = "Choose a status";

  const lat = values.latitude === "" ? null : Number(values.latitude);
  const lng = values.longitude === "" ? null : Number(values.longitude);
  const b = ETHIOPIA_BOUNDS;
  if (lat !== null && (!Number.isFinite(lat) || lat < b.latMin || lat > b.latMax))
    fieldErrors.latitude = "Latitude should be between 3 and 15 for Ethiopia (Tello/Anderacha ≈ 7.x)";
  if (lng !== null && (!Number.isFinite(lng) || lng < b.lngMin || lng > b.lngMax))
    fieldErrors.longitude = "Longitude should be between 33 and 48 for Ethiopia (Tello/Anderacha ≈ 35.x)";
  if ((lat === null) !== (lng === null)) fieldErrors[lat === null ? "latitude" : "longitude"] = "Enter both latitude and longitude";

  const installedAt = values.installedAt ? new Date(values.installedAt) : null;
  if (installedAt && Number.isNaN(installedAt.getTime())) fieldErrors.installedAt = "Invalid date";
  if (installedAt && installedAt > new Date()) fieldErrors.installedAt = "Install date can't be in the future";

  if (status && status !== "pending") {
    if (lat === null) fieldErrors.latitude ??= "Required once the unit is installed";
    if (lng === null) fieldErrors.longitude ??= "Required once the unit is installed";
    if (!installedAt) fieldErrors.installedAt ??= "Required once the unit is installed";
  }
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  const data = { siteName: values.siteName || null, latitude: lat, longitude: lng, installedAt, status: status! };
  try {
    await db.$transaction(async (tx) => {
      const existing = await tx.bloomUnit.findUnique({ where: { enterpriseId } });
      if (existing) await tx.bloomUnit.update({ where: { enterpriseId }, data });
      else await tx.bloomUnit.create({ data: { ...data, enterpriseId, unitCode: await nextCode("unit", tx) } });
    });
  } catch (e) {
    return { error: dbErrorMessage(e), values };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Bloom Unit saved.", values };
}

// ---------------------------------------------------------------------------
// Coffee production (kg / year)
// ---------------------------------------------------------------------------

export async function saveCoffee(enterpriseId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = { year: str(fd, "year"), quantityKg: str(fd, "quantityKg"), notes: str(fd, "notes") };
  const year = Number(values.year);
  const kg = Number(values.quantityKg);
  const fieldErrors: Record<string, string> = {};
  const thisYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 2020 || year > thisYear + 1) fieldErrors.year = `Year must be 2020–${thisYear + 1}`;
  if (values.quantityKg === "" || !Number.isFinite(kg) || kg < 0) fieldErrors.quantityKg = "Enter kilograms (0 or more)";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  await db.coffeeProduction.upsert({
    where: { enterpriseId_year: { enterpriseId, year } },
    create: { enterpriseId, year, quantityKg: kg, notes: values.notes || null },
    update: { quantityKg: kg, notes: values.notes || null, recordedAt: new Date() },
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Saved ${kg.toLocaleString()} kg for ${year}.` };
}

export async function deleteCoffee(enterpriseId: number, year: number) {
  await requireAdmin();
  await db.coffeeProduction.deleteMany({ where: { enterpriseId, year } });
  revalidatePath("/admin", "layout");
}
