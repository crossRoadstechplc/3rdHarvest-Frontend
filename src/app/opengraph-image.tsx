import { OG_CONTENT_TYPE, OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Project BLOOM: young women in Ethiopia's coffee highlands drying coffee on raised beds";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return shareCard({
    photo: "og-hero.jpg",
    headline: "Empowering Women to Transform Ethiopia’s Coffee Future",
    subline: "Solar-powered coffee processing, clean energy, and hands-on training for young women in Sheka Zone.",
    facts: ["1,500 young women", "500 Bloom Units", "2 weredas"],
  });
}
