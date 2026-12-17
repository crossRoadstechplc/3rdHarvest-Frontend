import { Images } from "lucide-react";
import type { Gallery } from "@/lib/gallery";
import { Card, CardTitle, btn } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/form";
import { refreshGallery } from "./actions";

export function GalleryCard({ gallery }: { gallery: Gallery }) {
  const { configured, error, photos, albums, skipped } = gallery;
  return (
    <Card className="mt-8">
      <CardTitle>
        <span className="flex items-center gap-2">
          <Images className="h-5 w-5 text-[var(--bloomGreen)]" aria-hidden /> Gallery
        </span>
      </CardTitle>

      {!configured ? (
        <p className="text-sm text-neutral-700">
          Not connected yet. Set <code className="rounded bg-neutral-100 px-1">GOOGLE_DRIVE_API_KEY</code> and{" "}
          <code className="rounded bg-neutral-100 px-1">GALLERY_FOLDER_ID</code> in the environment settings. Until then the
          gallery page says photos are on their way.
        </p>
      ) : error ? (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          <p className="font-semibold">Couldn’t read the Google Drive folder.</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-red-700">
            Check that the folder is shared as “Anyone with the link can view”, the folder ID is right, and the API key
            is allowed to use the Google Drive API.
          </p>
        </div>
      ) : (
        <p className="text-sm text-neutral-700">
          <strong>{photos.length.toLocaleString()}</strong> photo{photos.length === 1 ? "" : "s"}
          {albums.length > 0 && (
            <>
              {" "}
              in <strong>{albums.length}</strong> album{albums.length === 1 ? "" : "s"} ({albums.join(", ")})
            </>
          )}
          . Add, remove or caption photos in the Drive folder; the site picks changes up within an hour.
        </p>
      )}

      {skipped > 0 && (
        <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          {skipped} photo{skipped === 1 ? " is" : "s are"} in a format the site can’t show (usually iPhone HEIC). Save them
          as JPEG to include them.
        </p>
      )}

      {configured && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <form action={refreshGallery}>
            <SubmitButton pendingText="Refreshing…">Refresh gallery now</SubmitButton>
          </form>
          <a href="/gallery" target="_blank" rel="noreferrer" className={btn.link}>
            Open the gallery
          </a>
        </div>
      )}
    </Card>
  );
}
