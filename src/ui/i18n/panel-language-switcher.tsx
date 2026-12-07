"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";

import { LOCALES, LOCALE_META, type Locale } from "@/shared/locale";

import { useUiLocale } from "./locale-provider";

const LABELS: Readonly<Record<Locale, string>> = {
  tr: "Panel dilini değiştir",
  en: "Change panel language",
  ar: "تغيير لغة اللوحة",
  ru: "Изменить язык панели",
};

export interface PanelLanguageSwitcherProps {
  readonly tone?: "light" | "dark";
  readonly className?: string;
}

export function PanelLanguageSwitcher({
  tone = "light",
  className = "",
}: PanelLanguageSwitcherProps) {
  const { locale, setLocale } = useUiLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const label = LABELS[locale];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-9 sm:w-auto sm:gap-1.5 sm:px-2.5 ${
          tone === "dark"
            ? "border-white/15 bg-white/10 text-white/90 hover:bg-white/15"
            : "border-slate-200/90 bg-white/90 text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
        }`}
      >
        <Languages
          aria-hidden="true"
          className={`size-4 ${tone === "dark" ? "text-sky-300" : "text-[#0b1f4d]"}`}
        />
        <span dir="ltr" className="hidden tracking-wide sm:inline">
          {LOCALE_META[locale].shortCode}
        </span>
      </button>

      {open ? (
        <ul
          id={menuId}
          aria-label={label}
          className="absolute end-0 top-full z-[90] mt-2 w-44 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-xl shadow-slate-900/10"
        >
          {LOCALES.map((code) => {
            const active = code === locale;
            const meta = LOCALE_META[code];
            return (
              <li key={code}>
                <button
                  type="button"
                  lang={code}
                  dir={meta.dir}
                  aria-current={active ? "true" : undefined}
                  onClick={() => {
                    setLocale(code);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-950"
                  }`}
                >
                  <span>{meta.nativeName}</span>
                  {active ? (
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
