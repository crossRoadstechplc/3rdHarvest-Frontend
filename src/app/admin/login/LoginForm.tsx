"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FormAlert, SubmitButton } from "@/components/admin/form";
import { inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { login } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-neutral-800">
          Password<span className="text-red-600"> *</span>
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus
            className={cn(inputClass, "pr-11")}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-neutral-500 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-400"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      <FormAlert state={state} />
      <SubmitButton pendingText="Signing in…" className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}
