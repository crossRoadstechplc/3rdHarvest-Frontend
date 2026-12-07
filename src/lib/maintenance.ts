import { db } from "@/lib/db";

export type SiteStatus = { maintenance: boolean; message: string | null };

const LIVE: SiteStatus = { maintenance: false, message: null };

// Proxy checks this on every public page request, so keep the answer in memory
// briefly. A toggle takes effect at once on the server that handled it and
// within CACHE_MS everywhere else.
const CACHE_MS = 10_000;
let cached: { value: SiteStatus; at: number } | null = null;

/** Read the maintenance switch. If the database can't be reached, the site stays up. */
export async function getSiteStatus({ fresh = false } = {}): Promise<SiteStatus> {
  if (!fresh && cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  try {
    const row = await db.siteSettings.findUnique({ where: { id: 1 }, select: { maintenance: true, message: true } });
    const value = row ?? LIVE;
    cached = { value, at: Date.now() };
    return value;
  } catch (err) {
    console.error("Could not read site settings; serving the site as live.", err);
    return cached?.value ?? LIVE;
  }
}

export async function setSiteStatus(next: SiteStatus) {
  await db.siteSettings.upsert({ where: { id: 1 }, create: { id: 1, ...next }, update: next });
  cached = { value: next, at: Date.now() };
}
