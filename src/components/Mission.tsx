import { Eye, Target } from "lucide-react";

const items = [
  {
    icon: Target,
    title: "Our Mission",
    body: "To equip young women and youth in coffee-growing regions with the clean energy, modern mechanized processing equipment, and practical skills needed to increase their income, reduce daily labor burdens in collecting firewood, and become leaders in a more equitable, sustainable coffee value chain.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    body: "A future where young women and youth in the coffee sector are recognized as skilled entrepreneurs, leading modern, energy-efficient processing enterprises, earning fair and stable incomes, and shaping resilient communities that produce exceptional, sustainable coffee.",
  },
];

export const Mission = () => {
  return (
    <section id="mission" className="relative overflow-hidden bg-forest text-white">
      <div className="grain absolute inset-0 opacity-60" aria-hidden />
      <div className="absolute -left-32 top-0 size-[28rem] rounded-full bg-leaf/25 blur-3xl" aria-hidden />
      <div className="container-bloom section-pad relative">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <div key={it.title} className="border-t border-white/15 pt-8">
                <div className="flex items-center gap-3">
                  <div className="icon-tile bg-gold/15 text-gold">
                    <Icon className="size-6" />
                  </div>
                  <h2 className="text-3xl font-semibold">{it.title}</h2>
                </div>
                <p className="mt-6 font-serif text-xl leading-relaxed text-white/85 md:text-[1.4rem]">{it.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
