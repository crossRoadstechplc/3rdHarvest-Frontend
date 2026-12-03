import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { Card, EmptyState, PageHeader, btn } from "@/components/admin/ui";
import { NewEnterpriseForm } from "../forms";
import { createEnterprise } from "../actions";
import { getCandidates } from "../candidates";

export default async function NewEnterprisePage() {
  await requireAdmin();
  const candidates = await getCandidates();
  return (
    <div className="max-w-5xl">
      <PageHeader
        title="Form an enterprise"
        description="Pick a wereda, then choose the coordinator, lead technician and technician from women not yet in an enterprise. The code (BLM-E-001…) is assigned automatically."
      />
      {candidates.length === 0 ? (
        <EmptyState>
          There are no registered women waiting to be grouped.{" "}
          <Link href="/admin/participants/import" className={btn.link}>
            Import participants
          </Link>{" "}
          first.
        </EmptyState>
      ) : (
        <Card>
          <NewEnterpriseForm action={createEnterprise} candidates={candidates} />
        </Card>
      )}
    </div>
  );
}
