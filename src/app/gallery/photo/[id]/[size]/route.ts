import sharp from "sharp";
import { PHOTO_WIDTHS, type PhotoSize, galleryConfig, getGallery } from "@/lib/gallery";

/**
 * Serves one gallery photo, resized. Only files listed in the gallery folder
 * are served, so this can't be used to fetch other Drive files.
 * The URL carries the file's version (?v=), so copies can be cached for good.
 */
export async function GET(_req: Request, ctx: RouteContext<"/gallery/photo/[id]/[size]">) {
  const { id, size } = await ctx.params;
  const width = PHOTO_WIDTHS[size as PhotoSize];
  const config = galleryConfig();
  if (!width || !config || !/^[\w-]{10,200}$/.test(id)) return notFound();

  const gallery = await getGallery();
  const photo = gallery.photos.find((p) => p.id === id);
  if (!photo) return notFound();

  // First choice: Google's own resized copy of the photo, so the original (often
  // 5-30 MB) is never downloaded. Downloading many originals quickly makes
  // Google answer with a "Sorry, unusual traffic" page. Fallback: the original.
  const sources = [
    photo.source && photo.source.replace(/=s\d+[^/]*$/, `=w${width}`),
    `https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true&key=${encodeURIComponent(config.key)}`,
  ].filter((u): u is string => !!u);

  let bytes: ArrayBuffer | null = null;
  for (const url of sources) {
    const res = await fetch(url, { cache: "no-store" }).catch(() => null);
    if (res?.ok && res.headers.get("content-type")?.startsWith("image/")) {
      bytes = await res.arrayBuffer();
      break;
    }
    console.error(`Gallery: ${res ? res.status : "no answer"} from ${new URL(url).host} for photo ${id}.`);
  }
  if (!bytes) return new Response("Photo unavailable", { status: 502, headers: { "Cache-Control": "no-store" } });

  // rotate() applies the camera's orientation; sharp drops EXIF (including GPS
  // position) unless asked to keep it.
  const image = await sharp(Buffer.from(bytes))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: size === "thumb" ? 72 : 80 })
    .toBuffer();

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}
