import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";
import { ogFonts } from "@/lib/og-fonts";

/**
 * Square brand mark for favicons and app icons: a gold Libre Baskerville "B"
 * (the site heading font) on forest green.
 */
export async function brandMark(px: number, rounded: boolean) {
  const fonts = await ogFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: SITE.themeColor,
          borderRadius: rounded ? px * 0.22 : 0,
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Baskerville",
            color: "#d4a858",
            fontSize: px * 0.68,
            fontWeight: 700,
            lineHeight: 1,
            marginTop: px * 0.02,
          }}
        >
          B
        </div>
      </div>
    ),
    { width: px, height: px, fonts },
  );
}
