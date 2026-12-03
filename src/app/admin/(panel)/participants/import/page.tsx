import { requireAdmin } from "@/lib/admin/session";
import { Card, PageHeader, btn } from "@/components/admin/ui";
import { ImportForm } from "./ImportForm";

export default async function ImportPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Import participants" description="Upload the registration list as a CSV file." />
      <Card className="mb-6">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-700">
          <li>
            {/* File download from a route handler, not a page: a plain <a> is correct here. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/admin/participants/template" download className={btn.link}>
              Download the CSV template
            </a>{" "}
            and fill one row per woman. From Excel, use <em>File → Save As → CSV UTF-8</em>.
          </li>
          <li>
            Required columns: <code>first_name</code>, <code>father_name</code>, <code>wereda</code> (Tello or Anderacha).
            Optional: <code>grandfather_name</code>, <code>fayda_id</code>, <code>phone</code>, <code>household_size</code>,{" "}
            <code>date_of_birth</code> (YYYY-MM-DD), <code>kebele</code>.
          </li>
          <li>Phones like 0911234567 are converted to +251911234567. Fayda FANs must be 16 digits.</li>
          <li>The file is checked first. If any row has a problem, nothing is imported and each problem row is listed.</li>
        </ol>
      </Card>
      <Card>
        <ImportForm />
      </Card>
    </div>
  );
}
