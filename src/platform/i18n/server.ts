import "server-only";

import { cookies, headers } from "next/headers";

import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "@/shared/locale";

function parseAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  const parts = header.split(",");
  for (const part of parts) {
    const raw = part.split(";")[0]?.trim().toLowerCase() ?? "";
    const base = raw.split("-")[0] ?? "";
    if (isLocale(base)) return base;
  }
  return null;
}

/**
 * Reads the clinic panel UI language on the server from NEXT_LOCALE cookie,
 * falling back to Accept-Language and finally DEFAULT_LOCALE ("tr").
 * Must be called inside a dynamic context (e.g. Server Action or after connection()).
 */
export async function readUiLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    const fromCookie = store.get(LOCALE_COOKIE)?.value;
    if (isLocale(fromCookie)) {
      return fromCookie;
    }
  } catch {
    // Ignore outside request context
  }

  try {
    const h = await headers();
    const fromHeader = parseAcceptLanguage(h.get("accept-language"));
    if (fromHeader) return fromHeader;
  } catch {
    // Ignore outside request context
  }

  return DEFAULT_LOCALE;
}
