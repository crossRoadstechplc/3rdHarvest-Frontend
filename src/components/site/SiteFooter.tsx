import Link from "next/link";

const explore = [
  { href: "/#about", label: "About the project" },
  { href: "/#bloom-unit", label: "The Bloom Unit" },
  { href: "/#teams", label: "Bloom Teams" },
  { href: "/#impact", label: "Our impact" },
];
const more = [
  { href: "/#pcw", label: "PCW label" },
  { href: "/#partners", label: "Partners" },
  { href: "/directory", label: "Bloom Unit map" },
  { href: "/gallery", label: "Gallery" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-coffee text-white">
      <div className="grain absolute inset-0 opacity-60" aria-hidden />
      <div className="container-bloom relative py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-white.png" alt="Project BLOOM" className="h-10 w-auto" />
            <p className="mt-6 max-w-sm leading-relaxed text-white/70">
              Empowering young women in Ethiopia’s coffee highlands through clean-energy technology, practical
              training, and sustainable market connections that build long-term prosperity.
            </p>
          </div>
          <FooterList title="Explore" links={explore} />
          <FooterList title="More" links={more} />
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Project BLOOM. All rights reserved.</p>
          <p>Sheka Zone · South West Ethiopia</p>
        </div>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold">{title}</h3>
      <ul className="mt-4 space-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block py-1.5 text-white/75 transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
