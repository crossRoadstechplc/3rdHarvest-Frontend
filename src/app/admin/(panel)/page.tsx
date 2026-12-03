import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { WEREDAS } from "@/lib/admin/validation";
import { Card, CardTitle, PageHeader, btn, Table, th, td } from "@/components/admin/ui";

const TARGET_PARTICIPANTS = 1500;
const TARGET_ENTERPRISES = 500;

export default async function AdminOverview() {
  await requireAdmin();

  const [participantsBy, enterprisesBy, unitsBy, coffeeYear] = await Promise.all([
    db.participant.groupBy({ by: ["weredaId", "status"], _count: { _all: true } }),
    db.enterprise.groupBy({ by: ["weredaId", "status"], _count: { _all: true } }),
    db.$queryRaw<{ wereda_id: number; status: string; n: bigint }[]>`
      SELECT e.wereda_id, u.status::text AS status, count(*) AS n
      FROM enterprise.bloom_units u JOIN enterprise.enterprises e ON e.id = u.enterprise_id
      GROUP BY e.wereda_id, u.status`,
    db.$queryRaw<{ year: number; total: string | null; n: bigint }[]>`
      SELECT year, SUM(quantity_kg)::text AS total, count(*) AS n
      FROM enterprise.coffee_production GROUP BY year ORDER BY year DESC LIMIT 1`,
  ]);

  const sum = <T extends { _count: { _all: number } }>(rows: T[], pred: (r: T) => boolean) =>
    rows.filter(pred).reduce((acc, r) => acc + r._count._all, 0);

  const totalParticipants = sum(participantsBy, (r) => r.status !== "withdrawn");
  const totalGrouped = sum(participantsBy, (r) => r.status === "grouped");
  const totalEnterprises = sum(enterprisesBy, () => true);
  const unitCount = (pred: (r: { wereda_id: number; status: string }) => boolean) =>
    unitsBy.filter(pred).reduce((a, r) => a + Number(r.n), 0);
  const totalInstalled = unitCount((r) => r.status !== "pending" && r.status !== "decommissioned");

  const latestCoffee = coffeeYear[0];

  const stats = [
    { label: "Participants registered", value: totalParticipants, target: TARGET_PARTICIPANTS, href: "/admin/participants" },
    { label: "In an enterprise", value: totalGrouped, target: TARGET_PARTICIPANTS, href: "/admin/participants?status=grouped" },
    { label: "Enterprises formed", value: totalEnterprises, target: TARGET_ENTERPRISES, href: "/admin/enterprises" },
    { label: "Bloom Units installed", value: totalInstalled, target: TARGET_ENTERPRISES, href: "/admin/enterprises?unit=installed" },
  ];

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Programme progress across Tello and Anderacha."
        actions={
          <>
            <Link href="/admin/participants/new" className={btn.secondary}>
              Add participant
            </Link>
            <Link href="/admin/enterprises/new" className={btn.primary}>
              Form enterprise
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const pct = Math.min(100, Math.round((s.value / s.target) * 100));
          return (
            <Link key={s.label} href={s.href} className="block">
              <Card className="h-full transition hover:border-[var(--bloomGreen)]/40">
                <p className="text-sm text-neutral-600">{s.label}</p>
                <p className="mt-2 text-3xl font-semibold text-neutral-900">
                  {s.value.toLocaleString()}
                  <span className="text-base font-normal text-neutral-500"> / {s.target.toLocaleString()}</span>
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-neutral-100">
                  <div className="h-1.5 rounded-full bg-[var(--bloomGreen)]" style={{ width: `${pct}%` }} />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardTitle>By wereda</CardTitle>
            <Table>
              <thead>
                <tr>
                  <th className={th}>Wereda</th>
                  <th className={th}>Participants</th>
                  <th className={th}>Not yet grouped</th>
                  <th className={th}>Enterprises</th>
                  <th className={th}>Units installed</th>
                  <th className={th}>Units pending</th>
                </tr>
              </thead>
              <tbody>
                {WEREDAS.map((w) => (
                  <tr key={w.id}>
                    <td className={`${td} font-medium`}>{w.name}</td>
                    <td className={td}>{sum(participantsBy, (r) => r.weredaId === w.id && r.status !== "withdrawn")}</td>
                    <td className={td}>{sum(participantsBy, (r) => r.weredaId === w.id && r.status === "registered")}</td>
                    <td className={td}>{sum(enterprisesBy, (r) => r.weredaId === w.id)}</td>
                    <td className={td}>
                      {unitCount((r) => r.wereda_id === w.id && r.status !== "pending" && r.status !== "decommissioned")}
                    </td>
                    <td className={td}>{unitCount((r) => r.wereda_id === w.id && r.status === "pending")}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </div>
        <Card>
          <CardTitle>Coffee</CardTitle>
          {latestCoffee ? (
            <>
              <p className="text-sm text-neutral-600">Total recorded for {latestCoffee.year}</p>
              <p className="mt-2 text-3xl font-semibold text-neutral-900">
                {Number(latestCoffee.total ?? 0).toLocaleString()} <span className="text-base font-normal">kg</span>
              </p>
              <p className="mt-1 text-sm text-neutral-600">from {Number(latestCoffee.n)} enterprises</p>
            </>
          ) : (
            <p className="text-sm text-neutral-600">No coffee quantities recorded yet. Add them on each enterprise&apos;s page.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
