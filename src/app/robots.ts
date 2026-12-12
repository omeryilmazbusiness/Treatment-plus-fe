import type { MetadataRoute } from "next";

import { siteUrl } from "@/platform/config/site-url";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Patient plans (/p, /viz) are PHI; the server also sends noindex.
      disallow: ["/app", "/admin", "/setup", "/login", "/terms", "/p/", "/viz/", "/pdf-view", "/api/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
