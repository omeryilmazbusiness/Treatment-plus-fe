import type { NextConfig } from "next";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  experimental: {
    turbopackFileSystemCacheForDev: false,
    // Medya yükleme (BE 5 MB) + multipart overhead; istemci ayrıca 5 MB doğrular.
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080";
    return [
      {
        source: "/v1/viz/:path*",
        destination: `${backendUrl}/v1/viz/:path*`,
      },
    ];
  },
  async redirects() {
    // Varsayılan dil (tr) kök yolda yayınlanır; /tr kopya içerik oluşturmasın.
    return [{ source: "/tr", destination: "/", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      {
        source: "/p/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }, ...security],
      },
    ];
  },
};

export default nextConfig;
