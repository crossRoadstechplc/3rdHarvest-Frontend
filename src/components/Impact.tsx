import Image from "next/image";
import { Clock, TrendingUp, Users } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";
import { CountUp } from "@/components/site/CountUp";

const metrics = [
  {
    icon: TrendingUp,
    value: "30 to 40%",
    label: "Income Increase",
    description: "Average increase in earnings for women after adopting the BLOOM Unit.",
  },
  {
    icon: Clock,
    value: "2+ hours",
    label: "Time Saved Daily",
    description: "Reduced time spent on firewood collection and manual processing.",
  },
  {
    icon: Users,
    value: "7,000+",
    label: "Secondary Beneficiaries",
    description:
      "Family members, neighbors, and local producers reached through shared training, cleaner energy access, and improved market linkages.",
  },
];

const beyond = [
  {
    value: "100%",
    text: "Firewood replaced by clean biogas in participating households, reducing smoke-related health risks and lowering deforestation pressure.",
  },
  {
    value: "15 to 20%",
    text: "Improvement in coffee quality through modern pulping and better fermentation control, enabling access to higher-paying specialty buyers.",
  },
];

export const Impact = () => {
  return (
    <section id="impact" className="section-pad bg-background">
      <div className="container-bloom">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <SectionHeader title="Transformative Impact" />
          <p className="text-lg leading-relaxed text-muted-foreground">
            BLOOM creates measurable economic, social, and environmental change, unlocking new opportunities for women,
            improving coffee quality, and strengthening community resilience in participating communities of Ethiopia’s
            coffee heartland.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative min-h-[24rem] overflow-hidden rounded-[1.75rem]">
            <Image
              src="/impact.webp"
              alt="Women processing coffee using Bloom Unit technology"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-4">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="card-bloom flex items-start gap-5 p-6">
                  <div className="icon-tile bg-gold/20 text-gold-deep">
                    <Icon className="size-6" />
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-semibold text-forest">
                      <CountUp value={m.value} />
                    </p>
                    <p className="mt-1 font-semibold text-forest">{m.label}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{m.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[1.75rem] bg-forest-deep p-8 text-white md:p-12">
          <div className="grain absolute inset-0 opacity-70" aria-hidden />
          <div className="absolute -right-20 -top-20 size-80 rounded-full bg-gold/15 blur-3xl" aria-hidden />
          <div className="relative">
            <h3 className="text-3xl font-semibold">Beyond the Numbers</h3>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {beyond.map((b) => (
                <div key={b.value} className="border-t border-white/15 pt-6">
                  <p className="font-serif text-5xl font-semibold text-gold">
                    <CountUp value={b.value} />
                  </p>
                  <p className="mt-4 leading-relaxed text-white/75">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
