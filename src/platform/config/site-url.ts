/**
 * Public site URL baked in at build time (static export): canonical links,
 * hreflang, sitemap. Set APP_URL to the custom domain in production.
 */
export function siteUrl(): string {
  const url =
    process.env.APP_URL ||
    (process.env.RAILWAY_PUBLIC_DOMAIN
      ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
      : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
