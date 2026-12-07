"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export interface AdminSelectOption {
  readonly value: string;
  readonly label: string;
  readonly hint?: string;
}

export interface AdminSelectProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly options: readonly AdminSelectOption[];
  readonly placeholder?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly triggerClassName?: string;
  readonly menuAlign?: "left" | "right";
}

export function AdminSelect({
  value,
  onChange,
  options,
  placeholder = "Seçiniz",
  ariaLabel,
  className = "",
  triggerClassName = "",
  menuAlign = "left",
}: AdminSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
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
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2 text-left text-sm transition-all focus-visible:outline-none ${
          open
            ? "border-[#0b1f4d] text-slate-950 ring-3 ring-[#0b1f4d]/10"
            : "border-slate-200/90 text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50/70 hover:text-slate-950"
        } ${triggerClassName}`}
      >
        <span className="truncate font-medium">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-[#0b1f4d]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full z-[90] mt-1.5 max-h-64 w-max min-w-full max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(11,31,77,0.22)] ring-1 ring-slate-900/[0.04] backdrop-blur-xl ${
            menuAlign === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "bg-[#0b1f4d]/[0.08] font-semibold text-[#0b1f4d]"
                      : "font-medium text-slate-700 hover:bg-slate-100/80 hover:text-slate-950"
                  }`}
                >
                  <span className="min-w-0 truncate">
                    {opt.label}
                    {opt.hint ? (
                      <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                        {opt.hint}
                      </span>
                    ) : null}
                  </span>
                  {active ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-[#0b1f4d]"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
