import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login | Project BLOOM", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bloomBeige)] px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-8 flex justify-center">
          <img src="/logo.png" alt="Project BLOOM admin" className="h-12 w-auto" />
        </h1>
        <LoginForm />
        <Link
          href="/"
          className="mt-5 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-black/5 hover:text-neutral-900"
        >
          <ArrowLeft className="size-4" />
          Back to site
        </Link>
      </div>
    </div>
  );
}
