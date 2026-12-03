import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_TTL_MS, createToken, verifyToken } from "./token";

/** Compare against the shared ADMIN_PASSWORD in constant time. */
export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not set.");
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function createSession() {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const store = await cookies();
  store.set(ADMIN_COOKIE, await createToken(expiresAt), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function deleteSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  return verifyToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

/**
 * Call at the top of every admin page and server action.
 * Proxy only does an early redirect; this is the real check.
 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
