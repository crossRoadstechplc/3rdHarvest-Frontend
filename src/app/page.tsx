import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Mission } from "@/components/Mission";
import { BloomUnit } from "@/components/BloomUnit";
import { Teams } from "@/components/Teams";
import { MapTeaser } from "@/components/MapTeaser";
import { Impact } from "@/components/Impact";
import { PCW } from "@/components/PCW";
import { Partners } from "@/components/Partners";
import { IconReveal } from "@/components/site/IconReveal";
import { JsonLd } from "@/components/site/JsonLd";
import { SITE } from "@/lib/site";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/logo.png`,
      image: `${SITE.url}/opengraph-image`,
      description: SITE.description,
      slogan: SITE.tagline,
      areaServed: [
        { "@type": "AdministrativeArea", name: "Tello, Sheka Zone, Ethiopia" },
        { "@type": "AdministrativeArea", name: "Anderacha, Sheka Zone, Ethiopia" },
      ],
      address: { "@type": "PostalAddress", addressRegion: "Sheka Zone", addressCountry: "ET" },
      knowsAbout: ["Coffee processing", "Solar energy", "Biogas", "Women's economic empowerment"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#organization` },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <JsonLd data={structuredData} />
      <SiteHeader overlay />
      <main>
        <Hero />
        <About />
        <Mission />
        <BloomUnit />
        <Teams />
        <Impact />
        <MapTeaser />
        <PCW />
        {/* <Story /> */}
        <Partners />
      </main>
      <SiteFooter />
      <IconReveal />
    </div>
  );
}
