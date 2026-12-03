"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccessGate } from "@/components/AccessGate";

// QR access gate is DISABLED by default. Set NEXT_PUBLIC_ACCESS_GATE=on to
// bring it back. The admin area never uses it (it has its own login).
const ACCESS_GATE_ENABLED = process.env.NEXT_PUBLIC_ACCESS_GATE === "on";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const pathname = usePathname();
  const gated = ACCESS_GATE_ENABLED && !pathname.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{gated ? <AccessGate>{children}</AccessGate> : children}</TooltipProvider>
    </QueryClientProvider>
  );
}
