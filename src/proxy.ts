import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/admin/token";
import { getSiteStatus } from "@/lib/maintenance";
import { MAINTENANCE_PATH, SITE_PREVIEW_COOKIE } from "@/lib/site-preview";

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const authed = await verifyToken(req.cookies.get(ADMIN_COOKIE)?.value);

  // Admin area: optimistic check only, sending signed-out visitors to the login
  // page. Every admin page and server action also calls requireAdmin().
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    if (!isLogin && !authed) return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
    if (isLogin && authed) return NextResponse.redirect(new URL("/admin", req.nextUrl));
    return NextResponse.next();
  }

  // Public pages: maintenance mode. Everyone sees the maintenance page,
  // admins included; a signed-in admin can choose to look at the site behind it.
  const { maintenance } = await getSiteStatus();
  const previewing = authed && req.cookies.get(SITE_PREVIEW_COOKIE)?.value === "1";

  if (pathname === MAINTENANCE_PATH) {
    const view = searchParams.get("view");
    if (authed && view === "site") {
      // "Show me the site": remember the choice for this browser session.
      const res = NextResponse.redirect(new URL("/", req.nextUrl));
      res.cookies.set(SITE_PREVIEW_COOKIE, "1", { path: "/", sameSite: "lax", secure: req.nextUrl.protocol === "https:" });
      return res;
    }
    if (view === "maintenance") {
      // "Back to the maintenance page": drop the choice.
      const res = NextResponse.redirect(new URL(MAINTENANCE_PATH, req.nextUrl));
      res.cookies.delete(SITE_PREVIEW_COOKIE);
      return res;
    }
    const preview = authed && searchParams.has("preview");
    if (!maintenance && !preview) return NextResponse.redirect(new URL("/", req.nextUrl));
    return withMaintenanceHeaders(NextResponse.next(), maintenance);
  }

  if (maintenance && !previewing) {
    return withMaintenanceHeaders(
      NextResponse.rewrite(new URL(MAINTENANCE_PATH, req.nextUrl), { status: 503 }),
      true,
    );
  }

  const res = NextResponse.next();
  // Maintenance is over: forget the admin's "show me the site" choice.
  if (!maintenance && req.cookies.has(SITE_PREVIEW_COOKIE)) res.cookies.delete(SITE_PREVIEW_COOKIE);
  if (maintenance) res.headers.set("Cache-Control", "no-store");
  return res;
}

/** 503 + Retry-After tells search engines the outage is temporary, so rankings are kept. */
function withMaintenanceHeaders(res: NextResponse, unavailable: boolean) {
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex");
  if (unavailable) res.headers.set("Retry-After", "3600");
  return res;
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    // Public pages. Skips Next internals, API routes, files with an extension
    // (images, robots.txt, sitemap.xml…), the generated icons and share images,
    // and gallery photo files.
    "/((?!_next/|api/|admin|icon|apple-icon|gallery/photo/|.*opengraph-image|.*\\.).*)",
  ],
};
