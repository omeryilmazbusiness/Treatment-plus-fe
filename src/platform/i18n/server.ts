import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "@/shared/locale";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  for (const part of document.cookie.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/**
 * Clinic panel UI language: NEXT_LOCALE cookie, then the browser language,
 * then DEFAULT_LOCALE ("tr"). Runs in the browser (static export).
 */
export async function readUiLocale(): Promise<Locale> {
  return readUiLocaleSync();
}

export function readUiLocaleSync(): Locale {
  const fromCookie = readCookie(LOCALE_COOKIE);
  if (isLocale(fromCookie)) return fromCookie;
  if (typeof navigator !== "undefined") {
    for (const lang of navigator.languages ?? [navigator.language]) {
      const base = lang?.split("-")[0]?.toLowerCase();
      if (isLocale(base)) return base;
    }
  }
  return DEFAULT_LOCALE;
}
