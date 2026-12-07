"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Construction, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn, Card, inputClass } from "@/components/admin/ui";
import { FormAlert } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin/validation";
import type { SiteStatus } from "@/lib/maintenance";
import { updateSiteStatus } from "./actions";

function Buttons({ on }: { on: boolean }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-2">
      {/* The clicked button decides the new state; the note is saved with it. */}
      <button
        type="submit"
        name="maintenance"
        value={on ? "off" : "on"}
        disabled={pending}
        className={on ? btn.primary : cn(btn.primary, "bg-amber-600")}
      >
        {pending ? "Saving…" : on ? "Turn maintenance off" : "Turn maintenance on"}
      </button>
      <button type="submit" name="maintenance" value={on ? "on" : "off"} disabled={pending} className={btn.secondary}>
        Save note only
      </button>
    </div>
  );
}

export function SiteStatusForm({ status }: { status: SiteStatus }) {
  const [state, action] = useActionState<ActionState, FormData>(updateSiteStatus, {});
  const on = status.maintenance;
  const message = state.values?.message ?? status.message ?? "";

  return (
    <form action={action} className="space-y-4">
      <Card className={cn(on ? "border-amber-300 bg-amber-50" : "border-emerald-200 bg-emerald-50")}>
        <div className="flex items-start gap-4">
          <span
            className={cn(
              "grid h-11 w-11 shrink-0 place-items-center rounded-full",
              on ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700",
            )}
          >
            {on ? <Construction className="h-5 w-5" /> : <Globe className="h-5 w-5" />}
          </span>
          <div>
            <p className={cn("text-lg font-semibold", on ? "text-amber-900" : "text-emerald-900")} role="status">
              {on ? "Maintenance mode is on" : "The site is live"}
            </p>
            <p className={cn("mt-1 text-sm", on ? "text-amber-800" : "text-emerald-800")}>
              {on
                ? "Everyone sees the “under construction” page, you included. From there, choose “View the site” to check your changes; only signed-in admins can."
                : "Everyone sees the full site and the Bloom Unit map."}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-neutral-800">Note for visitors (optional)</span>
          <textarea
            key={message}
            name="message"
            rows={3}
            maxLength={300}
            defaultValue={message}
            placeholder="For example: We’re adding new Bloom Units to the map. Back soon."
            className={inputClass}
          />
          <span className="mt-1 block text-xs text-neutral-500">Shown under the heading on the maintenance page.</span>
        </label>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Buttons on={on} />
          <a href="/maintenance?preview=1" target="_blank" rel="noreferrer" className={btn.link}>
            Preview the maintenance page
          </a>
        </div>
      </Card>

      <FormAlert state={state} />
    </form>
  );
}
