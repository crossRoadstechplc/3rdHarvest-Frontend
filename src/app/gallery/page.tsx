import type { Metadata } from "next";
import { Images } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getGallery, photoUrl } from "@/lib/gallery";
import { GalleryView, type GalleryPhoto } from "./GalleryView";

// Re-read the Drive folder at most once an hour (or on "Refresh gallery" in the admin).
export const revalidate = 3600;

const description =
  "Photos from Project BLOOM in Sheka Zone, Ethiopia: young women running Bloom Units, coffee processing, training and life in Tello and Anderacha.";

export const metadata: Metadata = {
  title: "Gallery",
  description,
  alternates: { canonical: "/gallery" },
  openGraph: { url: "/gallery", title: "Gallery | Project BLOOM", description },
  twitter: { card: "summary_large_image", title: "Gallery | Project BLOOM", description },
};

export default async function GalleryPage() {
  const gallery = await getGallery();
  const photos: GalleryPhoto[] = gallery.photos.map((p) => ({
    id: p.id,
    album: p.album,
    caption: p.caption,
    width: p.width,
    height: p.height,
    thumb: photoUrl(p, "thumb"),
    full: photoUrl(p, "full"),
  }));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden bg-forest-deep pb-14 pt-28 text-white lg:pt-36">
        <div className="grain absolute inset-0 opacity-70" aria-hidden />
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-leaf/30 blur-3xl" aria-hidden />
        <div className="container-bloom relative">
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] md:text-6xl">Gallery</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Moments from the field: the women of Project BLOOM, their Bloom Units, and the coffee they process across
            Tello and Anderacha.
          </p>
        </div>
      </section>

      <section className="container-bloom py-10 lg:py-14">
        {photos.length === 0 ? (
          <div className="card-bloom flex flex-col items-center gap-3 p-12 text-center text-muted-foreground">
            <Images className="h-8 w-8 text-leaf" aria-hidden />
            <p>Photos are on their way. Please check back soon.</p>
          </div>
        ) : (
          <GalleryView photos={photos} albums={gallery.albums} />
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
