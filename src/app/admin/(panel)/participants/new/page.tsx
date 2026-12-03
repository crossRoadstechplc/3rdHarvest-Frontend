import { requireAdmin } from "@/lib/admin/session";
import { Card, PageHeader } from "@/components/admin/ui";
import { ParticipantForm } from "../ParticipantForm";
import { createParticipant } from "../actions";

export default async function NewParticipantPage(props: PageProps<"/admin/participants/new">) {
  await requireAdmin();
  const sp = await props.searchParams;
  return (
    <div className="max-w-4xl">
      <PageHeader title="Add participant" description="A participant code (BLM-P-0001…) is assigned automatically." />
      {sp.added && (
        <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Saved. Add the next participant below.</p>
      )}
      <Card>
        <ParticipantForm action={createParticipant} mode="create" />
      </Card>
    </div>
  );
}
