"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FlaskConical,
  Globe,
  Hotel,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";

import type { UltimatePlanDTO } from "@/modules/share/domain/share";
import type { TreatmentGuideItem } from "@/ui/pdf-templates/booklet-pages";
import type {
  PresentationCopy,
  ToothConditionKey,
  ToothStatusMeta,
  WebTheme,
} from "./presentation-copy";

/* -------------------------------------------------------------------------- */
/* 0. SUBTLE MINIMAL THEME MOTIF (Hero Corner Decoration for all 6 Themes)    */
/* -------------------------------------------------------------------------- */
export function ThemeHeroMotif({ theme }: { theme: WebTheme }) {
  switch (theme.templateId) {
    case "modern-geometric":
      return (
        <svg
          className="pointer-events-none absolute -top-6 -right-6 size-44 opacity-20"
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="90,12 158,51 158,129 90,168 22,129 22,51"
            stroke={theme.accent}
            strokeWidth="1.5"
          />
          <polygon
            points="90,34 139,62 139,118 90,146 41,118 41,62"
            stroke={theme.primary}
            strokeWidth="1"
          />
        </svg>
      );

    case "royal-gold": // TEKNO
      return (
        <svg
          className="pointer-events-none absolute top-0 right-0 h-40 w-56 opacity-25"
          viewBox="0 0 220 160"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M220 24 H150 L124 50 H70"
            stroke={theme.accent}
            strokeWidth="1.5"
          />
          <path
            d="M220 62 H172 L148 86 H112"
            stroke={theme.primary}
            strokeWidth="1.2"
          />
          <circle cx="70" cy="50" r="3.5" fill={theme.accent} />
          <circle cx="112" cy="86" r="3" fill={theme.primary} />
        </svg>
      );

    case "noir-gold": // PREMİUM
      return (
        <svg
          className="pointer-events-none absolute top-3 right-3 size-32 opacity-30"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <path d="M40 8 H112 V80" stroke={theme.accent} strokeWidth="1.5" />
          <path d="M56 16 H104 V64" stroke={theme.accent} strokeWidth="0.9" />
        </svg>
      );

    case "liquid-art": // SOFT
      return (
        <svg
          className="pointer-events-none absolute -top-4 -right-4 h-40 w-56 opacity-35"
          viewBox="0 0 220 160"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 0 C 90 50, 150 20, 220 80 L220 0 Z"
            fill={theme.badgeBg}
          />
          <path
            d="M70 0 C 115 44, 165 30, 220 96"
            stroke={theme.accent}
            strokeWidth="1.2"
          />
        </svg>
      );

    case "botanical-serenity": // NATURE
      return (
        <svg
          className="pointer-events-none absolute top-0 right-0 size-40 opacity-25"
          viewBox="0 0 160 160"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M150 10 C 110 26, 86 62, 74 118"
            stroke={theme.accent}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M118 36 C 102 22, 86 24, 82 40 C 98 44, 110 42, 118 36 Z"
            fill={theme.badgeBg}
            stroke={theme.accent}
            strokeWidth="1"
          />
          <path
            d="M96 68 C 114 58, 128 66, 124 82 C 110 82, 100 76, 96 68 Z"
            fill={theme.badgeBg}
            stroke={theme.accent}
            strokeWidth="1"
          />
        </svg>
      );

    default:
      return null;
  }
}

const UPPER_LEFT_ORDER = ["11", "12", "13", "14", "15", "16", "17", "18"];
const UPPER_RIGHT_ORDER = ["21", "22", "23", "24", "25", "26", "27", "28"];
const LOWER_LEFT_ORDER = ["41", "42", "43", "44", "45", "46", "47", "48"];
const LOWER_RIGHT_ORDER = ["31", "32", "33", "34", "35", "36", "37", "38"];

function cleanText(val?: string | null): string {
  const t = (val || "").trim();
  if (!t || t === "—" || t === "-") return "";
  return t;
}

