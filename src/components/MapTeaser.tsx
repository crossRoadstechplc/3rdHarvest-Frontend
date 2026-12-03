import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

/** Home-page call-out linking to the public Bloom Unit map. */
export const MapTeaser = () => {
  return (
    <section className="bg-background pb-4">
      <div className="container-bloom">
        <Link
          href="/directory"
          className="group relative flex flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-forest-deep p-8 text-white md:flex-row md:items-center md:justify-between md:p-12"
        >
          <div className="grain absolute inset-0 opacity-70" aria-hidden />
          {/* dotted "map" decoration */}
          <div
            className="absolute -right-10 top-1/2 h-64 w-96 -translate-y-1/2 opacity-40 [background-image:radial-gradient(circle,#d4a858_2.5px,transparent_3px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]"
            aria-hidden
          />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-semibold md:text-4xl">See every Bloom Unit across Tello and Anderacha</h2>
            <p className="mt-3 text-white/70">
              Explore where each unit is installed, its team, and how much coffee it processes.
            </p>
          </div>
          <span className="relative inline-flex items-center gap-2 self-start rounded-full bg-gold px-6 py-3 font-semibold text-coffee transition-colors group-hover:bg-[#e0b96c] md:self-auto">
            <MapPin className="size-4" /> Open the map
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </section>
  );
};
