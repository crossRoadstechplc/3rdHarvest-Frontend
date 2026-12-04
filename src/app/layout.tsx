import type { Metadata } from "next";
import { Karla, Libre_Baskerville } from "next/font/google";
import { Providers } from "./providers";
import "@/index.css";

const karla = Karla({ subsets: ["latin"], variable: "--font-karla", display: "swap" });
const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
});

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
    <html lang="en" className={`${karla.variable} ${baskerville.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
