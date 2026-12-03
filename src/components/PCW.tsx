import Image from "next/image";
import { MapPin, Shield, TrendingUp } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";

const benefits = [
  {
    icon: TrendingUp,
    title: "Fair Pricing",
    body: "Transparent, direct-trade relationships ensure women a fair value for a dignified life, higher than the industry average.",
  },
  {
    icon: Shield,
    title: "Quality Certification",
    body: "PCW coffee is verified as sustainably produced, specialty-grade, and processed using Bloom Unit clean-energy technology.",
  },
  {
    icon: MapPin,
    title: "Full Traceability",
    body: "Buyers can trace every lot back to the exact Bloom Team, reinforcing transparency and rewarding women-led excellence.",
  },
];

export const PCW = () => {
  return (
    <section id="pcw" className="section-pad bg-sand/60">
      <div className="container-bloom">
        <SectionHeader title="Proud Coffee Women Market Linkage">
          PCW is rural women-led coffee label connecting BLOOM Teams directly with specialty buyers who value quality,
          ethics, and full traceability.
        </SectionHeader>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-coffee p-8 text-white md:p-10">
            <div className="grain absolute inset-0 opacity-70" aria-hidden />
            <div className="absolute -left-16 -top-16 size-72 rounded-full bg-gold/20 blur-3xl" aria-hidden />
            <div className="relative">
              <div className="relative mx-auto aspect-square w-52 overflow-hidden rounded-2xl bg-white shadow-[0_0_60px_rgba(212,168,88,0.3)]">
                <Image src="/pcw.jpg" alt="Proud Coffee Women (PCW) label" fill sizes="208px" className="object-contain" />
              </div>
              <p className="mt-8 leading-relaxed text-white/80">
                The Proud Coffee Women (PCW) label elevates BLOOM Team coffee to the global specialty market, ensuring
                buyers can identify, support, and celebrate women-led, sustainably produced Ethiopian coffee.
              </p>
              <p className="mt-4 leading-relaxed text-white/80">
                PCW guarantees premium quality, ethical sourcing, and fair returns, empowering women farmers to capture a
                greater share of the coffee value chain.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="card-bloom flex items-start gap-5 p-6">
                  <div className="icon-tile bg-forest text-gold">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-forest">{b.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{b.body}</p>
                  </div>
                </div>
              );
            })}
            <div className="flex-1 rounded-[1.25rem] border border-gold/40 bg-gold/10 p-6">
              <h3 className="text-xl font-semibold text-forest">Market Impact</h3>
              <p className="mt-2 leading-relaxed text-foreground/80">
                PCW creates a bridge between empowered rural women producers and global buyers, proving that exceptional
                quality, ethical sourcing, and real social impact can thrive together.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
