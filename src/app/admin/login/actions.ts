"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, createSession, deleteSession } from "@/lib/admin/session";
import type { ActionState } from "@/lib/admin/validation";

// Best-effort brute-force brake: per-IP failure counter (resets on server restart).
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 5;
const LOCK_MS = 5 * 60 * 1000;

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const record = failures.get(ip);
  if (record && record.count >= MAX_FAILURES && record.until > Date.now()) {
    return { error: "Too many wrong attempts. Try again in a few minutes." };
  }

  const password = String(formData.get("password") ?? "");
  if (!password || !checkPassword(password)) {
    const count = (record && record.until > Date.now() ? record.count : 0) + 1;
    failures.set(ip, { count, until: Date.now() + LOCK_MS });
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Wrong password." };
  }

  failures.delete(ip);
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
