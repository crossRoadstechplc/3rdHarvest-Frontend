import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/session";
import { ROLES } from "@/lib/admin/validation";
import { Card, CardTitle, PageHeader, StatusBadge, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { ParticipantForm } from "../ParticipantForm";
import { deleteParticipant, setParticipantWithdrawn, updateParticipant } from "../actions";

export default async function ParticipantPage(props: PageProps<"/admin/participants/[id]">) {
  await requireAdmin();
  const { id: idParam } = await props.params;
  const sp = await props.searchParams;
  const id = Number(idParam);
  if (!Number.isInteger(id)) notFound();

  const p = await db.participant.findUnique({
    where: { id },
    include: { wereda: true, membership: { include: { enterprise: true } } },
  });
  if (!p) notFound();

  const fullName = [p.firstName, p.fatherName, p.grandfatherName].filter(Boolean).join(" ");
  const update = updateParticipant.bind(null, p.id);
  const withdraw = setParticipantWithdrawn.bind(null, p.id, p.status !== "withdrawn");
  const remove = deleteParticipant.bind(null, p.id);

  return (
    <div className="max-w-4xl">
      <PageHeader title={fullName} description={`${p.participantCode} · ${p.wereda.name}`} actions={<StatusBadge status={p.status} />} />
      {sp.saved && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Participant saved.</p>}

      <div className="grid gap-6">
        <Card>
          <ParticipantForm
            action={update}
            mode="edit"
            initial={{
              firstName: p.firstName,
              fatherName: p.fatherName,
              grandfatherName: p.grandfatherName ?? "",
              faydaId: p.faydaId ?? "",
              phone: p.phone ? p.phone.replace(/^\+251/, "0") : "",
              householdSize: p.householdSize?.toString() ?? "",
              dateOfBirth: p.dateOfBirth ? p.dateOfBirth.toISOString().slice(0, 10) : "",
              weredaId: String(p.weredaId),
              kebele: p.kebele ?? "",
            }}
          />
        </Card>

        <Card>
          <CardTitle>Enterprise</CardTitle>
          {p.membership ? (
            <p className="text-sm text-neutral-700">
              {ROLES.find((r) => r.value === p.membership!.role)?.label} in{" "}
              <Link href={`/admin/enterprises/${p.membership.enterprise.id}`} className={btn.link}>
                {p.membership.enterprise.enterpriseCode}
                {p.membership.enterprise.name ? ` – ${p.membership.enterprise.name}` : ""}
              </Link>
              . To withdraw or delete her, first remove her from that enterprise.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-neutral-700">Not in an enterprise yet.</p>
              <form action={withdraw}>
                <ConfirmButton
                  className={btn.secondary}
                  message={p.status === "withdrawn" ? "Reinstate this participant?" : "Mark this participant as withdrawn from the programme?"}
                >
                  {p.status === "withdrawn" ? "Reinstate" : "Mark withdrawn"}
                </ConfirmButton>
              </form>
              <form action={remove}>
                <ConfirmButton message={`Permanently delete ${fullName}? This cannot be undone.`}>Delete</ConfirmButton>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
