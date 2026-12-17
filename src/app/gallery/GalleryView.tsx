"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryPhoto = {
  id: string;
  album: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  thumb: string;
  full: string;
};

const ALL = "__all__";
/** Photos shown at first, and added by each "Load more". */
const PAGE_SIZE = 12; // fills 4, 3 or 2 columns evenly

export function GalleryView({ photos, albums }: { photos: GalleryPhoto[]; albums: string[] }) {
  const [album, setAlbum] = useState(ALL);
  const [open, setOpen] = useState<number | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const shown = useMemo(() => (album === ALL ? photos : photos.filter((p) => p.album === album)), [album, photos]);
  const page = shown.slice(0, visible);
  const remaining = shown.length - page.length;

  return (
    <>
      {albums.length > 0 && (
        <div role="tablist" aria-label="Albums" className="mb-8 flex flex-wrap gap-2">
          {[ALL, ...albums].map((a) => (
            <button
              key={a}
              role="tab"
              aria-selected={album === a}
              onClick={() => {
                setAlbum(a);
                setVisible(PAGE_SIZE);
              }}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                album === a ? "bg-forest text-white" : "bg-sand text-forest hover:bg-sand/70",
              )}
            >
              {a === ALL ? "All photos" : a}
              <span className={cn("ml-2 text-xs", album === a ? "text-white/70" : "text-forest/60")}>
                {a === ALL ? photos.length : photos.filter((p) => p.album === a).length}
              </span>
            </button>
          ))}
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {page.map((p, i) => (
          <li key={p.id}>
            <button
              onClick={() => setOpen(i)}
              className="group block aspect-[4/3] w-full overflow-hidden rounded-xl bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
              aria-label={p.caption ? `Open photo: ${p.caption}` : `Open photo ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- already resized by /gallery/photo */}
              <img
                src={p.thumb}
                alt={p.caption ?? ""}
                width={p.width ?? undefined}
                height={p.height ?? undefined}
                loading={i < 4 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
            {p.caption && <p className="mt-1.5 line-clamp-2 px-0.5 text-sm text-muted-foreground">{p.caption}</p>}
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="mt-10 flex flex-col items-center gap-2">
          <button
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            Load more photos
          </button>
          <p className="text-sm text-muted-foreground">
            Showing {page.length} of {shown.length}
          </p>
        </div>
      )}

      {open !== null && shown[open] && (
        <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const photo = photos[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback((step: number) => onIndex((index + step + photos.length) % photos.length), [index, onIndex, photos.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Lock page scroll and move focus into the viewer; restore both on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  // Load the neighbours so moving through photos feels instant.
  useEffect(() => {
    for (const step of [1, -1]) {
      const next = photos[(index + step + photos.length) % photos.length];
      if (next) new Image().src = next.full;
    }
  }, [index, photos]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[1100] flex flex-col bg-black/95 text-white"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/70" onClick={(e) => e.stopPropagation()}>
        <span className="tabular-nums">
          {index + 1} / {photos.length}
        </span>
        <button ref={closeRef} onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/10">
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {/* eslint-disable-next-line @next/next/no-img-element -- already resized by /gallery/photo */}
        <img
          key={photo.id}
          src={photo.full}
          alt={photo.caption ?? ""}
          className="max-h-full max-w-full select-none object-contain"
          onClick={(e) => e.stopPropagation()}
        />
        {photos.length > 1 && (
          <>
            <NavButton side="left" label="Previous photo" onClick={() => go(-1)} />
            <NavButton side="right" label="Next photo" onClick={() => go(1)} />
          </>
        )}
      </div>

      <p className="min-h-14 px-6 py-4 text-center text-sm leading-relaxed text-white/80" onClick={(e) => e.stopPropagation()}>
        {photo.caption}
      </p>
    </div>
  );
}

function NavButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "absolute top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:block",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="h-6 w-6" />
    </button>
  );
}
