"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, X } from "lucide-react";

import {
  COUNTRY_OPTIONS,
  POPULAR_COUNTRY_CODES,
  type CountryOption,
} from "@/shared/countries";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  variant?: "default" | "pill";
  className?: string;
  onOpenChange?: (open: boolean) => void;
}

function normalizeText(input: string): string {
  return input
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");
}

export function CountrySelect({
  value,
  onChange,
  placeholder = "Ülke ara veya seçin…",
  variant = "default",
  className = "",
  onOpenChange,
}: CountrySelectProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [listMaxHeight, setListMaxHeight] = useState(184);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const computePlacement = () => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const shouldFlipUp = spaceBelow < 250 && spaceAbove > spaceBelow;
    const usable = Math.max(120, (shouldFlipUp ? spaceAbove : spaceBelow) - 68);
    setOpenUpward(shouldFlipUp);
    setListMaxHeight(Math.min(200, Math.floor(usable)));
  };

  const openDropdown = () => {
    computePlacement();
    setOpen(true);
    setActiveIndex(0);
    onOpenChange?.(true);
  };

  const closeDropdown = () => {
    setOpen(false);
    setIsTyping(false);
    setQuery("");
    onOpenChange?.(false);
  };

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setIsTyping(false);
        setQuery("");
        onOpenChange?.(false);
      }
    };
    const onResizeOrScroll = () => computePlacement();
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("resize", onResizeOrScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("resize", onResizeOrScroll);
    };
  }, [open, onOpenChange]);

  const selectedOption = useMemo(
    () => COUNTRY_OPTIONS.find((c) => c.name === value),
    [value]
  );

  const popularOptions = useMemo(
    () =>
      POPULAR_COUNTRY_CODES.map((code) =>
        COUNTRY_OPTIONS.find((c) => c.code === code)
      ).filter((c): c is CountryOption => Boolean(c)),
    []
  );

  const filtered = useMemo(() => {
    const q = normalizeText(isTyping ? query.trim() : "");
    if (!q) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter(
      (c) =>
        normalizeText(c.name).includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.dial && c.dial.includes(q))
    );
  }, [query, isTyping]);

  const handleSelect = (countryName: string) => {
    onChange(countryName);
    closeDropdown();
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeDropdown();
      inputRef.current?.blur();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openDropdown();
        return;
      }
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev + 1) % filtered.length
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openDropdown();
        return;
      }
      setActiveIndex((prev) =>
        filtered.length === 0
          ? 0
          : (prev - 1 + filtered.length) % filtered.length
      );
      return;
    }
    if (e.key === "Enter" && open && filtered.length > 0) {
      e.preventDefault();
      const target = filtered[activeIndex] ?? filtered[0];
      if (target) handleSelect(target.name);
    }
  };

  const displayValue = isTyping ? query : value;

  const wrapperClasses =
    variant === "pill"
      ? `flex h-11 w-full items-center gap-2 rounded-2xl px-3.5 text-sm transition ${
          open
            ? "bg-white ring-2 ring-[#0b1f4d]/20"
            : "bg-slate-50 ring-1 ring-slate-900/[0.06] hover:bg-slate-100/70"
        }`
      : `flex w-full items-center gap-2 rounded-xl border py-2 pl-3 pr-2.5 text-sm transition ${
          open
            ? "border-slate-900 bg-white ring-2 ring-slate-900/10"
            : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
        }`;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div
        className={wrapperClasses}
        onClick={() => {
          inputRef.current?.focus();
          if (!open) openDropdown();
        }}
      >
        {selectedOption && !isTyping ? (
          <span className="flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md bg-[#0b1f4d]/[0.08] px-1.5 font-mono text-[10px] font-bold tracking-wider text-[#0b1f4d]">
            {selectedOption.code === "OTHER" ? "••" : selectedOption.code}
          </span>
        ) : (
          <Globe className="size-4 shrink-0 text-slate-400" />
        )}

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label="Ülke"
          autoComplete="off"
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => {
            openDropdown();
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setIsTyping(true);
            setQuery(nextVal);
            setActiveIndex(0);
            if (!open) openDropdown();
            if (nextVal === "") {
              onChange("");
            }
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent py-0.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 outline-hidden"
        />

        {selectedOption?.dial && !isTyping && (
          <span className="shrink-0 font-mono text-[11px] font-medium text-slate-400">
            {selectedOption.dial}
          </span>
        )}

        {(value || (isTyping && query)) && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Ülke seçimini temizle"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
              setQuery("");
              setIsTyping(true);
              inputRef.current?.focus();
              if (!open) openDropdown();
            }}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="size-3" />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? "Listeyi kapat" : "Listeyi aç"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            if (open) {
              closeDropdown();
              inputRef.current?.blur();
            } else {
              inputRef.current?.focus();
              openDropdown();
            }
          }}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:text-[#0b1f4d]"
        >
          <ChevronDown
            className={`size-4 transition-transform duration-200 ${
              open ? "rotate-180 text-[#0b1f4d]" : ""
            }`}
          />
        </button>
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className={`absolute left-0 right-0 z-50 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_-12px_rgba(11,31,77,0.28)] ring-1 ring-slate-200/90 ${
            openUpward ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {/* Popular Quick Chips (shown when query is empty) */}
          {(!isTyping || !query.trim()) && (
            <div className="flex flex-wrap gap-1 border-b border-slate-100 bg-slate-50/60 px-2.5 py-2">
              {popularOptions.map((c) => {
                const active = c.name === value;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(c.name)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "bg-[#0b1f4d] text-white shadow-2xs"
                        : "bg-white text-slate-700 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-[#0b1f4d]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[9px] font-bold ${
                        active ? "text-white/80" : "text-slate-400"
                      }`}
                    >
                      {c.code}
                    </span>
                    <span>
                      {c.name === "Birleşik Arap Emirlikleri" ? "BAE" : c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Filtered Country List */}
          <div
            className="overflow-y-auto p-1.5 [scrollbar-width:thin]"
            style={{ maxHeight: `${listMaxHeight}px` }}
          >
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                Ülke bulunamadı
              </p>
            ) : (
              filtered.map((c, idx) => {
                const active = c.name === value;
                const highlighted = idx === activeIndex;
                return (
                  <button
                    key={c.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(c.name)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition ${
                      active
                        ? "bg-[#0b1f4d]/[0.08] text-[#0b1f4d]"
                        : highlighted
                          ? "bg-slate-100/80 text-slate-900"
                          : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold tracking-wider ${
                        active
                          ? "bg-[#0b1f4d] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {c.code === "OTHER" ? "••" : c.code}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                      {c.name}
                    </span>
                    {c.dial && (
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        {c.dial}
                      </span>
                    )}
                    {active && (
                      <Check
                        className="size-3.5 shrink-0 text-[#0b1f4d]"
                        strokeWidth={2.5}
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
