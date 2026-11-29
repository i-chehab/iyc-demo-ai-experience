import type { NextConfig } from "next";

// Static export: the whole demo is pre-rendered HTML + client JS.
// No server, no API routes, no external calls.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
