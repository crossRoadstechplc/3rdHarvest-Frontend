import "server-only";
import { db } from "@/lib/db";
import type { Candidate } from "./forms";

/** Registered women not yet in any enterprise (optionally in one wereda). */
export async function getCandidates(weredaId?: number): Promise<Candidate[]> {
  const rows = await db.participant.findMany({
    where: { status: "registered", membership: null, ...(weredaId && { weredaId }) },
    orderBy: [{ kebele: "asc" }, { participantCode: "asc" }],
    select: { id: true, participantCode: true, firstName: true, fatherName: true, grandfatherName: true, weredaId: true, kebele: true },
  });
  return rows.map((r) => ({
    id: r.id,
    code: r.participantCode,
    name: [r.firstName, r.fatherName, r.grandfatherName].filter(Boolean).join(" "),
    weredaId: r.weredaId,
    kebele: r.kebele,
  }));
}