/* -------------------------------------------------------------------------- */
/* 1. ABOUT CLINIC & CLINIC IN NUMBERS (PDF Pages 4 & 5)                      */
/* -------------------------------------------------------------------------- */
export function AboutClinicAndStatsSection({
  clinic,
  copy,
  theme,
}: {
  clinic: UltimatePlanDTO["clinic"];
  copy: PresentationCopy;
  theme: WebTheme;
}) {
  const accentColor = theme.primary;
  const welcome = cleanText(clinic?.welcome_body);
  const intro = cleanText(clinic?.intro);
  let aboutText = cleanText(clinic?.about_text);
  if (!aboutText || aboutText === welcome || aboutText === intro) {
    aboutText = copy.aboutDefault;
  }

  const validHighlights = (clinic?.highlights || []).filter(
    (st) => cleanText(st?.value) && cleanText(st?.label)
  );
  const stats =
    validHighlights.length > 0
      ? validHighlights.slice(0, 6)
      : copy.defaultHighlights;

  const hasAboutImage = Boolean(cleanText(clinic?.about_key));

  const gridColsClass =
    stats.length === 4
      ? "grid-cols-2 sm:grid-cols-4"
      : stats.length === 2
        ? "grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3";

  return (
    <section
      id="clinic-about"
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl border bg-white shadow-xs"
      style={{ borderColor: theme.cardBorder }}
    >
      {/* Top Editorial Band: Text + Full-Bleed Blended Clinic Photo */}
      <div className="relative overflow-hidden">
        {hasAboutImage && (
          <div className="relative h-48 sm:h-60 lg:h-auto lg:absolute lg:inset-y-0 lg:end-0 lg:w-[54%] overflow-hidden bg-slate-100">
            <img
              src={`/api/media/${clinic.about_key}`}
              alt={clinic?.name || copy.aboutTitle}
              className="size-full object-cover object-center"
            />
            {/* Mobile bottom fade */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/65 to-transparent lg:hidden" />
            {/* Desktop left & bottom seamless fade into white */}
            <div className="pointer-events-none hidden lg:block absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-white via-white/20 to-transparent" />
            <div className="pointer-events-none hidden lg:block absolute inset-y-0 start-0 w-32 xl:w-40 bg-gradient-to-r rtl:bg-gradient-to-l from-white via-white/80 to-transparent" />
            <div className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/40 to-transparent" />
          </div>
        )}

        <div
          className={
            hasAboutImage
              ? "relative z-10 px-4 pt-2 pb-5 sm:px-8 sm:pt-3 sm:pb-7 lg:py-8 lg:max-w-[56%] space-y-3.5"
              : "relative z-10 p-4 sm:p-8 space-y-3.5"
          }
        >
          <div className="flex items-center gap-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
              style={{ backgroundColor: accentColor }}
            >
              <Building2 className="size-4" />
            </span>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {copy.aboutEyebrow}
              </span>
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-snug">
                {copy.aboutTitle}
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {aboutText}
          </p>
        </div>
      </div>

      {/* Integrated Editorial Metrics Strip */}
      <div className="border-t border-slate-100 px-4 py-5 sm:px-8 sm:py-6">
        <div className={`grid ${gridColsClass} gap-x-6 gap-y-5`}>
          {stats.map((st, idx) => (
            <div
              key={`${st.label}-${idx}`}
              className="flex flex-col justify-center min-w-0 ps-3.5 border-s-2"
              style={{ borderColor: theme.cardBorder }}
            >
              <div
                className="text-lg sm:text-2xl font-extrabold tracking-tight leading-none tabular-nums"
                style={{ color: accentColor }}
              >
                {st.value}
              </div>
              <div className="mt-1.5 text-[11px] sm:text-xs font-medium text-slate-500 leading-snug">
                {st.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. CLINICAL DIAGNOSIS SUMMARY & X-RAY LIGHTBOX (PDF Pages 8 & 9)           */
/* -------------------------------------------------------------------------- */
export function ClinicalDiagnosisSummary({
  toothConditions,
  toothFindingsMap,
  generalDiagnoses,
  xrayKey,
  statusMap,
  copy,
  selectedTooth,
  onSelectTooth,
}: {
  toothConditions: Record<string, ToothConditionKey>;
  toothFindingsMap: Record<string, { status: string; note: string }>;
  generalDiagnoses: string[];
  xrayKey?: string;
  statusMap: Record<ToothConditionKey, ToothStatusMeta>;
  copy: PresentationCopy;
  selectedTooth?: string | null;
  onSelectTooth: (tooth: string) => void;
}) {
  const [showAllTeeth, setShowAllTeeth] = useState(false);
  const [xrayZoomOpen, setXrayZoomOpen] = useState(false);

  useEffect(() => {
    if (!xrayZoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setXrayZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [xrayZoomOpen]);

  const affectedEntries = useMemo(() => {
    const upper = [...UPPER_LEFT_ORDER, ...UPPER_RIGHT_ORDER]
      .filter((t) => {
        const c = toothConditions[t];
        return Boolean(c && c !== "intact");
      })
      .map((t) => ({
        tooth: t,
        cond: (toothConditions[t] ?? "intact") as ToothConditionKey,
        note: toothFindingsMap[t]?.note || "",
      }));

    const lower = [...LOWER_LEFT_ORDER, ...LOWER_RIGHT_ORDER]
      .filter((t) => {
        const c = toothConditions[t];
        return Boolean(c && c !== "intact");
      })
      .map((t) => ({
        tooth: t,
        cond: (toothConditions[t] ?? "intact") as ToothConditionKey,
        note: toothFindingsMap[t]?.note || "",
      }));

    return { upper, lower, total: upper.length + lower.length };
  }, [toothConditions, toothFindingsMap]);

  const hasXray = Boolean(cleanText(xrayKey));

  return (
    <div className="space-y-4 pt-4 border-t border-slate-100">
      {/* Header + Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-slate-700" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {copy.diagnosisTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAllTeeth((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 transition"
        >
          {showAllTeeth ? (
            <>
              <ChevronUp className="size-3.5" />
              {copy.allTeethToggleHide}
            </>
          ) : (
            <>
              <ChevronDown className="size-3.5" />
              {copy.allTeethToggleShow}
            </>
          )}
        </button>
      </div>

      {/* General Diagnoses Pills (only if clinician added notes) OR All-Intact Notice */}
      {generalDiagnoses.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {generalDiagnoses.map((diag, idx) => (
            <span
              key={idx}
              className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              {diag}
            </span>
          ))}
        </div>
      ) : affectedEntries.total === 0 ? (
        <div className="rounded-2xl bg-slate-50/80 border border-slate-100 px-4 py-3 text-xs text-slate-600 leading-relaxed">
          {copy.allIntactSummary}
        </div>
      ) : null}

      {/* Affected Teeth Compact Summary OR Full 32-Tooth Grid */}
      {!showAllTeeth ? (
        affectedEntries.total > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {affectedEntries.upper.length > 0 && (
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {copy.upperJaw}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    {affectedEntries.upper.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {affectedEntries.upper.map(({ tooth, cond }) => {
                    const meta = statusMap[cond];
                    const isSelected = selectedTooth === tooth;
                    return (
                      <button
                        key={tooth}
                        type="button"
                        onClick={() => onSelectTooth(tooth)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                          isSelected
                            ? "ring-2 ring-slate-900/20 shadow-2xs scale-[1.02]"
                            : "hover:opacity-85"
                        } ${meta.badgeClass}`}
                      >
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        <span className="font-mono font-bold">#{tooth}</span>
                        <span className="font-normal">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {affectedEntries.lower.length > 0 && (
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {copy.lowerJaw}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    {affectedEntries.lower.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {affectedEntries.lower.map(({ tooth, cond }) => {
                    const meta = statusMap[cond];
                    const isSelected = selectedTooth === tooth;
                    return (
                      <button
                        key={tooth}
                        type="button"
                        onClick={() => onSelectTooth(tooth)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                          isSelected
                            ? "ring-2 ring-slate-900/20 shadow-2xs scale-[1.02]"
                            : "hover:opacity-85"
                        } ${meta.badgeClass}`}
                      >
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        <span className="font-mono font-bold">#{tooth}</span>
                        <span className="font-normal">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: copy.upperJaw,
              left: UPPER_LEFT_ORDER,
              right: UPPER_RIGHT_ORDER,
            },
            {
              title: copy.lowerJaw,
              left: LOWER_LEFT_ORDER,
              right: LOWER_RIGHT_ORDER,
            },
          ].map((jaw) => (
            <div
              key={jaw.title}
              className="rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3 sm:p-3.5 space-y-2"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 pb-1 border-b border-slate-200/70">
                {jaw.title}
              </div>
              <div className="grid grid-cols-2 gap-x-2.5 sm:gap-x-4 text-[11px]">
                {[jaw.left, jaw.right].map((col, cIdx) => (
                  <div key={cIdx} className="divide-y divide-slate-200/60 min-w-0">
                    {col.map((t) => {
                      const cond = toothConditions[t] || "intact";
                      const meta = statusMap[cond];
                      const isIntact = cond === "intact";
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onSelectTooth(t)}
                          className={`w-full cursor-pointer py-1.5 px-1 flex items-center justify-between gap-1.5 text-left hover:bg-white rounded transition ${
                            isIntact
                              ? "text-slate-400"
                              : "text-slate-900 font-semibold"
                          }`}
                        >
                          <span className="font-mono shrink-0">{t}</span>
                          <span className="inline-flex items-center gap-1 min-w-0 truncate">
                            <span
                              className="size-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: meta.dotColor }}
                            />
                            <span className="truncate">{meta.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Panoramic X-Ray Preview + Lightbox */}
      {hasXray && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
          <button
            type="button"
            onClick={() => setXrayZoomOpen(true)}
            className="group relative block w-full cursor-zoom-in"
          >
            <img
              src={`/api/media/${xrayKey}`}
              alt={copy.xrayLabel}
              className="w-full h-auto max-h-[360px] object-contain opacity-95 group-hover:opacity-100 transition"
            />
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur-xs border border-white/10">
              <Maximize2 className="size-3" />
              {copy.xrayZoomHint}
            </span>
          </button>
          <div className="px-4 py-2.5 bg-slate-900/90 text-slate-300 text-[11px] flex items-center justify-between">
            <span>{copy.xrayLabel}</span>
            <span className="font-mono text-slate-400">{copy.xrayArchive}</span>
          </div>
        </div>
      )}

      {xrayZoomOpen &&
        hasXray &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/92 p-2 sm:p-6 backdrop-blur-md"
            onClick={() => setXrayZoomOpen(false)}
          >
            <div
              className="relative flex w-full max-w-5xl max-h-[92dvh] flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-slate-950 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/90 px-4 py-3 sm:px-5">
                <span className="text-xs sm:text-sm font-semibold text-slate-200 truncate">
                  {copy.xrayLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setXrayZoomOpen(false)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 transition"
                >
                  <X className="size-4" />
                  <span>{copy.closeLabel}</span>
                </button>
              </div>
              <div className="flex flex-1 items-center justify-center overflow-auto touch-pinch-zoom bg-black p-2 sm:p-5">
                <img
                  src={`/api/media/${xrayKey}`}
                  alt={copy.xrayLabel}
                  className="max-h-[78dvh] w-full object-contain rounded-xl"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. TREATMENT GUIDES, ALL-ON-4 / BRIDGE PROTOCOL, MATERIALS & CARE          */
/*    (PDF Pages 11, 13, Treatment Info, Education, Materials, Aftercare)     */
/* -------------------------------------------------------------------------- */
export function TreatmentGuidesAndCareSection({
  guides,
  showAllOn4,
  showPermanentBridge,
  copy,
  theme,
}: {
  guides: TreatmentGuideItem[];
  showAllOn4: boolean;
  showPermanentBridge: boolean;
  copy: PresentationCopy;
  theme: WebTheme;
}) {
  const accentColor = theme.primary;
  return (
    <section
      id="treatment-guide"
      className="rounded-2xl sm:rounded-3xl border bg-white p-5 sm:p-8 shadow-xs divide-y divide-slate-100"
      style={{ borderColor: theme.cardBorder }}
    >
      {/* Dynamic Procedure Guides — clean, balanced vertical list */}
      {guides.length > 0 && (
        <div className="py-5 sm:py-6 first:pt-0 divide-y divide-slate-100">
          {guides.map((guide, idx) => (
            <div
              key={guide.id}
              className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
            >
              <span
                className="font-mono text-xs font-extrabold tracking-wider pt-0.5 shrink-0 tabular-nums"
                style={{ color: accentColor }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {guide.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {guide.summary}
                </p>
                {guide.careNote && (
                  <p className="pt-1 text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
                    <CheckCircle2
                      className="size-3.5 shrink-0 mt-0.5 opacity-75"
                      style={{ color: accentColor }}
                    />
                    <span>
                      <span className="font-semibold text-slate-700 me-1">
                        {copy.careNoteLabel}
                      </span>
                      {guide.careNote}
                    </span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All-on-4 Biomechanical Summary + Minimal SVG Architecture Diagram */}
      {showAllOn4 && (
        <div className="py-5 sm:py-6 first:pt-0">
          <div className="flex flex-col md:flex-row gap-5 md:items-center">
            {/* Minimal Vector Diagram: 4 Angled Implants + Arch Load Distribution */}
            <div className="md:w-52 shrink-0 rounded-2xl bg-slate-50/70 border border-slate-100 p-4 flex flex-col items-center justify-center">
              <svg
                viewBox="0 0 200 96"
                className="w-full max-w-[180px] h-auto"
                fill="none"
                aria-hidden="true"
              >
                {/* Arch / Bridge Bar */}
                <path
                  d="M24 30 C 56 14, 144 14, 176 30"
                  stroke={accentColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* 4 Implants (2 vertical anterior, 2 angled posterior at 30°) */}
                <line x1="42" y1="30" x2="54" y2="74" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                <line x1="82" y1="22" x2="82" y2="74" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                <line x1="118" y1="22" x2="118" y2="74" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                <line x1="158" y1="30" x2="146" y2="74" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                {/* Bone Line */}
                <path
                  d="M18 52 Q 100 42 182 52"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Abutment Dots */}
                <circle cx="42" cy="30" r="4" fill={accentColor} />
                <circle cx="82" cy="22" r="4" fill={accentColor} />
                <circle cx="118" cy="22" r="4" fill={accentColor} />
                <circle cx="158" cy="30" r="4" fill={accentColor} />
              </svg>
              <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {copy.allOn4Badge}
              </span>
            </div>

            <div className="flex-1 space-y-3.5">
              <h4 className="text-sm sm:text-base font-bold text-slate-900">
                {copy.allOn4Title}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {copy.allOn4Points.map((pt, i) => (
                  <div
                    key={i}
                    className="ps-3.5 border-s-2 space-y-1"
                    style={{ borderColor: theme.cardBorder }}
                  >
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2
                        className="size-3.5 shrink-0"
                        style={{ color: accentColor }}
                      />
                      {pt.title}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Bridge & 4-Step Check-up Protocol */}
      {showPermanentBridge && (
        <div className="py-5 sm:py-6 first:pt-0 space-y-4">
          <div>
            <h4 className="text-sm sm:text-base font-bold tracking-tight text-slate-900">
              {copy.bridgeTitle}
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {copy.bridgeSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
            {copy.checkupItems.map((item, idx) => (
              <div
                key={idx}
                className="ps-3.5 border-s-2 space-y-1"
                style={{ borderColor: theme.cardBorder }}
              >
                <span
                  className="block font-mono text-[11px] font-extrabold tracking-wider tabular-nums"
                  style={{ color: accentColor }}
                >
                  0{idx + 1}
                </span>
                <div className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">
                  {item.title}
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unified Materials & Aftercare Footer */}
      <div className="pt-5 sm:pt-6 first:pt-0 grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-slate-900">
            <ShieldCheck className="size-4 shrink-0" style={{ color: accentColor }} />
            <span>{copy.materialsTitle}</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            {copy.materialsBody}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-slate-900">
            <Stethoscope className="size-4 shrink-0" style={{ color: accentColor }} />
            <span>{copy.aftercareTitle}</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            {copy.aftercareBody}
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. TARGET SMILE DESIGN SECTION (PDF Page 17)                               */
/* -------------------------------------------------------------------------- */
export function TargetSmileSection({
  smileResultKey,
  copy,
  theme,
}: {
  smileResultKey?: string;
  copy: PresentationCopy;
  theme: WebTheme;
}) {
  const accentColor = theme.primary;
  const hasPhoto = Boolean(cleanText(smileResultKey));

  const pillars = copy.smilePillars.slice(0, 2);

  return (
    <section
      className="rounded-2xl sm:rounded-3xl border bg-white p-5 sm:p-8 shadow-xs"
      style={{ borderColor: theme.cardBorder }}
    >
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 md:items-center">
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Sparkles className="size-3.5" style={{ color: accentColor }} />
              {copy.smileEyebrow}
            </span>
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
              {copy.smileTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {copy.smileSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100">
            {pillars.map((p, idx) => (
              <div
                key={idx}
                className="ps-3.5 border-s-2 space-y-1"
                style={{ borderColor: theme.cardBorder }}
              >
                <div className="text-xs sm:text-[13px] font-bold text-slate-900">
                  {p.title}
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {hasPhoto ? (
          <div className="w-full md:w-64 lg:w-72 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <img
              src={`/api/media/${smileResultKey}`}
              alt={copy.smileTitle}
              className="block w-full h-auto object-contain"
            />
          </div>
        ) : (
          /* Minimalist Geometric Smile Harmony Arc Diagram */
          <div className="md:w-52 shrink-0 rounded-2xl bg-slate-50 border border-slate-100 px-5 py-4 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 180 68"
              className="w-full max-w-[160px] h-auto"
              fill="none"
              aria-hidden="true"
            >
              {/* Golden proportion vertical guides */}
              <line x1="90" y1="8" x2="90" y2="60" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="60" y1="14" x2="60" y2="54" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="120" y1="14" x2="120" y2="54" stroke="#e2e8f0" strokeWidth="1" />
              {/* Aesthetic Smile Curve */}
              <path
                d="M22 26 Q 90 62 158 26"
                stroke={accentColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M34 22 Q 90 44 146 22"
                stroke="#94a3b8"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="3 3"
              />
              {/* Symmetry Markers */}
              <circle cx="90" cy="44" r="3.5" fill={accentColor} />
            </svg>
            <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              1 : 1.618 · DSD
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. CLINIC EXPERIENCE SHOWCASE: LAB, AWARDS & HOTEL (PDF Pages 18-23)       */
/* -------------------------------------------------------------------------- */
export function ClinicExperienceShowcase({
  clinic,
  copy,
  theme,
}: {
  clinic: UltimatePlanDTO["clinic"];
  copy: PresentationCopy;
  theme: WebTheme;
}) {
  const accentColor = theme.primary;
  const [activeTab, setActiveTab] = useState<"lab" | "awards" | "hotel">("lab");

  const labTitle = cleanText(clinic?.lab?.title) || copy.tabLab;
  const labText = cleanText(clinic?.lab?.text) || copy.labDefault;
  const labImage = cleanText(clinic?.lab?.image_key);
  const validLabStats = (clinic?.lab?.stats || []).filter(
    (s) => cleanText(s?.value) && cleanText(s?.label)
  );
  const labStats =
    validLabStats.length > 0 ? validLabStats.slice(0, 3) : copy.defaultLabStats;

  let awardsText = cleanText(clinic?.awards?.text);
  if (
    !awardsText ||
    awardsText.includes("Treatment Plus standart markasıdır") ||
    awardsText.includes("standard mark")
  ) {
    awardsText = copy.awardsDefault;
  }
  const awardBadgeKeys = (clinic?.awards?.badge_keys || []).filter((k) =>
    Boolean(cleanText(k))
  );
  const awardBadgeKey = awardBadgeKeys[0] || "";

  const hotelTitle = cleanText(clinic?.hotel?.name) || copy.hotelDefaultTitle;
  const hotelText = cleanText(clinic?.hotel?.text) || copy.hotelDefaultText;
  const hotelImage = cleanText(clinic?.hotel?.image_key);

  const tabs = [
    { id: "lab" as const, label: copy.tabLab, icon: FlaskConical },
    { id: "awards" as const, label: copy.tabAwards, icon: Award },
    { id: "hotel" as const, label: copy.tabHotel, icon: Hotel },
  ];

  const currentContent =
    activeTab === "lab"
      ? {
          title: labTitle,
          text: labText,
          imageKey: labImage,
          stats: labStats,
        }
      : activeTab === "awards"
        ? {
            title: copy.tabAwards,
            text: awardsText,
            imageKey: awardBadgeKey || "",
            stats: copy.awardsPerks,
          }
        : {
            title: hotelTitle,
            text: hotelText,
            imageKey: hotelImage,
            stats: copy.hotelPerks,
          };

  return (
    <section
      id="clinic-experience"
      className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-5"
      style={{ borderColor: theme.cardBorder }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {copy.experienceEyebrow}
          </span>
          <h3 className="text-base font-bold text-slate-900">
            {copy.experienceTitle}
          </h3>
        </div>

        {/* Minimalist Segmented Tabs */}
        <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex gap-1 rounded-2xl bg-slate-100/90 p-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition min-w-0 ${
                  isActive
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5 md:items-center">
        {currentContent.imageKey && (
          <div className="md:w-56 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 aspect-4/3">
            <img
              src={`/api/media/${currentContent.imageKey}`}
              alt={currentContent.title}
              className="size-full object-cover"
            />
          </div>
        )}

        <div className="flex-1 space-y-4">
          <div className="space-y-1.5">
            <h4 className="text-sm sm:text-base font-bold text-slate-900">
              {currentContent.title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {currentContent.text}
            </p>
          </div>

          {activeTab === "awards" && awardBadgeKeys.length > 1 && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {awardBadgeKeys.slice(1, 5).map((bk, bIdx) => (
                <div
                  key={`${bk}-${bIdx}`}
                  className="size-14 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 p-1"
                >
                  <img
                    src={`/api/media/${bk}`}
                    alt={copy.tabAwards}
                    className="size-full object-contain"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
            {currentContent.stats.map((st, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-50/80 border border-slate-100 p-2.5 sm:p-3 text-center min-w-0"
              >
                <div
                  className="text-xs sm:text-base font-extrabold leading-tight break-words"
                  style={{ color: accentColor }}
                >
                  {st.value}
                </div>
                <div className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-normal sm:tracking-wider text-slate-500 mt-1 leading-snug break-words">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. CONTACT & LEGAL FOOTER (PDF Page 24 Back Cover)                         */
/* -------------------------------------------------------------------------- */
export function ContactAndLegalFooter({
  clinic,
  copy,
  theme,
}: {
  clinic: UltimatePlanDTO["clinic"];
  copy: PresentationCopy;
  theme: WebTheme;
}) {
  const accentColor = theme.primary;
  const clinicName = cleanText(clinic?.name) || "Treatment Plus";
  const address = cleanText(clinic?.address);
  const phone = cleanText(clinic?.phone);
  const email = cleanText(clinic?.email);
  const website = cleanText(clinic?.website);
  const hours = cleanText(clinic?.hours);
  const mapUrl = cleanText(clinic?.map_url);

  let legal = cleanText(clinic?.legal);
  if (legal) {
    const replacement =
      cleanText(clinic?.name) ||
      cleanText(clinic?.signer_name) ||
      cleanText(clinic?.doctor?.name) ||
      copy.clinicFallbackName;
    legal = legal
      .replaceAll("[Klinik/Hekim Adı]", replacement)
      .replaceAll("[Klinik/Hekim Adı", replacement)
      .replaceAll("[Klinik Adı]", replacement)
      .replaceAll("[Hekim Adı]", replacement);
  }

  const websiteHref = website
    ? website.startsWith("http://") || website.startsWith("https://")
      ? website
      : `https://${website}`
    : "";

  const hasContactInfo = Boolean(address || phone || email || website || hours);
  if (!hasContactInfo && !legal) return null;

  return (
    <footer
      id="clinic-contact"
      className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-5"
      style={{ borderColor: theme.cardBorder }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {copy.contactEyebrow}
          </span>
          <h3 className="text-base font-bold text-slate-900">
            {clinicName} · {copy.contactTitle}
          </h3>
        </div>

        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition self-start sm:self-auto"
          >
            <MapPin className="size-3.5" style={{ color: accentColor }} />
            <span>{copy.openMapLabel}</span>
            <ExternalLink className="size-3 text-slate-400" />
          </a>
        )}
      </div>

      {hasContactInfo && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {address && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 p-3.5">
              <MapPin className="size-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.addressLabel}
                </div>
                <div className="text-slate-700 font-medium mt-0.5 leading-snug">
                  {address}
                </div>
              </div>
            </div>
          )}

          {phone && (
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 p-3.5 hover:border-slate-200 transition"
            >
              <Phone className="size-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.phoneLabel}
                </div>
                <div className="text-slate-900 font-semibold mt-0.5">
                  {phone}
                </div>
              </div>
            </a>
          )}

          {email && (
            <a
              href={`mailto:${email}`}
              className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 p-3.5 hover:border-slate-200 transition"
            >
              <Mail className="size-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.emailLabel}
                </div>
                <div className="text-slate-900 font-semibold mt-0.5 truncate">
                  {email}
                </div>
              </div>
            </a>
          )}

          {website && (
            <a
              href={websiteHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 p-3.5 hover:border-slate-200 transition"
            >
              <Globe className="size-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.websiteLabel}
                </div>
                <div className="text-slate-900 font-semibold mt-0.5 truncate">
                  {website.replace(/^https?:\/\//, "")}
                </div>
              </div>
            </a>
          )}

          {hours && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 p-3.5">
              <Clock className="size-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.hoursLabel}
                </div>
                <div className="text-slate-700 font-medium mt-0.5">{hours}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {legal && (
        <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
          <span className="font-semibold text-slate-500 mr-1.5">
            {copy.legalLabel}:
          </span>
          {legal}
        </div>
      )}
    </footer>
  );
}
