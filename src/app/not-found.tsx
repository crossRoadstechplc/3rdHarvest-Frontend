import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-forest-deep text-white">
      <SiteHeader />
      <main className="container-bloom flex flex-1 flex-col items-start justify-center py-32">
        <h1 className="text-5xl font-semibold md:text-6xl">This page couldn’t be found.</h1>
        <p className="mt-4 max-w-md text-white/70">The link may be old, or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="rounded-full bg-gold px-6 py-3 font-semibold text-coffee hover:bg-[#e0b96c]">
            Back to home
          </Link>
          <Link href="/directory" className="rounded-full border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">
            Bloom Unit map
          </Link>
        </div>
      </main>
    </div>
  );
}
