import { ImageResponse } from "next/og";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "@/lib/site";
import { ogFonts } from "@/lib/og-fonts";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/jpeg";

// WhatsApp drops link previews whose image is over ~300 KB, and a photo card
// as PNG is well over 1 MB, so cards are re-encoded as JPEG.
const JPEG_QUALITY = 78;

// Paths stay scoped to fixed folders so the build only traces those files.
const photoData = async (file: string) =>
  `data:image/jpeg;base64,${await readFile(join(process.cwd(), "src", "assets", file), "base64")}`;
const logoData = async () =>
  `data:image/png;base64,${await readFile(join(process.cwd(), "public", "logo-white.png"), "base64")}`;

/**
 * The shared look of every share card: a field photo under a forest-green wash,
 * the white logo, a headline, and a row of facts with the site address.
 */
export async function shareCard({
  photo,
  headline,
  subline,
  facts,
}: {
  photo: "og-hero.jpg" | "og-community.jpg";
  headline: string;
  subline: string;
  facts: string[];
}) {
  const [bg, logo, fonts] = await Promise.all([photoData(photo), logoData(), ogFonts()]);
  const host = new URL(SITE.url).host;

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#fff", fontFamily: "Karla" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage:
              "linear-gradient(90deg, rgba(18,39,28,0.96) 0%, rgba(18,39,28,0.86) 48%, rgba(18,39,28,0.35) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "56px 64px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" height={56} width={188} style={{ objectFit: "contain", objectPosition: "left" }} />

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 820 }}>
            <div style={{ fontFamily: "Baskerville", fontSize: 54, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1 }}>{headline}</div>
            <div style={{ marginTop: 22, fontSize: 26, lineHeight: 1.4, color: "rgba(255,255,255,0.8)" }}>{subline}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 12 }}>
              {facts.map((f) => (
                <div
                  key={f}
                  style={{
                    display: "flex",
                    padding: "10px 18px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.25)",
                    background: "rgba(255,255,255,0.08)",
                    fontSize: 22,
                  }}
                >
                  {f}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 24, fontWeight: 600, color: "#d4a858" }}>{host}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, chromaSubsampling: "4:2:0" })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": OG_CONTENT_TYPE },
  });
}
