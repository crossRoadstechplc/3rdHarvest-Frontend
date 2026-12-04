"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Map } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/site/CountUp";

const images = ["/hero0.webp", "/hero2.webp", "/hero3.webp", "/hero4.webp"];

const stats = [
  { value: 1500, label: "young women" },
  { value: 500, label: "Bloom Teams & Units" },
  { value: 2, label: "weredas in Sheka Zone" },
];

export const Hero = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % images.length), 6500);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="hero" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-forest-deep text-white">
      {/* Crossfading photos */}
      {images.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === 0 ? "Women drying coffee on raised beds in Ethiopia's coffee highlands" : ""}
          fill
          priority={i === 0}
          sizes="100vw"
          className={cn(
            "-z-20 object-cover transition-opacity duration-[1600ms] ease-in-out",
            i === current ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep/95 via-forest-deep/65 to-forest-deep/35 md:bg-gradient-to-r md:from-forest-deep/90 md:via-forest-deep/55 md:to-forest-deep/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-forest-deep/90 to-transparent" />

      <div className="container-bloom flex flex-1 items-center pb-10 pt-24 md:pb-16 md:pt-32">
        <div className="max-w-2xl">
          <h1
            className="animate-rise text-[2.35rem] font-semibold leading-[1.08] sm:text-[3.4rem] lg:text-[4.2rem]"
            style={{ animationDelay: "0.1s" }}
          >
            Empowering Women to Transform Ethiopia’s Coffee Future.
          </h1>
          <p
            className="animate-rise mt-5 max-w-xl text-lg md:mt-7 leading-relaxed text-white/80 md:text-xl"
            style={{ animationDelay: "0.2s" }}
          >
            Through solar-powered coffee processing, clean energy, and hands-on training, Project BLOOM enables young
            women to earn more, work safely, and lead thriving rural enterprises.
          </p>
          <div className="animate-rise mt-8 flex flex-wrap gap-3 md:mt-10" style={{ animationDelay: "0.3s" }}>
            <Link
              href="#about"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-coffee transition-colors hover:bg-[#e0b96c]"
            >
              Learn more
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/directory"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <Map className="size-4" />
              See the Bloom Units
            </Link>
          </div>
        </div>
      </div>

      {/* Stat strip */}
      <div className="border-t border-white/15 bg-forest-deep/40 backdrop-blur-md">
        <div className="container-bloom grid grid-cols-3 divide-x divide-white/15">
          {stats.map((s) => (
            <div key={s.label} className="py-5 pr-4 first:pl-0 [&:not(:first-child)]:pl-4 md:py-7 md:[&:not(:first-child)]:pl-8">
              <p className="font-serif text-2xl font-semibold md:text-4xl">
                <CountUp value={s.value} duration={s.value < 10 ? 900 : 1600} />
              </p>
              <p className="mt-1 text-xs text-white/65 md:text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
