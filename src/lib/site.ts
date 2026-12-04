/** Site-wide facts used by metadata, the sitemap, share images and structured data. */
export const SITE = {
  // Override with NEXT_PUBLIC_SITE_URL for previews; production is projectbloom.et.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://projectbloom.et").replace(/\/$/, ""),
  name: "Project BLOOM",
  shortName: "BLOOM",
  title: "Project BLOOM | Empowering Women in Ethiopia's Coffee Communities",
  description:
    "Project BLOOM equips young women in Ethiopia's coffee highlands with solar-powered coffee processing, biogas, and hands-on training, so they earn more, work safely, and lead rural enterprises.",
  tagline: "Empowering Women to Transform Ethiopia's Coffee Future.",
  locale: "en_US",
  themeColor: "#1c3b2b",
  backgroundColor: "#f9f7f3",
  region: "Sheka Zone, South West Ethiopia",
} as const;
