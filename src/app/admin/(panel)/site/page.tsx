import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { getSiteStatus } from "@/lib/maintenance";
import { PageHeader } from "@/components/admin/ui";
import { SiteStatusForm } from "./SiteStatusForm";

export const metadata: Metadata = { title: "Site status" };

export default async function SiteStatusPage() {
  await requireAdmin();
  const status = await getSiteStatus({ fresh: true });
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Site status"
        description="Take the public site offline while you work on it. The admin area always stays open."
      />
      <SiteStatusForm status={status} />
    </div>
  );
}
