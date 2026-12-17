/**
 * Import a survey list produced by extract.py: every person becomes a
 * participant, every group an enterprise (roles left unassigned) with a
 * pending Bloom Unit (no location yet).
 *
 *   npx tsx scripts/import-survey/import.ts <list.json>          dry run: checks only
 *   npx tsx scripts/import-survey/import.ts <list.json> --write  import
 *
 * Refuses to import a file twice (matched on each participant's `source`).
 */
import { readFileSync } from "node:fs";
import { config } from "dotenv";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../../src/generated/prisma/client";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

type Person = {
  no: number | null;
  name: string | null;
  age: number | null;
  sex: string | null;
  phone: string | null;
  relationship: string | null;
  education: string | null;
  marital: string | null;
  family: number | string | null;
  responsibility: string | null;
  income: string | null;
  energy: string | null;
  population: string | null;
  land: number | string | null;
  settlement: string | null;
  source: string;
  issues: string[];
};
type Group = { kebele: string; number: number; members: Person[] };
type List = { wereda: string; source: string; groups: Group[] };

const pad = (n: number, w: number) => String(n).padStart(w, "0");
const toPhone = (raw: string | null) => (raw && /^0[79]\d{8}$/.test(raw) ? `+251${raw.slice(1)}` : null);
const toInt = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null;

function splitName(full: string) {
  const [first, ...rest] = full.trim().split(/\s+/);
  return { firstName: first, fatherName: rest.join(" ") };
}

async function main() {
  const [file, flag] = process.argv.slice(2);
  if (!file) throw new Error("Usage: import.ts <list.json> [--write]");
  const list = JSON.parse(readFileSync(file, "utf8")) as List;
  const write = flag === "--write";

  const url = new URL(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "");
  url.searchParams.set("sslmode", "verify-full");
  const pool = new Pool({ connectionString: url.toString() });
  const db = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const wereda = await db.wereda.findUnique({ where: { name: list.wereda } });
    if (!wereda) throw new Error(`Wereda "${list.wereda}" not found.`);

    const already = await db.participant.count({ where: { source: { startsWith: `${list.source}:` } } });
    if (already) throw new Error(`${already} participants from ${list.source} are already in the database.`);

    const people = list.groups.flatMap((g) => g.members);
    const unnamed = people.filter((p) => !p.name);
    if (unnamed.length) throw new Error(`${unnamed.length} people have no name.`);

    const max = async (sql: Prisma.Sql) => Number((await db.$queryRaw<{ n: number }[]>(sql))[0]?.n ?? 0);
    let pNo = await max(Prisma.sql`SELECT COALESCE(MAX(substring(participant_code from '[0-9]+$')::int),0) AS n FROM registry.participants`);
    let eNo = await max(Prisma.sql`SELECT COALESCE(MAX(substring(enterprise_code from '[0-9]+$')::int),0) AS n FROM enterprise.enterprises`);
    let uNo = await max(Prisma.sql`SELECT COALESCE(MAX(substring(unit_code from '[0-9]+$')::int),0) AS n FROM enterprise.bloom_units`);

    console.log(
      `${list.wereda}: ${people.length} people, ${list.groups.length} groups ` +
        `(${list.groups.filter((g) => g.members.length !== 3).length} not of 3). ` +
        `Codes start at BLM-P-${pad(pNo + 1, 4)} / BLM-E-${pad(eNo + 1, 3)}.`,
    );
    if (!write) {
      console.log("Dry run: nothing written. Add --write to import.");
      return;
    }

    await db.$transaction(
      async (tx) => {
        for (const g of list.groups) {
          const full = g.members.length === 3;
          const enterprise = await tx.enterprise.create({
            data: {
              enterpriseCode: `BLM-E-${pad(++eNo, 3)}`,
              name: `${g.kebele} group ${g.number}`,
              weredaId: wereda.id,
              kebele: g.kebele,
              status: full ? "formed" : "forming",
              bloomUnit: { create: { unitCode: `BLM-U-${pad(++uNo, 3)}`, status: "pending" } },
            },
          });
          for (const p of g.members) {
            const phone = toPhone(p.phone);
            const participant = await tx.participant.create({
              data: {
                participantCode: `BLM-P-${pad(++pNo, 4)}`,
                ...splitName(p.name!),
                phone,
                phoneAsListed: p.phone && !phone ? p.phone : null,
                householdSize: toInt(p.family, 1, 30),
                weredaId: wereda.id,
                kebele: g.kebele,
                status: "grouped",
                age: toInt(p.age, 0, 120),
                sex: p.sex,
                relationshipToHead: p.relationship,
                education: p.education,
                maritalStatus: p.marital,
                householdResponsibility: p.responsibility,
                incomeSource: p.income,
                energySource: p.energy,
                populationComposition: p.population,
                landSizeHa: typeof p.land === "number" ? new Prisma.Decimal(p.land) : null,
                settlement: p.settlement,
                dataIssues: p.issues,
                source: p.source,
              },
            });
            await tx.member.create({ data: { enterpriseId: enterprise.id, participantId: participant.id, role: null } });
          }
        }
      },
      { timeout: 10 * 60 * 1000, maxWait: 30_000 },
    );
    console.log("Imported.");
  } finally {
    await db.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
