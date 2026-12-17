"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Map, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#about", label: "About" },
  { href: "/#bloom-unit", label: "Bloom Unit" },
  { href: "/#teams", label: "Teams" },
  { href: "/#impact", label: "Impact" },
  { href: "/#pcw", label: "PCW" },
  { href: "/#partners", label: "Partners" },
  { href: "/gallery", label: "Gallery" },
];

/**
 * `overlay`: sits transparently over a full-bleed hero until the page scrolls.
 */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !overlay || scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[1000] transition-[background-color,box-shadow,backdrop-filter] duration-300",
        solid ? "bg-forest-deep/95 shadow-[0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="container-bloom flex h-16 items-center justify-between lg:h-[4.5rem]">
        <Link href="/" className="shrink-0" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.png" alt="Project BLOOM" className="h-8 w-auto lg:h-9" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/directory"
            className={cn(
              "ml-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors",
              pathname === "/directory"
                ? "bg-white text-forest"
                : "bg-gold text-coffee hover:bg-[#e0b96c]",
            )}
          >
            <Map className="size-4" /> Unit Map
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="grid size-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-[max-height] duration-300 lg:hidden",
          open ? "max-h-[32rem]" : "max-h-0",
        )}
      >
        <nav className="container-bloom flex flex-col gap-1 pb-6 pt-2" aria-label="Main mobile">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-lg text-white/85 hover:bg-white/10 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/directory"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-lg font-semibold text-coffee"
          >
            <Map className="size-5" /> Bloom Unit Map
          </Link>
        </nav>
      </div>
    </header>
  );
}
