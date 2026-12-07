import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Eye, Settings2, ShieldCheck, Sprout } from "lucide-react";
import { isAdmin } from "@/lib/admin/session";
import { getSiteStatus } from "@/lib/maintenance";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `Under construction | ${SITE.name}` },
  description: "Project BLOOM's website is being updated and will be back shortly.",
  robots: { index: false, follow: false },
};

// Visitors are sent here by src/proxy.ts while maintenance mode is on.
export default async function MaintenancePage() {
  await connection();
  const [{ maintenance, message }, admin] = await Promise.all([getSiteStatus(), isAdmin()]);

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-forest-deep text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-gold/10 blur-3xl"
      />
      <header className="container-bloom relative py-8">
        <img src="/logo-white.png" alt={SITE.name} className="h-9 w-auto md:h-10" />
      </header>

      <main className="container-bloom relative flex flex-1 flex-col justify-center pb-24 pt-8">
        <span className="mb-8 grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
          <Sprout className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="max-w-3xl text-[2.4rem] leading-[1.1] sm:text-5xl md:text-6xl">
          We’re tending to the site.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
          Project BLOOM’s website is under construction while we make some updates. Please check back
          soon.
        </p>
        {message && (
          <p className="mt-6 max-w-xl whitespace-pre-line border-l-2 border-gold pl-4 text-base leading-relaxed text-white/90">
            {message}
          </p>
        )}

        {admin && (
          <div className="mt-12 max-w-xl rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
            <p className="flex items-center gap-2 text-sm font-semibold text-gold">
              <ShieldCheck className="h-4 w-4" aria-hidden />
              Signed in as admin
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              {maintenance
                ? "This is what visitors see right now. You can look at the site behind it while you work on it; nobody else can."
                : "Preview only: maintenance mode is off, so visitors see the full site."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {maintenance && (
                <a
                  href="/maintenance?view=site"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-coffee hover:bg-[#e0b96c]"
                >
                  <Eye className="h-4 w-4" aria-hidden />
                  View the site
                </a>
              )}
              <Link
                href="/admin/site"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold hover:bg-white/10"
              >
                <Settings2 className="h-4 w-4" aria-hidden />
                Site status
              </Link>
            </div>
          </div>
        )}
      </main>

      <footer className="container-bloom relative border-t border-white/10 py-6 text-sm text-white/50">
        {SITE.tagline}
      </footer>
    </div>
  );
}
