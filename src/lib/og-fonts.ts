import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Paths stay scoped to one folder so the build only traces these files.
const font = (file: string) => readFile(join(process.cwd(), "src", "assets", "fonts", file));

/** The site's fonts, in the shape ImageResponse expects. */
export async function ogFonts() {
  const [baskerville, karla, karlaSemi] = await Promise.all([
    font("LibreBaskerville-Bold.ttf"),
    font("Karla-Regular.ttf"),
    font("Karla-SemiBold.ttf"),
  ]);
  return [
    { name: "Baskerville", data: baskerville, weight: 700 as const, style: "normal" as const },
    { name: "Karla", data: karla, weight: 400 as const, style: "normal" as const },
    { name: "Karla", data: karlaSemi, weight: 600 as const, style: "normal" as const },
  ];
}
