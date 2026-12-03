import Image from "next/image";
import { Check, Cog, Leaf, Sun } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";
import { cn } from "@/lib/utils";

const parts = [
  {
    id: "bloom-solar",
    icon: Sun,
    tone: "bg-gold/20 text-gold-deep",
    title: "Solar Power System",
    image: "/bloom-unit1.png",
    alt: "Solar panels powering the Bloom Unit in an Ethiopian coffee community",
    fit: "object-cover",
    body: "A reliable renewable energy source powering the entire Bloom Unit, ensuring uninterrupted coffee processing and household electricity free of the grid or costly diesel generators",
    points: [
      "Solar clean energy dedicated to coffee processing and household needs.",
      "Reduces operating costs and eliminates fuel price volatility.",
      "Enables evening lighting and phone charging for Bloom Teams and families.",
      "Cuts carbon emissions and aligns with national clean-energy goals.",
    ],
  },
  {
    id: "bloom-pulper",
    icon: Cog,
    tone: "bg-brown/12 text-brown",
    title: "Motorized Coffee Pulper",
    image: "/bloom-unit3.png",
    alt: "Motorized coffee pulper in operation at a Bloom Unit site",
    fit: "object-cover",
    body: "A modern pulping machine that reduces labor by over 70%, improves coffee quality, and unlocks access to washed-coffee markets, increasing earnings for Bloom Teams.",
    points: [
      "Reduces women’s physical workload by more than 70% compared to hand pulping.",
      "Processes significantly more volume in less time, especially during peak harvest.",
      "Improves consistency of pulping and reduces defects, increasing coffee quality.",
      "Enables women to offer pulping as a paid service to neighboring farmers.",
    ],
  },
  {
    id: "bloom-biogas",
    icon: Leaf,
    tone: "bg-mint text-forest",
    title: "Biogas Waste-to-Energy System",
    image: "/bloom-unit2.png",
    alt: "Biogas digester tank and waste-to-energy system connected to a Bloom Unit",
    fit: "object-contain p-6",
    body: "An eco-friendly system that turns coffee pulp waste into biogas for clean cooking, reducing deforestation, protecting women’s health, and creating a unique and pioneering exercise in circular energy cycle.",
    points: [
      "Uses coffee pulp, a by-product of pulping, as feedstock for biogas.",
      "Replaces firewood and charcoal, reducing deforestation and smoke exposure.",
      "Provides reliable, smokeless cooking energy for Bloom Teams and their families.",
      "Demonstrates a replicable model for climate-smart rural infrastructure.",
    ],
  },
];

export const BloomUnit = () => {
  return (
    <section id="bloom-unit" className="section-pad bg-background">
      <div className="container-bloom">
        <SectionHeader title="The BLOOM Unit" align="center">
          An integrated, women-centered technology package combining solar power, modernized coffee pulping, and biogas
          waste conversion, unlocking higher incomes and sustainable rural livelihoods in Ethiopia’s coffee highlands.
        </SectionHeader>

        <div className="mt-16 space-y-20 lg:mt-24 lg:space-y-28">
          {parts.map((p, i) => {
            const Icon = p.icon;
            const flip = i % 2 === 1;
            return (
              <article id={p.id} key={p.id} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-sand",
                    flip && "lg:order-2",
                  )}
                >
                  <Image
                    src={p.image}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className={cn(p.fit, "transition-transform duration-700 hover:scale-[1.03]")}
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-forest-deep/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    0{i + 1} · {p.title}
                  </span>
                </div>

                <div className={cn(flip && "lg:order-1")}>
                  <div className={`icon-tile ${p.tone}`}>
                    <Icon className="size-6" />
                  </div>
                  <h3 className="mt-5 text-3xl font-semibold text-forest md:text-4xl">{p.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{p.body}</p>
                  <ul className="mt-6 space-y-3">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-foreground/85">
                        <Check className="mt-1 size-4 shrink-0 text-leaf" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
