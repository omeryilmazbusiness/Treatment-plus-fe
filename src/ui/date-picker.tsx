"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

const TR_MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

const TR_MONTHS_SHORT = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

const TR_WEEKDAYS = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pa"];

export interface DatePickerProps {
  value?: string; // ISO YYYY-MM-DD
  onChange: (isoDate: string) => void;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  title?: string;
  className?: string;
}

function parseIsoDate(iso?: string): { year: number; month: number; day: number } | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatDisplayDate(iso?: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  const d = String(parsed.day).padStart(2, "0");
  const m = String(parsed.month + 1).padStart(2, "0");
  return `${d}.${m}.${parsed.year}`;
}

function getTodayParts(): { year: number; month: number; day: number } {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(),
    day: now.getDate(),
  };
}

interface CalendarCell {
  year: number;
  month: number;
  day: number;
  iso: string;
  isCurrentMonth: boolean;
}

function buildCalendarGrid(year: number, month: number): CalendarCell[] {
  // Monday = 0 ... Sunday = 6
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDate = new Date(year, month, 0);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  const daysInPrevMonth = prevMonthDate.getDate();

  const nextMonthDate = new Date(year, month + 1, 1);
  const nextYear = nextMonthDate.getFullYear();
  const nextMonth = nextMonthDate.getMonth();

  const cells: CalendarCell[] = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    cells.push({
      year: prevYear,
      month: prevMonth,
      day,
      iso: toIsoDate(prevYear, prevMonth, day),
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      year,
      month,
      day,
      iso: toIsoDate(year, month, day),
      isCurrentMonth: true,
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({
      year: nextYear,
      month: nextMonth,
      day: nextDay,
      iso: toIsoDate(nextYear, nextMonth, nextDay),
      isCurrentMonth: false,
    });
    nextDay++;
  }

  return cells;
}

export function DatePicker({
  value = "",
  onChange,
  disabled = false,
  placeholder = "Tarih seçin",
  ariaLabel = "Tarih seçimi",
  title = "Seans Tarihi",
  className = "",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [alignRight, setAlignRight] = useState(false);

  const initialParts = parseIsoDate(value) ?? getTodayParts();
  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);

  const containerRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => getTodayParts(), []);
  const todayIso = toIsoDate(today.year, today.month, today.day);
  const cells = useMemo(() => buildCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const displayValue = formatDisplayDate(value);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      const target = parseIsoDate(value) ?? getTodayParts();
      setViewYear(target.year);
      setViewMonth(target.month);
      setShowMonthPicker(false);

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const popoverHeight = 340;
        const popoverWidth = 280;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        setOpenUpward(spaceBelow < popoverHeight && spaceAbove > spaceBelow);
        setAlignRight(rect.left + popoverWidth > window.innerWidth - 12);
      }
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setShowMonthPicker(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setShowMonthPicker(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handlePrevMonth = () => {
    if (showMonthPicker) {
      setViewYear((y) => y - 1);
      return;
    }
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (showMonthPicker) {
      setViewYear((y) => y + 1);
      return;
    }
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectIso = (iso: string) => {
    onChange(iso);
    setIsOpen(false);
    setShowMonthPicker(false);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (disabled) return;
    onChange("");
    setIsOpen(false);
    setShowMonthPicker(false);
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        title={title}
        className={`group flex items-center gap-2 rounded-xl border bg-white px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-75 ${
          isOpen
            ? "border-[#0b1f4d] ring-2 ring-[#0b1f4d]/10 text-slate-900"
            : "border-slate-200/90 text-slate-700 hover:border-slate-300 hover:bg-slate-50/40"
        }`}
      >
        <Calendar
          className={`size-3.5 shrink-0 transition ${
            isOpen || displayValue
              ? "text-[#0b1f4d]"
              : "text-slate-400 group-hover:text-slate-600"
          }`}
        />
        <span className={displayValue ? "text-slate-800 tabular-nums" : "text-slate-400 font-medium"}>
          {displayValue || placeholder}
        </span>
        {displayValue && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            onClick={handleClear}
            title="Tarihi temizle"
            className="ml-0.5 flex size-4 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-3" />
          </span>
        )}
      </button>

      {isOpen && !disabled && (
        <div
          className={`absolute z-50 w-[280px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xl shadow-slate-900/12 ring-1 ring-slate-900/5 ${
            alignRight ? "right-0 sm:left-0 sm:right-auto" : "left-0"
          } ${
            openUpward ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {/* Üst Ay / Yıl Navigasyonu */}
          <div className="mb-3 flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={showMonthPicker ? "Önceki yıl" : "Önceki ay"}
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"
            >
              <ChevronLeft className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowMonthPicker((prev) => !prev)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold text-slate-900 transition hover:bg-slate-100"
            >
              {showMonthPicker
                ? `${viewYear}`
                : `${TR_MONTHS[viewMonth]} ${viewYear}`}
            </button>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={showMonthPicker ? "Sonraki yıl" : "Sonraki ay"}
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {showMonthPicker ? (
            /* Hızlı Ay Seçici */
            <div className="grid grid-cols-3 gap-1.5 py-1">
              {TR_MONTHS_SHORT.map((label, idx) => {
                const isCurrent = idx === viewMonth;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setShowMonthPicker(false);
                    }}
                    className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition ${
                      isCurrent
                        ? "bg-[#0b1f4d] text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              {/* Haftanın Günleri */}
              <div className="mb-1.5 grid grid-cols-7 text-center">
                {TR_WEEKDAYS.map((dayName) => (
                  <div
                    key={dayName}
                    className="py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Günler Matrisi */}
              <div className="grid grid-cols-7 gap-0.5">
                {cells.map((cell) => {
                  const isSelected = value === cell.iso;
                  const isToday = cell.iso === todayIso;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => handleSelectIso(cell.iso)}
                      className={`relative flex size-8 mx-auto cursor-pointer items-center justify-center rounded-xl text-xs tabular-nums transition ${
                        isSelected
                          ? "bg-[#0b1f4d] font-bold text-white shadow-sm shadow-[#0b1f4d]/25"
                          : isToday
                            ? "bg-[#0b1f4d]/8 font-bold text-[#0b1f4d] ring-1 ring-inset ring-[#0b1f4d]/25 hover:bg-[#0b1f4d]/15"
                            : cell.isCurrentMonth
                              ? "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                              : "font-normal text-slate-300 hover:bg-slate-50 hover:text-slate-500"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Alt Aksiyonlar */}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              disabled={!value}
              onClick={() => handleClear()}
              className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Temizle
            </button>
            <button
              type="button"
              onClick={() => handleSelectIso(todayIso)}
              className="cursor-pointer rounded-lg bg-[#0b1f4d]/8 px-2.5 py-1 text-[11px] font-bold text-[#0b1f4d] transition hover:bg-[#0b1f4d]/15"
            >
              Bugün
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
