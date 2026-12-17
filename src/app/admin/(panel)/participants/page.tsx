import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { WEREDAS } from "@/lib/admin/validation";
import { Badge, EmptyState, PageHeader, Pagination, StatusBadge, Table, btn, inputClass, td, th } from "@/components/admin/ui";

const PAGE_SIZE = 50;
const STATUSES = ["registered", "grouped", "withdrawn"] as const;

export default async function ParticipantsPage(props: PageProps<"/admin/participants">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const wereda = typeof sp.wereda === "string" ? Number(sp.wereda) || undefined : undefined;
  const status = STATUSES.find((s) => s === sp.status);
  const page = Math.max(1, Number(sp.page) || 1);
  const check = sp.check === "1";

  const where: Prisma.ParticipantWhereInput = {
    ...(wereda && { weredaId: wereda }),
    ...(status && { status }),
    ...(check && { NOT: { dataIssues: { isEmpty: true } } }),
    ...(q && {
      OR: [
        { firstName: { contains: q, mode: "insensitive" } },
        { fatherName: { contains: q, mode: "insensitive" } },
        { grandfatherName: { contains: q, mode: "insensitive" } },
        { participantCode: { contains: q, mode: "insensitive" } },
        { faydaId: { contains: q.replace(/[\s-]/g, "") } },
        { phone: { contains: q.replace(/^0/, "").replace(/\D/g, "") || q } },
        { kebele: { contains: q, mode: "insensitive" } },
        { phoneAsListed: { contains: q } },
      ],
    }),
  };

  const [total, participants] = await Promise.all([
    db.participant.count({ where }),
    db.participant.findMany({
      where,
      orderBy: { participantCode: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { wereda: true, membership: { include: { enterprise: { select: { id: true, enterpriseCode: true } } } } },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (wereda) params.set("wereda", String(wereda));
    if (status) params.set("status", status);
    if (check) params.set("check", "1");
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `/admin/participants${s ? `?${s}` : ""}`;
  };

  return (
    <div>
      <PageHeader
        title="Participants"
        description="The registry of women in the programme."
        actions={
          <>
            <Link href="/admin/participants/import" className={btn.secondary}>
              Import CSV
            </Link>
            <Link href="/admin/participants/new" className={btn.primary}>
              Add participant
            </Link>
          </>
        }
      />

      {sp.deleted && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Participant deleted.</p>}

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/participants">
        <input name="q" defaultValue={q} placeholder="Search name, code, Fayda, phone, kebele…" className={`${inputClass} max-w-sm`} />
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
        <label className="flex items-center gap-2 px-1 text-sm text-neutral-700">
          <input type="checkbox" name="check" value="1" defaultChecked={check} className="h-4 w-4 accent-[var(--bloomGreen)]" />
          Only &ldquo;to check&rdquo;
        </label>
        <button className={btn.secondary}>Filter</button>
        {(q || wereda || status || check) && (
          <Link href="/admin/participants" className={`${btn.link} self-center`}>
            Clear
          </Link>
        )}
      </form>

      <p className="mb-2 text-sm text-neutral-600">{total.toLocaleString()} participant(s)</p>

      {participants.length === 0 ? (
        <EmptyState>
          {total === 0 && !q && !wereda && !status && !check ? (
            <>
              No participants yet.{" "}
              <Link className={btn.link} href="/admin/participants/import">
                Import a CSV
              </Link>{" "}
              or{" "}
              <Link className={btn.link} href="/admin/participants/new">
                add one
              </Link>
              .
            </>
          ) : (
            "No participants match these filters."
          )}
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <th className={th}>Code</th>
              <th className={th}>Name</th>
              <th className={th}>Fayda ID</th>
              <th className={th}>Phone</th>
              <th className={th}>Household</th>
              <th className={th}>Wereda / Kebele</th>
              <th className={th}>Status</th>
              <th className={th}>Enterprise</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className={td}>
                  <Link href={`/admin/participants/${p.id}`} className={btn.link}>
                    {p.participantCode}
                  </Link>
                </td>
                <td className={`${td} font-medium`}>
                  {[p.firstName, p.fatherName, p.grandfatherName].filter(Boolean).join(" ")}
                  {p.dataIssues.length > 0 && (
                    <span className="ml-2" title={p.dataIssues.join("\n")}>
                      <Badge tone="amber">{p.dataIssues.length} to check</Badge>
                    </span>
                  )}
                </td>
                <td className={td}>{p.faydaId ?? <Badge tone="amber">missing</Badge>}</td>
                <td className={td}>
                  {p.phone ?? (p.phoneAsListed ? <Badge tone="amber">{p.phoneAsListed}?</Badge> : <Badge tone="amber">missing</Badge>)}
                </td>
                <td className={td}>{p.householdSize ?? "—"}</td>
                <td className={td}>
                  {p.wereda.name}
                  {p.kebele && <span className="text-neutral-500"> · {p.kebele}</span>}
                </td>
                <td className={td}>
                  <StatusBadge status={p.status} />
                </td>
                <td className={td}>
                  {p.membership ? (
                    <Link href={`/admin/enterprises/${p.membership.enterprise.id}`} className={btn.link}>
                      {p.membership.enterprise.enterpriseCode}
                    </Link>
                  ) : (
                    "—"
                  )}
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
