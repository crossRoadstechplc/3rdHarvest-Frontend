import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // CSV imports of the participant list are sent through a server action
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
