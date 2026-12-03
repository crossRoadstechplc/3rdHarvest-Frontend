import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Providers } from "./providers";
import "@/index.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

const title = "Project BLOOM | Empowering Ethiopian Coffee Communities";

export const metadata: Metadata = {
  metadataBase: new URL("https://bloom-proj-three.vercel.app"),
  title,
  description:
    "Project BLOOM empowers young women in Ethiopian coffee communities through innovative Bloom Units combining solar power, mechanized processing, and biogas technology.",
  keywords: [
    "Ethiopian coffee",
    "women empowerment",
    "solar energy",
    "coffee processing",
    "sustainable agriculture",
    "Bloom Unit",
    "coffee farming",
    "social impact",
  ],
  authors: [{ name: "Project BLOOM" }],
  icons: { icon: "/logo.png" },
  openGraph: {
    title,
    description:
      "Empowering young women in Ethiopian coffee communities through innovative Bloom Units combining solar power, mechanized processing, and biogas technology.",
    images: ["/logo.png"],
    url: "https://bloom-proj-three.vercel.app",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description:
      "Empowering young women in Ethiopian coffee communities through solar-powered coffee processing technology.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
