import { OG_CONTENT_TYPE, OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Project BLOOM Bloom Unit Map: every unit across Tello and Anderacha weredas, over a photo of Bloom Team members";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return shareCard({
    photo: "og-community.jpg",
    headline: "Every Bloom Unit across Tello and Anderacha",
    subline: "See where each solar-powered coffee processing unit is, its status, and the coffee it handles.",
    facts: ["Live unit map", "Sheka Zone, Ethiopia"],
  });
}
