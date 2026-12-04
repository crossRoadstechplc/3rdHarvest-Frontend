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

export default function HomePage() {
  return (
    <div className="min-h-screen">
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
