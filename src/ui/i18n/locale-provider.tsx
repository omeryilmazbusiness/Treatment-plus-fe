"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  LOCALE_META,
  type Locale,
  type TextDirection,
} from "@/shared/locale";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function readBrowserLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${LOCALE_COOKIE}=`));
  if (!match) return null;
  const val = decodeURIComponent(match.slice(LOCALE_COOKIE.length + 1));
  return isLocale(val) ? val : null;
}

function writeBrowserLocaleCookie(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; samesite=lax`;
}

export interface UiLocaleContextValue {
  readonly locale: Locale;
  readonly dir: TextDirection;
  readonly isRtl: boolean;
  readonly setLocale: (next: Locale) => void;
}

const UiLocaleContext = createContext<UiLocaleContextValue>({
  locale: DEFAULT_LOCALE,
  dir: "ltr",
  isRtl: false,
  setLocale: () => {},
});

const localeListeners = new Set<(next: Locale) => void>();

function subscribeLocale(listener: (next: Locale) => void): () => void {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function notifyLocaleListeners(next: Locale) {
  for (const listener of localeListeners) {
    listener(next);
  }
}

export function UiLocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  readonly initialLocale?: Locale;
  readonly children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    let active = true;
    const fromCookie = readBrowserLocaleCookie();
    if (fromCookie && fromCookie !== initialLocale) {
      queueMicrotask(() => {
        if (active) setLocaleState(fromCookie);
      });
    }
    const unsub = subscribeLocale((next) => {
      setLocaleState(next);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [initialLocale]);

  const setLocale = useCallback(
    (next: Locale) => {
      writeBrowserLocaleCookie(next);
      notifyLocaleListeners(next);
      router.refresh();
    },
    [router]
  );

  const value = useMemo<UiLocaleContextValue>(() => {
    const dir = LOCALE_META[locale].dir;
    return {
      locale,
      dir,
      isRtl: dir === "rtl",
      setLocale,
    };
  }, [locale, setLocale]);

  return (
    <UiLocaleContext.Provider value={value}>
      {children}
    </UiLocaleContext.Provider>
  );
}

export function useUiLocale(): UiLocaleContextValue {
  return useContext(UiLocaleContext);
}

/**
 * Mounts on clinic panel, auth, and setup pages so `<html lang dir>` and Arabic
 * typography stay synchronized with the selected UI language without interfering
 * with landing or patient `/p/[token]` pages.
 */
export function PanelDocumentLocale() {
  const { locale, dir } = useUiLocale();

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    root.classList.toggle("font-arabic", locale === "ar");
    return () => {
      root.classList.remove("font-arabic");
    };
  }, [locale, dir]);

  return null;
}

/**
 * Formats a localized string by replacing `{key}` placeholders.
 */
export function formatMessage(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

export function localeToIntl(locale: Locale): string {
  switch (locale) {
    case "en":
      return "en-US";
    case "ar":
      return "ar-SA";
    case "ru":
      return "ru-RU";
    default:
      return "tr-TR";
  }
}
