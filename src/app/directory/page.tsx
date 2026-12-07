import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CountUp } from "@/components/site/CountUp";
import { getPublicUnits } from "@/lib/directory";
import { UnitsExplorer } from "./UnitsExplorer";

// Admin edits should show up straight away.
export const dynamic = "force-dynamic";

const description =
  "Explore every Bloom Unit across Tello and Anderacha weredas in Sheka Zone, Ethiopia: where each solar-powered coffee processing unit is, its status, and how much coffee it handles.";

export const metadata: Metadata = {
  title: "Bloom Unit Map",
  description,
  alternates: { canonical: "/directory" },
  openGraph: { url: "/directory", title: "Bloom Unit Map | Project BLOOM", description },
  twitter: { card: "summary_large_image", title: "Bloom Unit Map | Project BLOOM", description },
};

const fmt = new Intl.NumberFormat("en-US");

export default async function DirectoryPage() {
  const units = await getPublicUnits();

  const working = units.filter((u) => u.status === "operational" || u.status === "installed").length;
  const latestYear = Math.max(0, ...units.flatMap((u) => u.coffee.map((c) => c.year)));
  const kg = units.reduce((t, u) => t + (u.coffee.find((c) => c.year === latestYear)?.kg ?? 0), 0);
  const women = units.reduce((t, u) => t + u.members, 0);

  const stats = [
    { value: fmt.format(units.length), label: "Bloom Units" },
    { value: fmt.format(working), label: "Installed & running" },
    { value: fmt.format(women), label: "Women in Bloom Teams" },
    { value: `${fmt.format(Math.round(kg / 1000))} t`, label: `Coffee processed${latestYear ? ` in ${latestYear}` : ""}` },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden bg-forest-deep pb-14 pt-28 text-white lg:pt-36">
        <div className="grain absolute inset-0 opacity-70" aria-hidden />
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-leaf/30 blur-3xl" aria-hidden />
        <div className="container-bloom relative">
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] md:text-6xl">
            Every Bloom Unit across Tello and Anderacha
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Each point is a solar-powered coffee processing unit run by a team of three women. Hover over a unit, or
            tap it, to see its team, where it is and how much coffee it handles.
          </p>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-forest-deep/80 p-5 lg:p-6">
                <dt className="text-sm text-white/60">{s.label}</dt>
                <dd className="mt-1 font-serif text-3xl font-semibold text-white lg:text-4xl">
                  <CountUp value={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-bloom py-10 lg:py-14">
        {units.length === 0 ? (
          <p className="card-bloom p-10 text-center text-muted-foreground">No Bloom Units have been registered yet.</p>
        ) : (
          <UnitsExplorer units={units} />
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
