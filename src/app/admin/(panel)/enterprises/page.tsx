import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { WEREDAS } from "@/lib/admin/validation";
import { Badge, EmptyState, PageHeader, Pagination, StatusBadge, Table, btn, inputClass, td, th } from "@/components/admin/ui";

const PAGE_SIZE = 50;
const STATUSES = ["forming", "formed", "operational", "inactive"] as const;

export default async function EnterprisesPage(props: PageProps<"/admin/enterprises">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const wereda = typeof sp.wereda === "string" ? Number(sp.wereda) || undefined : undefined;
  const status = STATUSES.find((s) => s === sp.status);
  const unit = sp.unit === "installed" || sp.unit === "pending" || sp.unit === "none" ? sp.unit : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.EnterpriseWhereInput = {
    ...(wereda && { weredaId: wereda }),
    ...(status && { status }),
    ...(unit === "none" && { bloomUnit: null }),
    ...(unit === "pending" && { bloomUnit: { status: "pending" } }),
    ...(unit === "installed" && { bloomUnit: { status: { notIn: ["pending", "decommissioned"] } } }),
    ...(q && {
      OR: [
        { enterpriseCode: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { kebele: { contains: q, mode: "insensitive" } },
        { members: { some: { participant: { OR: [{ firstName: { contains: q, mode: "insensitive" } }, { participantCode: { contains: q, mode: "insensitive" } }] } } } },
      ],
    }),
  };

  const [total, enterprises] = await Promise.all([
    db.enterprise.count({ where }),
    db.enterprise.findMany({
      where,
      orderBy: { enterpriseCode: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        wereda: true,
        bloomUnit: { select: { unitCode: true, status: true } },
        _count: { select: { members: true } },
        coffeeProduction: { orderBy: { year: "desc" }, take: 1 },
      },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (wereda) params.set("wereda", String(wereda));
    if (status) params.set("status", status);
    if (unit) params.set("unit", unit);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `/admin/enterprises${s ? `?${s}` : ""}`;
  };

  return (
    <div>
      <PageHeader
        title="Enterprises"
        description="Enterprise Formation: Bloom groups of 3 women, each with one Bloom Unit."
        actions={
          <Link href="/admin/enterprises/new" className={btn.primary}>
            Form enterprise
          </Link>
        }
      />
      {sp.deleted && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Enterprise deleted; its members are ungrouped again.</p>}

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/enterprises">
        <input name="q" defaultValue={q} placeholder="Search code, name, kebele, member…" className={`${inputClass} max-w-sm`} />
        <select name="wereda" defaultValue={wereda ?? ""} className={`${inputClass} w-auto`}>
          <option value="">All weredas</option>
          {WEREDAS.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} className={`${inputClass} w-auto`}>
          <option value="">Any status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select name="unit" defaultValue={unit ?? ""} className={`${inputClass} w-auto`}>
          <option value="">Any unit</option>
          <option value="installed">Unit installed</option>
          <option value="pending">Unit pending</option>
          <option value="none">No unit yet</option>
        </select>
        <button className={btn.secondary}>Filter</button>
        {(q || wereda || status || unit) && (
          <Link href="/admin/enterprises" className={`${btn.link} self-center`}>
            Clear
          </Link>
        )}
      </form>

      <p className="mb-2 text-sm text-neutral-600">{total.toLocaleString()} enterprise(s)</p>

      {enterprises.length === 0 ? (
        <EmptyState>
          {total === 0 && !q && !wereda && !status && !unit ? (
            <>
              No enterprises yet.{" "}
              <Link className={btn.link} href="/admin/enterprises/new">
                Form the first one
              </Link>{" "}
              from registered participants.
            </>
          ) : (
            "No enterprises match these filters."
          )}
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Code</th>
              <th className={th}>Name</th>
              <th className={th}>Wereda / Kebele</th>
              <th className={th}>Members</th>
              <th className={th}>Status</th>
              <th className={th}>Bloom Unit</th>
              <th className={th}>Coffee (latest)</th>
            </tr>
          </thead>
          <tbody>
            {enterprises.map((e) => (
              <tr key={e.id} className="hover:bg-neutral-50">
                <td className={td}>
                  <Link href={`/admin/enterprises/${e.id}`} className={btn.link}>
                    {e.enterpriseCode}
                  </Link>
                </td>
                <td className={td}>{e.name ?? "—"}</td>
                <td className={td}>
                  {e.wereda.name}
                  {e.kebele && <span className="text-neutral-500"> · {e.kebele}</span>}
                </td>
                <td className={td}>
                  <Badge tone={e._count.members === 3 ? "green" : "amber"}>{e._count.members} / 3</Badge>
                </td>
                <td className={td}>
                  <StatusBadge status={e.status} />
                </td>
                <td className={td}>
                  {e.bloomUnit ? (
                    <span className="inline-flex items-center gap-2">
                      {e.bloomUnit.unitCode} <StatusBadge status={e.bloomUnit.status} />
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={td}>
                  {e.coffeeProduction[0] ? `${Number(e.coffeeProduction[0].quantityKg).toLocaleString()} kg (${e.coffeeProduction[0].year})` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
    </div>
  );
}
