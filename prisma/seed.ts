/**
 * DUMMY seed: 1,500 participants -> 500 Bloom Enterprises (3 women each),
 * one Bloom Unit per enterprise, coffee kg for 2025 and 2026.
 *
 * Every person here is invented. Names are random combinations of common
 * names; Fayda FANs start with "0000" and phones with +251900 so dummy rows
 * can never collide with a real card and are easy to spot.
 *
 *   npm run db:seed -- --yes     wipe ALL participant/enterprise data, then seed
 *   npm run db:seed -- --clear   wipe ALL participant/enterprise data only
 *
 * Deterministic: the same seed value always produces the same data.
 */
import { config } from "dotenv";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma, type UnitStatus, type EnterpriseStatus } from "../src/generated/prisma/client";
import { AREAS } from "../src/lib/places";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const ENTERPRISES_PER_WEREDA: Record<number, number> = { 1: 250, 2: 250 };
const KEBELES_PER_WEREDA = 14;

// ---------------------------------------------------------------- random
let s = 20261203;
const rand = () => {
  s |= 0; s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join("");
const weighted = <T,>(pairs: [T, number][]) => {
  let r = rand() * pairs.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of pairs) if ((r -= w) < 0) return v;
  return pairs[pairs.length - 1][0];
};
const date = (from: string, to: string) => {
  const a = Date.parse(from), b = Date.parse(to);
  const d = new Date(a + rand() * (b - a));
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};
const distKm = (a: [number, number], b: [number, number]) =>
  Math.hypot((a[0] - b[0]) * 110.6, (a[1] - b[1]) * 111.3 * Math.cos((a[0] * Math.PI) / 180));
/** kebele centres spread over the whole area, kept apart from each other */
const spreadPoints = (center: [number, number], radiusKm: number, n: number) => {
  const pts: [number, number][] = [];
  let minGap = radiusKm * 0.55;
  while (pts.length < n) {
    for (let tries = 0; tries < 400 && pts.length < n; tries++) {
      const p = near(center, radiusKm * 0.88);
      if (pts.every((q) => distKm(p, q) >= minGap)) pts.push(p);
    }
    minGap *= 0.85; // relax if the area is full
  }
  return pts;
};
/** random point within `km` of [lat, lng] */
const near = ([lat, lng]: [number, number], km: number): [number, number] => {
  const r = km * Math.sqrt(rand()), a = rand() * 2 * Math.PI;
  return [lat + (r * Math.cos(a)) / 110.6, lng + (r * Math.sin(a)) / (111.3 * Math.cos((lat * Math.PI) / 180))];
};
const pad = (n: number, w: number) => String(n).padStart(w, "0");

// ---------------------------------------------------------------- names
const WOMEN = [
  "Tigist", "Medihanit", "Mihur", "Fikrnesh", "Tsegaynesh", "Birukinesh", "Yitaysh", "Mirtnesh",
  "Atsede", "Felekech", "Lemlem", "Asnakech", "Takelech", "Eyerusalem", "Almaz", "Aster", "Bizunesh",
  "Etenesh", "Genet", "Hiwot", "Kidist", "Meseret", "Mulu", "Selam", "Tirunesh", "Wubit", "Yeshi",
  "Zenebech", "Abebech", "Ayelech", "Belaynesh", "Desta", "Emebet", "Fantaye", "Gelila", "Haregewoin",
  "Kelemua", "Martha", "Nigist", "Rahel", "Senait", "Tsehay", "Workinesh", "Yewubdar", "Zewditu",
  "Askale", "Bethelhem", "Dinknesh", "Elfinesh", "Fikirte", "Hana", "Mestawet", "Saba", "Tenagne",
];
const MEN = [
  "Andemo", "Emiru", "Adugna", "Mecha", "Birhanu", "Teka", "Ahimed", "Mengesha", "Achame", "Mamo",
  "Belayewu", "Adiraro", "Tadese", "Bekito", "Diro", "Harerasha", "Digo", "Maleto", "Dasho", "Niferasha",
  "Ali", "Shego", "Misho", "Chegito", "Gebito", "Chorito", "Foato", "Keklo", "Alemu", "Bekele", "Getachew",
  "Haile", "Kebede", "Lemma", "Mulugeta", "Negash", "Tesfaye", "Wolde", "Yohannes", "Zeleke", "Abebe",
  "Dawit", "Gizaw", "Kassa", "Shiferaw", "Tilahun", "Worku", "Ayele", "Desalegn", "Gebre", "Mekonnen",
];

