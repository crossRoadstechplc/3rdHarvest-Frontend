import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/admin/token";

// Optimistic check only: send signed-out visitors to the login page.
// Every admin page and server action also calls requireAdmin().
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  const authed = await verifyToken(req.cookies.get(ADMIN_COOKIE)?.value);

  if (!isLogin && !authed) {
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }
  if (isLogin && authed) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
