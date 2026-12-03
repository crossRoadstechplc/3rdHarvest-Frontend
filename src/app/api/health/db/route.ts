import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Read-only database health check. Returns no personal data: only the wereda
// lookup and row counts.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [weredas, participants, enterprises, bloomUnits] = await Promise.all([
      db.wereda.findMany({ select: { id: true, name: true }, orderBy: { id: "asc" } }),
      db.participant.count(),
      db.enterprise.count(),
      db.bloomUnit.count(),
    ]);
    return NextResponse.json({ ok: true, weredas, counts: { participants, enterprises, bloomUnits } });
  } catch (error) {
    console.error("DB health check failed", error);
    return NextResponse.json({ ok: false, error: "Database unreachable" }, { status: 503 });
  }
}
