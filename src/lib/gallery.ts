import "server-only";

/**
 * Gallery photos come from one Google Drive folder shared as "Anyone with the
 * link can view". Photos directly in it, and in its subfolders (one level, each
 * shown as an album), are listed with the Drive API and an API key.
 *
 * The list is cached for an hour (tag "gallery"); the admin "Refresh gallery"
 * button expires it at once.
 */

export const GALLERY_TAG = "gallery";
const REVALIDATE_SECONDS = 60 * 60;
const DRIVE = "https://www.googleapis.com/drive/v3/files";
const FOLDER = "application/vnd.google-apps.folder";
// Formats the image route can resize. iPhone HEIC photos need converting to JPEG first.
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type Photo = {
  id: string;
  album: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  /** When the photo was taken (or uploaded), ISO string, for ordering. */
  date: string;
  /** Changes when the file changes, so cached copies are replaced. */
  version: string;
  /** Google's resizable preview of the file (server-side only). */
  source: string | null;
};

export type Gallery = {
  configured: boolean;
  albums: string[];
  photos: Photo[];
  /** Files skipped because of their format, e.g. HEIC. */
  skipped: number;
  error: string | null;
};

type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  description?: string;
  createdTime?: string;
  modifiedTime?: string;
  imageMediaMetadata?: { width?: number; height?: number; rotation?: number; time?: string };
  thumbnailLink?: string;
};

export function galleryConfig() {
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim();
  const folder = process.env.GALLERY_FOLDER_ID?.trim();
  return key && folder ? { key, folder } : null;
}

async function listFolder(key: string, folderId: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({
      key,
      q: `'${folderId.replace(/'/g, "")}' in parents and trashed = false`,
      fields:
        "nextPageToken, files(id, name, mimeType, description, createdTime, modifiedTime, thumbnailLink, imageMediaMetadata(width, height, rotation, time))",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const res = await fetch(`${DRIVE}?${params}`, { next: { revalidate: REVALIDATE_SECONDS, tags: [GALLERY_TAG] } });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      throw new Error(`Google Drive answered ${res.status}: ${body?.error?.message ?? res.statusText}`);
    }
    const data = (await res.json()) as { files?: DriveFile[]; nextPageToken?: string };
    files.push(...(data.files ?? []));
    pageToken = data.nextPageToken;
  } while (pageToken);
  return files;
}

/** EXIF-style "2026:03:14 09:30:00" -> ISO, else null. */
function takenAt(time: string | undefined): string | null {
  const m = time?.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : null;
}

function toPhoto(f: DriveFile, album: string | null): Photo {
  const meta = f.imageMediaMetadata ?? {};
  const turned = meta.rotation === 1 || meta.rotation === 3;
  return {
    id: f.id,
    album,
    caption: f.description?.trim() || null,
    width: (turned ? meta.height : meta.width) ?? null,
    height: (turned ? meta.width : meta.height) ?? null,
    date: takenAt(meta.time) ?? f.createdTime ?? "",
    version: (f.modifiedTime ?? "").replace(/\D/g, ""),
    source: f.thumbnailLink ?? null,
  };
}

export async function getGallery(): Promise<Gallery> {
  const config = galleryConfig();
  if (!config) return { configured: false, albums: [], photos: [], skipped: 0, error: null };

  try {
    // A folder that isn't public lists as empty rather than failing, so check
    // it can be seen first; otherwise "no photos" could be cached for an hour.
    const folder = await fetch(
      `${DRIVE}/${encodeURIComponent(config.folder)}?fields=mimeType&supportsAllDrives=true&key=${encodeURIComponent(config.key)}`,
      { next: { revalidate: REVALIDATE_SECONDS, tags: [GALLERY_TAG] } },
    );
    if (folder.status === 404) {
      throw new Error("Folder not found. Check the folder ID, and that it's shared as “Anyone with the link can view”.");
    }
    if (!folder.ok) throw new Error(`Google Drive answered ${folder.status} when opening the folder.`);

    const top = await listFolder(config.key, config.folder);
    const folders = top.filter((f) => f.mimeType === FOLDER).sort((a, b) => a.name.localeCompare(b.name));
    const inFolders = await Promise.all(folders.map((f) => listFolder(config.key, f.id)));

    const groups: [string | null, DriveFile[]][] = [[null, top], ...folders.map((f, i) => [f.name, inFolders[i]] as [string, DriveFile[]])];
    let skipped = 0;
    const photos: Photo[] = [];
    for (const [album, files] of groups) {
      for (const f of files) {
        if (f.mimeType === FOLDER) continue;
        if (IMAGE_TYPES.includes(f.mimeType)) photos.push(toPhoto(f, album));
        else if (f.mimeType.startsWith("image/")) skipped++;
      }
    }
    photos.sort((a, b) => b.date.localeCompare(a.date));
    const albums = folders.map((f) => f.name).filter((name) => photos.some((p) => p.album === name));
    return { configured: true, albums, photos, skipped, error: null };
  } catch (err) {
    console.error("Gallery: could not read the Google Drive folder.", err);
    return { configured: true, albums: [], photos: [], skipped: 0, error: err instanceof Error ? err.message : String(err) };
  }
}

export const PHOTO_WIDTHS = { thumb: 720, full: 1800 } as const;
export type PhotoSize = keyof typeof PHOTO_WIDTHS;

export function photoUrl(p: Pick<Photo, "id" | "version">, size: PhotoSize) {
  return `/gallery/photo/${encodeURIComponent(p.id)}/${size}?v=${p.version}`;
}
