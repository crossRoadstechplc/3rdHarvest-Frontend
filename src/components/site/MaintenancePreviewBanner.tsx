"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Construction } from "lucide-react";
import { SITE_PREVIEW_COOKIE } from "@/lib/site-preview";

const noop = () => () => {};
const hasPreviewCookie = () => document.cookie.split("; ").includes(`${SITE_PREVIEW_COOKIE}=1`);

/**
 * Shown to a signed-in admin who chose "View the site" while maintenance mode
 * is on, so it's always clear that visitors are seeing the maintenance page.
 */
export function MaintenancePreviewBanner() {
  const pathname = usePathname();
  const previewing = useSyncExternalStore(noop, hasPreviewCookie, () => false);
  if (!previewing || pathname.startsWith("/admin") || pathname === "/maintenance") return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-3 z-[1000] mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-amber-500 px-4 py-3 text-sm text-coffee shadow-xl ring-1 ring-black/10 sm:inset-x-6"
    >
      <span className="flex items-center gap-2 font-semibold">
        <Construction className="h-4 w-4 shrink-0" aria-hidden />
        Maintenance mode is on. Only admins can see this site.
      </span>
      <span className="ml-auto flex gap-2">
        <a
          href="/maintenance?view=maintenance"
          className="rounded-full bg-coffee px-3 py-1.5 font-semibold text-white hover:bg-coffee/85"
        >
          Show maintenance page
        </a>
        <a href="/admin/site" className="rounded-full px-3 py-1.5 font-semibold underline-offset-2 hover:underline">
          Site status
        </a>
      </span>
    </div>
  );
}
