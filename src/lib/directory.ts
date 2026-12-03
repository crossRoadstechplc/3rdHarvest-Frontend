import "server-only";
import { db } from "@/lib/db";

/**
 * PUBLIC data for the Bloom Unit map. Only unit / team / place / coffee
 * figures leave the server - never names, phone numbers or Fayda IDs.
 */
export type PublicUnit = {
  code: string;
  team: string;
  teamName: string | null;
  weredaId: number;
  wereda: string;
  kebele: string | null;
  site: string | null;
  status: "pending" | "installed" | "operational" | "faulty" | "decommissioned";
  installedAt: string | null;
  lat: number | null;
  lng: number | null;
  members: number;
  coffee: { year: number; kg: number }[]; // newest first
};

export async function getPublicUnits(): Promise<PublicUnit[]> {
  const rows = await db.bloomUnit.findMany({
    orderBy: { unitCode: "asc" },
    select: {
      unitCode: true,
      siteName: true,
      status: true,
      installedAt: true,
      latitude: true,
      longitude: true,
      enterprise: {
        select: {
          enterpriseCode: true,
          name: true,
          kebele: true,
          wereda: { select: { id: true, name: true } },
          _count: { select: { members: true } },
          coffeeProduction: { select: { year: true, quantityKg: true }, orderBy: { year: "desc" }, take: 2 },
        },
      },
    },
  });

  return rows.map((u) => ({
    code: u.unitCode,
    team: u.enterprise.enterpriseCode,
    teamName: u.enterprise.name,
    weredaId: u.enterprise.wereda.id,
    wereda: u.enterprise.wereda.name,
    kebele: u.enterprise.kebele,
    site: u.siteName,
    status: u.status,
    installedAt: u.installedAt ? u.installedAt.toISOString().slice(0, 10) : null,
    lat: u.latitude === null ? null : Number(u.latitude),
    lng: u.longitude === null ? null : Number(u.longitude),
    members: u.enterprise._count.members,
    coffee: u.enterprise.coffeeProduction.map((c) => ({ year: c.year, kg: Number(c.quantityKg) })),
  }));
}
