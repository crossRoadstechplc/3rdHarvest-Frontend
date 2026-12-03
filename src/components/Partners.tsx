import { Building2, Globe, Handshake, Landmark } from "lucide-react";
import { SectionHeader } from "@/components/site/SectionHeader";

const partners = [
  {
    icon: Building2,
    name: "Spiralytix",
    role: "Technology Partner",
    description:
      "Designs and manufactures the Bloom Unit with advanced solar integration, high-efficiency pulping systems, and robust engineering tailored to rural Ethiopian conditions.",
  },
  {
    icon: Globe,
    name: "MCRO",
    note: "A women led rural women focused NGO",
    role: "Implementation Partner",
    description:
      "Leads field implementation, training, coaching, and monitoring across Bloom communities, ensuring women receive continuous technical and business support.",
  },
  {
    icon: Landmark,
    name: "Woreda Administration",
    role: "Government Partner",
    description:
      "Supports community mobilization, land access, cooperative linkages, and local regulatory facilitation to ensure long-term program alignment and sustainability.",
  },
  {
    icon: Handshake,
    name: "Financial Institutions",
    role: "Financing Partners",
    description:
      "Provide microfinance products, group-based lending, and flexible repayment options tailored to the needs of Bloom Teams as emerging rural enterprises.",
  },
];

export const Partners = () => {
  return (
    <section id="partners" className="section-pad bg-background">
      <div className="container-bloom">
        <SectionHeader title="Our Partners" align="center">
          A powerful, cross-sector coalition enabling technology innovation, women’s training, efficient implementation,
          government alignment, and financial inclusion.
        </SectionHeader>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {partners.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.name} className="card-bloom flex flex-col p-7">
                <div className="icon-tile bg-mint text-forest">
                  <Icon className="size-6" />
                </div>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">{p.role}</p>
                <h3 className="mt-2 text-xl font-semibold text-forest">{p.name}</h3>
                {p.note && <p className="text-sm text-muted-foreground">{p.note}</p>}
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              </div>
            );
          })}
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[1.75rem] bg-forest px-8 py-12 text-center text-white md:px-16 md:py-16">
          <div className="grain absolute inset-0 opacity-70" aria-hidden />
          <div className="relative mx-auto max-w-3xl">
            <h3 className="text-3xl font-semibold md:text-4xl">Stronger Together</h3>
            <p className="mt-5 text-lg leading-relaxed text-white/75">
              Project BLOOM thrives through the shared vision of partners who believe in the empowerment of women,
              productive use of energy, and Ethiopia’s journey to net zero. By combining private-sector innovation, NGO
              expertise, public support, and financial services, we create an ecosystem where women can grow thriving
              rural enterprises and transform their communities.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
