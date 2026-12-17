"use server";

import { revalidatePath, updateTag } from "next/cache";
import { GALLERY_TAG } from "@/lib/gallery";
import { requireAdmin } from "@/lib/admin/session";
import { setSiteStatus } from "@/lib/maintenance";
import type { ActionState } from "@/lib/admin/validation";

const MAX_MESSAGE = 300;

export async function updateSiteStatus(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const maintenance = fd.get("maintenance") === "on";
  const message = String(fd.get("message") ?? "").trim();
  if (message.length > MAX_MESSAGE) {
    return { error: `Keep the note under ${MAX_MESSAGE} characters.`, values: { message } };
  }

  try {
    await setSiteStatus({ maintenance, message: message || null });
  } catch (err) {
    console.error(err);
    return { error: "Couldn't save. Check the database connection and try again.", values: { message } };
  }

  revalidatePath("/admin/site");
  return {
    ok: true,
    message: maintenance
      ? "Maintenance mode is on. Visitors now see the maintenance page."
      : "The site is live again.",
  };
}

/** Re-read the Google Drive gallery folder now instead of waiting up to an hour. */
export async function refreshGallery() {
  await requireAdmin();
  updateTag(GALLERY_TAG);
  revalidatePath("/gallery");
}
