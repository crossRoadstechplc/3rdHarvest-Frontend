"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

/**
 * React resets a <form action> after every submit, and <select>s don't pick
 * their defaultValue up again. Use the returned number as the form's `key`
 * so it remounts with fresh defaults (e.g. the values echoed back on error).
 */
export function useRemountKey(dep: unknown): number {
  const [prev, setPrev] = useState(dep);
  const [key, setKey] = useState(0);
  if (dep !== prev) {
    setPrev(dep);
    setKey(key + 1);
  }
  return key;
}
import { cn } from "@/lib/utils";
import { btn, inputClass } from "./ui";
import type { ActionState } from "@/lib/admin/validation";

export function SubmitButton({
  children,
  pendingText = "Saving…",
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: keyof typeof btn;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn(btn[variant], className)}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormAlert({ state }: { state: ActionState | undefined }) {
  if (!state?.error && !state?.message) return null;
  return (
    <div
      role={state.error ? "alert" : "status"}
      className={cn(
        "rounded-lg px-4 py-3 text-sm",
        state.error ? "bg-red-50 text-red-800 ring-1 ring-red-200" : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
      )}
    >
      {state.error ?? state.message}
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, name, error, hint, required, className, ...input }: FieldProps) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm font-medium text-neutral-800">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      <input
        name={name}
        required={required}
        aria-invalid={!!error}
        className={cn(inputClass, error && "border-red-400")}
        {...input}
      />
      {error ? (
        <span className="mt-1 block text-xs text-red-700">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-neutral-500">{hint}</span>
      ) : null}
    </label>
  );
}

type SelectProps = {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({ label, name, error, required, className, children, ...select }: SelectProps) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm font-medium text-neutral-800">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      <select name={name} required={required} className={cn(inputClass, error && "border-red-400")} {...select}>
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  );
}

/** A button that asks for confirmation before submitting its form. */
export function ConfirmButton({ message, children, className }: { message: string; children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className ?? btn.danger}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
