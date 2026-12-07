export const MAINTENANCE_PATH = "/maintenance";

/**
 * Set when a signed-in admin chooses "View the site" during maintenance.
 * Only a UI choice: proxy also checks the admin session before honouring it.
 * Readable by the browser so the site can show the "maintenance is on" banner.
 */
export const SITE_PREVIEW_COOKIE = "bloom_site_preview";
