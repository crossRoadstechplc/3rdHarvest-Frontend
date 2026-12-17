import Link from "next/link";
import { ArrowRight, Images, Sprout, Users, Zap } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";

const pillars = [
  {
    icon: Sprout,
    tone: "bg-mint text-forest",
    title: "Smallholder Challenges",
    body: "Millions of smallholder farmers rely on a legacy trapped approach of selling sundried coffee that limit their value addition capacity. Limited access to electricity, modern processing equipment is the barrier that keeps households trapped in low-value production cycles.",
  },
  {
    icon: Users,
    tone: "bg-gold/20 text-gold-deep",
    title: "Empowering Women",
    body: "Although women contribute most of the labor in coffee farming, they earn the least. BLOOM places young women at the center of the value chain organizing them into Bloom Teams, providing skills training, and expanding their access to finance and premium markets.",
  },
  {
    icon: Zap,
    tone: "bg-brown/12 text-brown",
    title: "Clean Energy Solution",
    body: "At the heart of the initiative is the Bloom Unit, a solar-powered, mechanized coffee pulper paired with a biogas system symbolizing the best of productive use of energy. It allows the upgrade of unwashed coffee to washed coffee, reduces women’s workload, cuts firewood dependence, and turns coffee waste into clean cooking energy.",
  },
];

export const About = () => {
  return (
    <section id="about" className="section-pad bg-background">
      <div className="container-bloom grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader title="About Project BLOOM">
            Project BLOOM is a transformative rural development initiative that empowers young women in Ethiopia’s
            coffee-growing highlands through clean energy, value addition processing, and sustainable livelihood
            opportunities.
          </SectionHeader>
          <Link
            href="/gallery"
            className="group mt-8 flex items-center gap-4 rounded-2xl border border-forest/10 bg-sand/60 p-4 pr-5 transition-colors hover:bg-sand"
          >
            <span className="icon-tile bg-forest text-gold">
              <Images className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-forest">See it with your own eyes</span>
              <span className="block text-sm text-muted-foreground">
                Photos from the highlands of Sheka, where the change is happening.
              </span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-forest transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <ol className="space-y-5">
          {pillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <li key={p.title} className="card-bloom flex gap-5 p-6 md:p-8">
                <div className={`icon-tile ${p.tone}`}>
                  <Icon className="size-6" />
                </div>
                <div>
                  <h3 className="mt-1 text-2xl font-semibold text-forest">{p.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
