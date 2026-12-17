import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Coins, Crown, Handshake, Images, Sprout, Wrench } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";

const roles = [
  { icon: Crown, title: "Coordinator", body: "Manages bookings, customer relations, and business decisions." },
  { icon: Wrench, title: "Lead Technician", body: "Oversees technical performance, maintenance, and efficiency." },
  { icon: Handshake, title: "Technician", body: "Supports daily operations and hands-on processing work." },
];

const training = [
  { icon: Sprout, title: "Agronomy", body: "Fundamentals of quality improvement, harvesting, and cherry selection." },
  { icon: Coins, title: "Financial Literacy", body: "Saving, bookkeeping, pricing strategy, and managing earnings." },
  { icon: Wrench, title: "Technical Skills", body: "Operation, troubleshooting, and maintenance of Bloom Unit equipment." },
  { icon: BookOpen, title: "Leadership & Teamwork", body: "Communication, conflict resolution, and community engagement." },
];

const highlights = [
  { number: "1500+", label: "Women Participants", description: "Organized into 500 Bloom Teams, each with 3 members." },
  { number: "4", label: "Core Training Pillars", description: "Agronomy • Financial Literacy • Technical Skills • Leadership" },
  { number: "100%", label: "Hands-On Learning", description: "Practical training on Bloom Unit operation & maintenance." },
];

export const Teams = () => {
  return (
    <section id="teams" className="section-pad bg-sand/60">
      <div className="container-bloom">
        <SectionHeader title="Bloom Teams & Training">
          Project BLOOM creates groups of women organizing them into micro-enterprises by organizing participants into
          structured teams of three women per Bloom unit and delivering comprehensive training that builds technical
          expertise, business confidence, and long-term leadership capacity.
        </SectionHeader>

        {/* Team structure */}
        <div className="mt-14 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div className="relative min-h-[22rem] overflow-hidden rounded-[1.75rem]">
            <Image
              src="/teams.webp"
              alt="Young women participating in a Bloom Team training session"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/10 to-transparent" />
            <p className="absolute inset-x-6 bottom-6 max-w-md font-serif text-xl leading-snug text-white md:text-2xl">
              Each Bloom Team is made up of three young women who share responsibility for running their Bloom Unit.
            </p>
          </div>

          <div className="flex flex-col justify-center">
            <h3 className="text-2xl font-semibold text-forest">Team Structure</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Every member is trained in all aspects of operation, while also taking on a focus role:
            </p>
            <ul className="mt-6 space-y-3">
              {roles.map((r) => {
                const Icon = r.icon;
                return (
                  <li key={r.title} className="card-bloom flex items-start gap-4 p-5">
                    <div className="icon-tile bg-forest text-gold">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-forest">{r.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              This structure ensures reliability, shared learning, and long-term sustainability of each Bloom Unit.
            </p>
          </div>
        </div>

        {/* Training */}
        <div className="mt-20">
          <h3 className="text-2xl font-semibold text-forest md:text-3xl">Comprehensive Training</h3>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            Bloom Teams receive sequential training across four pillars. The curriculum combines classroom learning with
            practical field exercises, enabling women to become confident operators, entrepreneurs, and leaders in their
            communities.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {training.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.title} className="card-bloom p-6">
                  <div className="icon-tile bg-gold/20 text-gold-deep">
                    <Icon className="size-5" />
                  </div>
                  <p className="mt-5 font-semibold text-forest">{t.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highlights */}
        <dl className="mt-16 grid gap-px overflow-hidden rounded-[1.5rem] bg-forest/10 sm:grid-cols-3">
          {highlights.map((h) => (
            <div key={h.label} className="bg-white p-7">
              <dd className="font-serif text-4xl font-semibold text-forest">{h.number}</dd>
              <dt className="mt-2 font-semibold text-forest">{h.label}</dt>
              <p className="mt-1 text-sm text-muted-foreground">{h.description}</p>
            </div>
          ))}
        </dl>

        {/* Gallery call-out */}
        <Link
          href="/gallery"
          className="group relative mt-10 flex flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-forest-deep p-8 text-white md:flex-row md:items-center md:justify-between md:p-10"
        >
          <div className="grain absolute inset-0 opacity-70" aria-hidden />
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-gold/20 blur-3xl" aria-hidden />
          <div className="relative max-w-xl">
            <h3 className="text-2xl font-semibold md:text-3xl">Meet the women behind every cup</h3>
            <p className="mt-3 text-white/70">
              From training days to the first pulped cherries, see the Bloom Teams at work in their communities.
            </p>
          </div>
          <span className="relative inline-flex items-center gap-2 self-start rounded-full bg-gold px-6 py-3 font-semibold text-coffee transition-colors group-hover:bg-[#e0b96c] md:self-auto">
            <Images className="size-4" /> View the gallery
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </section>
  );
};
