import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { logout } from "../login/actions";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: "Admin | Project BLOOM", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-[var(--bloomGreen)] text-white">
        <div className="mx-auto flex max-w-[100rem] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 md:px-8">
          <Link href="/admin" className="flex items-center gap-2">
            <img src="/logo-white.png" alt="Project BLOOM" className="h-7 w-auto" />
            <span className="rounded bg-white/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">Admin</span>
          </Link>
          <AdminNav />
          <div className="ml-auto flex items-center gap-3 text-sm">
            <Link href="/" className="text-white/80 hover:text-white">
              View site
            </Link>
            <form action={logout}>
              <button className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[100rem] px-4 py-8 md:px-8">{children}</main>
    </div>
  );
}
