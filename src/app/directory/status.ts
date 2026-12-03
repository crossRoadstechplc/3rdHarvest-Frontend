import type { PublicUnit } from "@/lib/directory";

export type Status = PublicUnit["status"];

export const STATUS: Record<Status, { label: string; color: string; onMap: boolean }> = {
  operational: { label: "Operational", color: "#2f7d4f", onMap: true },
  installed: { label: "Installed", color: "#c9962f", onMap: true },
  faulty: { label: "Needs repair", color: "#c2410c", onMap: true },
  decommissioned: { label: "Decommissioned", color: "#8b8f8c", onMap: true },
  pending: { label: "Awaiting installation", color: "#94a3b8", onMap: false },
};

export const STATUS_ORDER: Status[] = ["operational", "installed", "faulty", "decommissioned", "pending"];

export const kgFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
