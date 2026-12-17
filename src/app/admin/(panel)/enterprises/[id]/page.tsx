import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { ROLES } from "@/lib/admin/validation";
import { Badge, Card, CardTitle, PageHeader, StatusBadge, Table, btn, td, th } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { AddMemberForm, CoffeeForm, EnterpriseDetailsForm, MemberRoleForm, UnitForm } from "../forms";
import { addMember, deleteCoffee, deleteEnterprise, removeMember, saveCoffee, saveUnit, setMemberRole, updateEnterprise } from "../actions";
import { getCandidates } from "../candidates";

export default async function EnterprisePage(props: PageProps<"/admin/enterprises/[id]">) {
  await requireAdmin();
  const { id: idParam } = await props.params;
  const sp = await props.searchParams;
  const id = Number(idParam);
  if (!Number.isInteger(id)) notFound();

  const e = await db.enterprise.findUnique({
    where: { id },
    include: {
      wereda: true,
      members: { include: { participant: true } },
      bloomUnit: true,
      coffeeProduction: { orderBy: { year: "desc" } },
    },
  });
  if (!e) notFound();

  const takenRoles = e.members.flatMap((m) => (m.role ? [m.role] : []));
  const emptyRoles = ROLES.map((r) => r.value).filter((r) => !takenRoles.includes(r));
  const roleOrder = (r: string | null) => (r ? ROLES.findIndex((x) => x.value === r) : ROLES.length);
  const members = [...e.members].sort(
    (a, b) => roleOrder(a.role) - roleOrder(b.role) || a.participant.participantCode.localeCompare(b.participant.participantCode),
  );
  const candidates = e.members.length < 3 ? await getCandidates(e.weredaId) : [];
  const unit = e.bloomUnit;

  return (
    <div className="max-w-5xl">
      <PageHeader
        title={`${e.enterpriseCode}${e.name ? ` – ${e.name}` : ""}`}
        description={`${e.wereda.name}${e.kebele ? ` · ${e.kebele}` : ""}${e.formedAt ? ` · formed ${e.formedAt.toISOString().slice(0, 10)}` : ""}`}
        actions={
          <>
            <StatusBadge status={e.status} />
            <Link href="/admin/enterprises" className={btn.secondary}>
              All enterprises
            </Link>
          </>
        }
      />
      {sp.created && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Enterprise created.</p>}
      {sp.error === "unit-installed" && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          This enterprise has an installed Bloom Unit, so it can&apos;t be deleted. Set it to inactive instead.
        </p>
      )}

      <div className="grid gap-6">
        {/* 1. Team members */}
        <Card>
          <CardTitle>Team members ({e.members.length} / 3)</CardTitle>
          <Table>
            <thead>
              <tr>
                <th className={th}>Role</th>
                <th className={th}>Name</th>
                <th className={th}>Fayda ID</th>
                <th className={th}>Phone</th>
                <th className={th}>Household</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const p = m.participant;
                return (
                  <tr key={p.id}>
                    <td className={td}>
                      <MemberRoleForm action={setMemberRole.bind(null, e.id, p.id)} role={m.role} taken={takenRoles} />
                    </td>
                    <td className={td}>
                      <Link href={`/admin/participants/${p.id}`} className={btn.link}>
                        {[p.firstName, p.fatherName, p.grandfatherName].filter(Boolean).join(" ")}
                      </Link>
                      <span className="ml-2 text-xs text-neutral-500">{p.participantCode}</span>
                      {p.dataIssues.length > 0 && (
                        <span className="ml-2">
                          <Badge tone="amber">{p.dataIssues.length} to check</Badge>
                        </span>
                      )}
                    </td>
                    <td className={td}>{p.faydaId ?? "—"}</td>
                    <td className={td}>{p.phone ?? (p.phoneAsListed ? <span className="text-amber-700">{p.phoneAsListed}?</span> : "—")}</td>
                    <td className={td}>{p.householdSize ?? "—"}</td>
                    <td className={`${td} text-right`}>
                      <form action={removeMember.bind(null, e.id, p.id)}>
                        <ConfirmButton message={`Remove ${p.firstName} from this enterprise? She goes back to the ungrouped list.`}>Remove</ConfirmButton>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {Array.from({ length: Math.max(0, 3 - members.length) }, (_, i) => (
                <tr key={`empty-${i}`}>
                  <td className={`${td} text-neutral-500`} colSpan={6}>
                    Empty place
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {members.some((m) => !m.role) && (
            <p className="mt-3 text-sm text-neutral-600">Choose a role for each woman: coordinator, lead technician and technician.</p>
          )}
          {members.length < 3 && (
            <div className="mt-5 border-t border-neutral-100 pt-5">
              <h3 className="mb-3 text-base">Add a member</h3>
              <AddMemberForm action={addMember.bind(null, e.id)} roles={emptyRoles} candidates={candidates} />
            </div>
          )}
        </Card>

        {/* 2. Bloom Unit */}
        <Card>
          <CardTitle>
            Bloom Unit {unit && <span className="ml-2 text-sm font-normal text-neutral-500">{unit.unitCode}</span>}
          </CardTitle>
          {!unit && (
            <p className="mb-4 text-sm text-neutral-600">
              No unit recorded yet. Save as <em>pending</em> to reserve a unit code, then add the location when it&apos;s installed.
            </p>
          )}
          <UnitForm
            action={saveUnit.bind(null, e.id)}
            initial={{
              siteName: unit?.siteName ?? "",
              latitude: unit?.latitude?.toString() ?? "",
              longitude: unit?.longitude?.toString() ?? "",
              installedAt: unit?.installedAt ? unit.installedAt.toISOString().slice(0, 10) : "",
              status: unit?.status ?? "pending",
            }}
          />
          {unit?.latitude && unit.longitude && (
            <p className="mt-3 text-sm">
              <a
                className={btn.link}
                target="_blank"
                rel="noreferrer"
                href={`https://www.openstreetmap.org/?mlat=${unit.latitude}&mlon=${unit.longitude}#map=15/${unit.latitude}/${unit.longitude}`}
              >
                View location on map ↗
              </a>
            </p>
          )}
        </Card>

        {/* 3. Coffee */}
        <Card>
          <CardTitle>Coffee quantity (kg / year)</CardTitle>
          {e.coffeeProduction.length > 0 && (
            <div className="mb-5">
              <Table>
                <thead>
                  <tr>
                    <th className={th}>Year</th>
                    <th className={th}>Kg</th>
                    <th className={th}>Notes</th>
                    <th className={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {e.coffeeProduction.map((c) => (
                    <tr key={c.year}>
                      <td className={td}>{c.year}</td>
                      <td className={`${td} tabular-nums`}>{Number(c.quantityKg).toLocaleString()}</td>
                      <td className={td}>{c.notes ?? "—"}</td>
                      <td className={`${td} text-right`}>
                        <form action={deleteCoffee.bind(null, e.id, c.year)}>
                          <ConfirmButton message={`Delete the ${c.year} coffee figure?`}>Delete</ConfirmButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
          <CoffeeForm action={saveCoffee.bind(null, e.id)} />
        </Card>

        {/* 4. Details */}
        <Card>
          <CardTitle>Details</CardTitle>
          <EnterpriseDetailsForm
            action={updateEnterprise.bind(null, e.id)}
            initial={{ name: e.name ?? "", kebele: e.kebele ?? "", status: e.status }}
          />
          <div className="mt-6 border-t border-neutral-100 pt-4">
            <form action={deleteEnterprise.bind(null, e.id)}>
              <ConfirmButton message={`Delete ${e.enterpriseCode}? Its members return to the ungrouped list and its coffee records are removed.`}>
                Delete enterprise
              </ConfirmButton>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