// ---------------------------------------------------------------- main
async function main() {
  const args = process.argv.slice(2);
  if (!args.includes("--yes") && !args.includes("--clear")) {
    console.log("This deletes ALL participants, enterprises, units and coffee records first.");
    console.log("Run with --yes to wipe + seed dummy data, or --clear to only wipe.");
    process.exit(1);
  }
  const url = new URL(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "");
  url.searchParams.set("sslmode", "verify-full");
  const pool = new Pool({ connectionString: url.toString() });
  const db = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    await db.$executeRawUnsafe(`TRUNCATE enterprise.coffee_production, enterprise.members,
      enterprise.bloom_units, enterprise.enterprises, registry.participants RESTART IDENTITY CASCADE`);
    console.log("wiped participant / enterprise data");
    if (args.includes("--clear")) return;

    const participants: Prisma.ParticipantCreateManyInput[] = [];
    const groups: { weredaId: number; kebele: string; kebeleAt: [number, number]; memberIdx: number[] }[] = [];
    const usedFans = new Set<string>();
    let pNo = 0;

    for (const area of AREAS) {
      const kebeles = spreadPoints(area.center, area.radiusKm, KEBELES_PER_WEREDA).map((at, i) => ({
        name: `Kebele ${pad(i + 1, 2)}`,
        at,
      }));
      for (let g = 0; g < ENTERPRISES_PER_WEREDA[area.weredaId]; g++) {
        const keb = pick(kebeles);
        const memberIdx: number[] = [];
        for (let m = 0; m < 3; m++) {
          let fan: string;
          do fan = "0000" + digits(12); while (usedFans.has(fan));
          usedFans.add(fan);
          pNo++;
          memberIdx.push(participants.length);
          participants.push({
            participantCode: `BLM-P-${pad(pNo, 4)}`,
            firstName: pick(WOMEN),
            fatherName: pick(MEN),
            grandfatherName: pick(MEN),
            faydaId: fan,
            phone: `+251900${digits(6)}`,
            householdSize: int(2, 11),
            dateOfBirth: date("1966-01-01", "2004-12-31"),
            weredaId: area.weredaId,
            kebele: keb.name,
            status: "grouped",
            registeredAt: date("2026-01-10", "2026-02-28"),
          });
        }
        groups.push({ weredaId: area.weredaId, kebele: keb.name, kebeleAt: keb.at, memberIdx });
      }
    }

    await db.participant.createMany({ data: participants });
    const pIds = (await db.participant.findMany({ select: { id: true }, orderBy: { id: "asc" } })).map((p) => p.id);
    console.log(`participants: ${pIds.length}`);

    // shuffle so codes aren't grouped by wereda
    const order = groups.map((_, i) => i).sort(() => rand() - 0.5);
    const plan = order.map((gi, n) => {
      const g = groups[gi];
      const unitStatus = weighted<UnitStatus>([["operational", 62], ["installed", 18], ["pending", 14], ["faulty", 5], ["decommissioned", 1]]);
      const status: EnterpriseStatus =
        unitStatus === "decommissioned" ? "inactive" : unitStatus === "operational" || unitStatus === "faulty" ? "operational" : "formed";
      const formedAt = date("2026-03-01", "2026-05-31");
      const installedAt = unitStatus === "pending" ? null : date("2026-06-01", "2026-11-25");
      return { g, n: n + 1, unitStatus, status, formedAt, installedAt };
    });

    await db.enterprise.createMany({
      data: plan.map(({ g, n, status, formedAt }) => ({
        enterpriseCode: `BLM-E-${pad(n, 3)}`,
        weredaId: g.weredaId,
        kebele: g.kebele,
        status,
        formedAt,
      })),
    });
    const eIds = (await db.enterprise.findMany({ select: { id: true }, orderBy: { id: "asc" } })).map((e) => e.id);

    const roles = ["coordinator", "lead_technician", "technician"] as const;
    await db.member.createMany({
      data: plan.flatMap(({ g, formedAt }, i) =>
        g.memberIdx.map((pi, r) => ({ enterpriseId: eIds[i], participantId: pIds[pi], role: roles[r], joinedAt: formedAt })),
      ),
    });
    console.log(`enterprises: ${eIds.length}, members: ${eIds.length * 3}`);

    await db.bloomUnit.createMany({
      data: plan.map(({ g, n, unitStatus, installedAt }, i) => {
        // farms scatter up to ~4 km from the kebele centre, kept inside the wereda
        const area = AREAS.find((a) => a.weredaId === g.weredaId)!;
        let at: [number, number] | null = null;
        if (unitStatus !== "pending") {
          do at = near(g.kebeleAt, 4); while (distKm(at, area.center) > area.radiusKm * 0.97);
        }
        return {
          unitCode: `BLM-U-${pad(n, 3)}`,
          enterpriseId: eIds[i],
          siteName: `${g.kebele}, ${AREAS.find((a) => a.weredaId === g.weredaId)!.name}`,
          latitude: at ? at[0].toFixed(6) : null,
          longitude: at ? at[1].toFixed(6) : null,
          status: unitStatus,
          installedAt,
        };
      }),
    });

    const coffee = plan.flatMap(({ unitStatus }, i) => {
      const base = int(350, 1500);
      const rows = [{ enterpriseId: eIds[i], year: 2025, quantityKg: base.toFixed(2), notes: "dummy seed" }];
      const growth = unitStatus === "operational" ? 1.05 + rand() * 0.3 : 0.9 + rand() * 0.2;
      rows.push({ enterpriseId: eIds[i], year: 2026, quantityKg: (base * growth).toFixed(2), notes: "dummy seed" });
      return rows;
    });
    await db.coffeeProduction.createMany({ data: coffee });
    console.log(`units: ${eIds.length}, coffee rows: ${coffee.length}`);
  } finally {
    await db.$disconnect();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
