"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/participants", label: "Participants" },
  { href: "/admin/enterprises", label: "Enterprises" },
  { href: "/admin/site", label: "Site status" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 text-sm">
      {links.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn("rounded-lg px-3 py-1.5", active ? "bg-white/20 font-semibold" : "text-white/80 hover:bg-white/10 hover:text-white")}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
