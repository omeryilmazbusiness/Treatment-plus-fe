import type { MetadataRoute } from "next";

import { siteUrl } from "@/platform/config/site-url";
import { DEFAULT_LOCALE, LOCALES, localeHref } from "@/shared/locale";

export const dynamic = "force-static";

/** Public pages only; patient plans and panels are never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const abs = (path: string) => (path === "/" ? base : `${base}${path}`);
  const languages = {
    ...Object.fromEntries(LOCALES.map((code) => [code, abs(localeHref(code))])),
    "x-default": abs(localeHref(DEFAULT_LOCALE)),
  };

  return [
    ...LOCALES.map((code) => ({
      url: abs(localeHref(code)),
      changeFrequency: "weekly" as const,
      priority: code === DEFAULT_LOCALE ? 1 : 0.9,
      alternates: { languages },
    })),
    { url: abs("/ornekler/ultimate"), changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/ornekler/classic"), changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/claude"), changeFrequency: "monthly", priority: 0.6 },
    { url: abs("/privacy"), changeFrequency: "yearly", priority: 0.4 },
    { url: abs("/register"), changeFrequency: "monthly", priority: 0.6 },
  ];
}
