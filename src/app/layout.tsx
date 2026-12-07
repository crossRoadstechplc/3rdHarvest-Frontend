import type { Metadata, Viewport } from "next";
import { Karla, Libre_Baskerville } from "next/font/google";
import { Providers } from "./providers";
import { SITE } from "@/lib/site";
import { MaintenancePreviewBanner } from "@/components/site/MaintenancePreviewBanner";
import "@/index.css";

const karla = Karla({ subsets: ["latin"], variable: "--font-karla", display: "swap" });
const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "Project BLOOM",
    "Bloom Unit",
    "Ethiopian coffee",
    "women empowerment Ethiopia",
    "Sheka Zone",
    "Tello",
    "Anderacha",
    "solar coffee pulper",
    "biogas",
    "coffee processing",
    "women-led enterprises",
    "Proud Coffee Women",
    "productive use of energy",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "nonprofit",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: "/",
    title: SITE.title,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${karla.variable} ${baskerville.variable}`}>
      <body>
        <Providers>
          {children}
          <MaintenancePreviewBanner />
        </Providers>
      </body>
    </html>
  );
}
