import type { NextConfig } from "next";

/**
 * Static export: `next build` writes `out/`, which the Go server in `server/`
 * serves together with the /v1 proxy and the session cookie. Security headers,
 * the /tr redirect and page guards live in that server (no Node at runtime).
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactCompiler: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
