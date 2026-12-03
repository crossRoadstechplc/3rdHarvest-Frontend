import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login | Project BLOOM", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bloomBeige)] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <img src="/logo.png" alt="" className="h-10 w-auto" />
          <div>
            <h1 className="text-xl">Project BLOOM</h1>
            <p className="text-sm text-neutral-600">Admin area</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
