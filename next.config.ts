import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home page is the static island site in public/ (see docs/island).
  async rewrites() {
    return [{ source: "/", destination: "/index.html" }];
  },
};

export default nextConfig;
