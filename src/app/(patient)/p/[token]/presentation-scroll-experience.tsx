"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  Play,
  Sparkles,
} from "lucide-react";

import type { PdfLocale } from "@/ui/pdf-templates/types";
import type { WebTheme } from "./presentation-copy";

export type PresentationChapterId =
  | "overview"
  | "welcome"
  | "clinic-team"
  | "dental-map"
  | "visits-plan"
  | "simulation-3d"
  | "smile-showcase"
  | "investment-summary";

export interface PresentationChapter {
  id: PresentationChapterId;
  code: string;
  label: string;
  caption: string;
}

interface ScrollExperienceProps {
  theme: WebTheme;
  locale: PdfLocale;
  chapters: PresentationChapter[];
  visitCount: number;
  itemCount: number;
  treatedTeethCount: number;
  totalLabel: string;
  accepted: boolean;
  canAccept: boolean;
  pdfHref: string;
  isPublicToken: boolean;
  waUrl?: string;
  onOpen3D: () => void;
  onOpenAccept: () => void;
  onTrackPdf: () => void;
  onTrackWhatsApp?: () => void;
}

interface ScrollCopy {
  journeyEyebrow: string;
  scrollHint: string;
  progressLabel: string;
  sessionsShort: string;
  proceduresShort: string;
  totalShort: string;
  launch3D: string;
  acceptPlan: string;
  acceptedLabel: string;
  downloadPdf: string;
}

function getScrollCopy(locale: PdfLocale): ScrollCopy {
  switch (locale) {
    case "en":
      return {
        journeyEyebrow: "Treatment Journey",
        scrollHint: "Scroll to explore",
        progressLabel: "Progress",
        sessionsShort: "Sessions",
        proceduresShort: "Procedures",
        totalShort: "Total Plan",
        launch3D: "Launch 3D View",
        acceptPlan: "Approve Plan",
        acceptedLabel: "Plan Approved",
        downloadPdf: "Download PDF",
      };
    case "ar":
      return {
        journeyEyebrow: "رحلة العلاج",
        scrollHint: "مرر للاستكشاف",
        progressLabel: "التقدم",
        sessionsShort: "جلسات",
        proceduresShort: "إجراءات",
        totalShort: "الإجمالي",
        launch3D: "تشغيل العرض ثلاثي الأبعاد",
        acceptPlan: "الموافقة على الخطة",
        acceptedLabel: "تمت الموافقة",
        downloadPdf: "تحميل PDF",
      };
    case "ru":
      return {
        journeyEyebrow: "Путь лечения",
        scrollHint: "Листайте вниз",
        progressLabel: "Прогресс",
        sessionsShort: "Визиты",
        proceduresShort: "Процедуры",
        totalShort: "Итого",
        launch3D: "Открыть 3D",
        acceptPlan: "Подтвердить план",
        acceptedLabel: "План подтвержден",
        downloadPdf: "Скачать PDF",
      };
    default:
      return {
        journeyEyebrow: "Tedavi Yolculuğu",
        scrollHint: "Keşfetmek için kaydırın",
        progressLabel: "İlerleme",
        sessionsShort: "Seans",
        proceduresShort: "Prosedür",
        totalShort: "Toplam Tutar",
        launch3D: "3D Simülasyonu Aç",
        acceptPlan: "Planı Onayla",
        acceptedLabel: "Plan Onaylandı",
        downloadPdf: "PDF İndir",
      };
  }
}

export function buildPresentationChapters(
  locale: PdfLocale,
  flags: {
    hasWelcome: boolean;
    hasClinicOrTeam: boolean;
    hasSmileOrExperience: boolean;
  }
): PresentationChapter[] {
  const dict: Record<
    PdfLocale,
    Record<PresentationChapterId, { label: string; caption: string }>
  > = {
    tr: {
      overview: {
        label: "Genel Bakış",
        caption: "Kişiye özel tedavi özeti ve temel klinik bilgileriniz",
      },
      welcome: {
        label: "Klinikten Mesaj",
        caption: "Size özel karşılama notu ve hasta koordinasyonu",
      },
      "clinic-team": {
        label: "Klinik & Hekimler",
        caption: "Tedavinizi yürütecek uzman kadro ve klinik standartları",
      },
      "dental-map": {
        label: "Diş Haritası",
        caption: "32 dişlik interaktif anatomik tanı ve aşama görünümü",
      },
      "visits-plan": {
        label: "Tedavi Aşamaları",
        caption: "Seans bazlı prosedür akışı, tarihler ve ara toplamlar",
      },
      "simulation-3d": {
        label: "3D Simülasyon",
        caption: "360° etkileşimli çene ve tedavi görselleştirmesi",
      },
      "smile-showcase": {
        label: "Gülüş & Deneyim",
        caption: "Tedavi rehberleri, hedef gülüş ve klinik olanakları",
      },
      "investment-summary": {
        label: "Yatırım Özeti",
        caption: "Şeffaf fiyatlandırma, dijital onay ve resmi PDF teklif",
      },
    },
    en: {
      overview: {
        label: "Overview",
        caption: "Your personalized treatment summary and key metrics",
      },
      welcome: {
        label: "Clinic Message",
        caption: "Personal welcome note and dedicated care coordination",
      },
      "clinic-team": {
        label: "Clinic & Doctors",
        caption: "Meet your lead clinicians and clinic excellence",
      },
      "dental-map": {
        label: "Dental Map",
        caption: "Interactive 32-tooth anatomical diagnosis & progression",
      },
      "visits-plan": {
        label: "Treatment Phases",
        caption: "Session-by-session procedure timeline and subtotals",
      },
      "simulation-3d": {
        label: "3D Simulation",
        caption: "360° interactive jaw and treatment visualization",
      },
      "smile-showcase": {
        label: "Smile & Experience",
        caption: "Treatment guides, target smile & clinic hospitality",
      },
      "investment-summary": {
        label: "Investment",
        caption: "Transparent total, digital approval & official PDF",
      },
    },
    ar: {
      overview: {
        label: "نظرة عامة",
        caption: "ملخص خطة العلاج المخصصة لك",
      },
      welcome: {
        label: "رسالة العيادة",
        caption: "رسالة ترحيب شخصية وتنسيق رعاية المرضى",
      },
      "clinic-team": {
        label: "العيادة والأطباء",
        caption: "الفريق الطبي المتخصص ومعايير العيادة",
      },
      "dental-map": {
        label: "خريطة الأسنان",
        caption: "تشخيص تشريحي تفاعلي لـ 32 سنًا",
      },
      "visits-plan": {
        label: "مراحل العلاج",
        caption: "الجدول الزمني للجلسات والإجراءات المخططة",
      },
      "simulation-3d": {
        label: "محاكاة ثلاثية الأبعاد",
        caption: "تصور تفاعلي للفك والعلاج بزاوية 360 درجة",
      },
      "smile-showcase": {
        label: "الابتسامة والتجربة",
        caption: "أدلة العلاج وتصميم الابتسامة المستهدفة",
      },
      "investment-summary": {
        label: "ملخص التكلفة",
        caption: "التكلفة الشفافة والموافقة الرقمية وملف PDF",
      },
    },
    ru: {
      overview: {
        label: "Обзор плана",
        caption: "Персональная сводка вашего плана лечения",
      },
      welcome: {
        label: "Приветствие",
        caption: "Личное обращение клиники и координация лечения",
      },
      "clinic-team": {
        label: "Клиника и врачи",
        caption: "Ведущие специалисты и стандарты клиники",
      },
      "dental-map": {
        label: "Карта зубов",
        caption: "Интерактивная анатомическая диагностика 32 зубов",
      },
      "visits-plan": {
        label: "Этапы лечения",
        caption: "Пошаговый график визитов и процедур",
      },
      "simulation-3d": {
        label: "3D-симуляция",
        caption: "Интерактивная 360° визуализация лечения",
      },
      "smile-showcase": {
        label: "Улыбка и сервис",
        caption: "Руководства по лечению и клинические результаты",
      },
      "investment-summary": {
        label: "Стоимость",
        caption: "Прозрачный расчет, подтверждение и PDF-версия",
      },
    },
  };

  const d = dict[locale] || dict.tr;
  const ids: PresentationChapterId[] = ["overview"];
  if (flags.hasWelcome) ids.push("welcome");
  if (flags.hasClinicOrTeam) ids.push("clinic-team");
  ids.push("dental-map", "visits-plan", "simulation-3d");
  if (flags.hasSmileOrExperience) ids.push("smile-showcase");
  ids.push("investment-summary");

  return ids.map((id, idx) => ({
    id,
    code: String(idx + 1).padStart(2, "0"),
    label: d[id].label,
    caption: d[id].caption,
  }));
}

/**
 * Context-reactive animated SVG illustration for the right side stage.
 * Smoothly responds to both the active section and live scroll progress.
 */
function ContextualStageVisual({
  activeId,
  progress,
  theme,
  visitCount,
  treatedTeethCount,
}: {
  activeId: PresentationChapterId;
  progress: number;
  theme: WebTheme;
  visitCount: number;
  treatedTeethCount: number;
}) {
  const spinDeg = progress * 220;
  const reverseSpinDeg = -progress * 150;
  const waveShift = Math.sin(progress * Math.PI * 4) * 6;
  const scanY = 26 + ((progress * 520) % 68);

  const isDarkStage = activeId === "simulation-3d";

  return (
    <div
      className={`relative h-36 w-full overflow-hidden rounded-2xl border transition-colors duration-500 ${
        isDarkStage
          ? "border-cyan-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950"
          : "bg-gradient-to-br from-white via-slate-50/70 to-white"
      }`}
      style={isDarkStage ? undefined : { borderColor: theme.cardBorder }}
    >
      {/* Subtle ambient glow inside the stage */}
      <div
        className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full blur-2xl opacity-35 transition-transform duration-300"
        style={{
          backgroundColor: isDarkStage ? "#22d3ee" : theme.accent,
          transform: `translate3d(0, ${waveShift}px, 0)`,
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-10 -left-8 size-28 rounded-full blur-2xl opacity-25"
        style={{
          backgroundColor: isDarkStage ? "#38bdf8" : theme.primary,
          transform: `translate3d(0, ${-waveShift}px, 0)`,
        }}
      />

      {/* 1. OVERVIEW — Precision Orbital Crest & Smile Curve */}
      {activeId === "overview" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          <g
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${spinDeg * 0.45}deg)`,
            }}
          >
            <circle
              cx="100"
              cy="65"
              r="46"
              stroke={theme.primary}
              strokeOpacity="0.16"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle cx="146" cy="65" r="3" fill={theme.accent} />
            <circle cx="54" cy="65" r="2" fill={theme.primary} fillOpacity="0.6" />
          </g>
          <g
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${reverseSpinDeg * 0.35}deg)`,
            }}
          >
            <circle
              cx="100"
              cy="65"
              r="33"
              stroke={theme.accent}
              strokeOpacity="0.35"
              strokeWidth="1.2"
              strokeDasharray="18 10"
            />
          </g>
          {/* Radiant stylized tooth/smile silhouette */}
          <path
            d="M74 62 C82 78, 118 78, 126 62"
            stroke={theme.primary}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M82 57 C90 67, 110 67, 118 57"
            stroke={theme.accent}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.8"
          />
          <circle
            cx="100"
            cy="42"
            r="4"
            fill={theme.accent}
            className="presentation-pulse-soft"
          />
        </svg>
      )}

      {/* 2. WELCOME — Warm Trust Ripples */}
      {activeId === "welcome" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          {[48, 36, 24].map((r, i) => (
            <circle
              key={r}
              cx="100"
              cy="65"
              r={r}
              stroke={i === 1 ? theme.accent : theme.primary}
              strokeOpacity={0.14 + i * 0.12}
              strokeWidth={1.2}
              style={{
                transformOrigin: "100px 65px",
                transform: `scale(${1 + Math.sin(progress * 10 + i) * 0.05})`,
              }}
            />
          ))}
          <path
            d="M100 80 C84 70, 79 59, 86 52 C91 47, 97 50, 100 55 C103 50, 109 47, 114 52 C121 59, 116 70, 100 80 Z"
            fill={theme.primary}
            fillOpacity="0.14"
            stroke={theme.primary}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="64" r="2.5" fill={theme.accent} />
        </svg>
      )}

      {/* 3. CLINIC & TEAM — Precision Shield & Specialist Constellation */}
      {activeId === "clinic-team" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          <g
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${spinDeg * 0.25}deg)`,
            }}
          >
            <polygon
              points="100,20 139,42 139,88 100,110 61,88 61,42"
              stroke={theme.primary}
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            <circle cx="100" cy="20" r="2.5" fill={theme.accent} />
            <circle cx="139" cy="88" r="2.5" fill={theme.primary} />
            <circle cx="61" cy="88" r="2.5" fill={theme.primary} />
          </g>
          <path
            d="M100 38 L120 46 V64 C120 77 111 86 100 91 C89 86 80 77 80 64 V46 L100 38 Z"
            fill={theme.primary}
            fillOpacity="0.1"
            stroke={theme.primary}
            strokeWidth="1.8"
          />
          <path
            d="M92 64 L98 70 L109 57"
            stroke={theme.accent}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* 4. DENTAL MAP — Animated Stylized Upper & Lower Arch Blueprint */}
      {activeId === "dental-map" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Upper arch curve */}
          <path
            d="M46 58 C56 26, 144 26, 154 58"
            stroke={theme.primary}
            strokeOpacity="0.22"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          {/* Lower arch curve */}
          <path
            d="M52 72 C62 104, 138 104, 148 72"
            stroke={theme.primary}
            strokeOpacity="0.22"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          {/* Upper teeth nodes */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const t = i / 7;
            const angle = Math.PI * (0.12 + t * 0.76);
            const x = 100 - Math.cos(angle) * 52;
            const y = 58 - Math.sin(angle) * 28;
            const isHighlighted =
              treatedTeethCount > 0 ? (i + 1) % 2 === 0 : i === 3 || i === 4;
            return (
              <rect
                key={`u-${i}`}
                x={x - 4}
                y={y - 5}
                width="8"
                height="10"
                rx="3"
                fill={isHighlighted ? theme.accent : "#FFFFFF"}
                fillOpacity={isHighlighted ? 0.9 : 0.95}
                stroke={isHighlighted ? theme.primary : "#94A3B8"}
                strokeWidth="1.2"
              />
            );
          })}
          {/* Lower teeth nodes */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const t = i / 7;
            const angle = Math.PI * (0.15 + t * 0.7);
            const x = 100 - Math.cos(angle) * 46;
            const y = 72 + Math.sin(angle) * 26;
            const isHighlighted =
              treatedTeethCount > 0 ? i % 3 === 1 : i === 2 || i === 5;
            return (
              <rect
                key={`l-${i}`}
                x={x - 3.5}
                y={y - 4.5}
                width="7"
                height="9"
                rx="2.8"
                fill={isHighlighted ? theme.primary : "#FFFFFF"}
                fillOpacity={isHighlighted ? 0.85 : 0.95}
                stroke={isHighlighted ? theme.primary : "#94A3B8"}
                strokeWidth="1.2"
              />
            );
          })}
          {/* Live horizontal scan beam tied to scroll */}
          <line
            x1="32"
            x2="168"
            y1={scanY}
            y2={scanY}
            stroke={theme.accent}
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
        </svg>
      )}

      {/* 5. VISITS PLAN — Animated Treatment Milestone Timeline */}
      {activeId === "visits-plan" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M34 65 C66 36, 134 94, 166 65"
            stroke={theme.primary}
            strokeOpacity="0.2"
            strokeWidth="2"
          />
          <path
            d="M34 65 C66 36, 134 94, 166 65"
            stroke={theme.accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="160"
            strokeDashoffset={Math.max(0, 160 - ((progress * 2.2) % 1) * 160)}
          />
          {Array.from({ length: Math.min(Math.max(visitCount || 3, 2), 4) }).map(
            (_, idx, arr) => {
              const frac = arr.length === 1 ? 0.5 : idx / (arr.length - 1);
              const x = 42 + frac * 116;
              const y = 65 + Math.sin(frac * Math.PI * 2) * -14;
              return (
                <g key={idx}>
                  <circle
                    cx={x}
                    cy={y}
                    r="11"
                    fill="#FFFFFF"
                    stroke={theme.primary}
                    strokeWidth="1.6"
                  />
                  <circle cx={x} cy={y} r="4.5" fill={theme.accent} />
                </g>
              );
            }
          )}
        </svg>
      )}

      {/* 6. 3D SIMULATION — Holographic Rotating Isometric Prism */}
      {activeId === "simulation-3d" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="100"
            cy="65"
            rx="56"
            ry="20"
            stroke="#22d3ee"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="4 4"
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${-18 + spinDeg * 0.2}deg)`,
            }}
          />
          <ellipse
            cx="100"
            cy="65"
            rx="52"
            ry="18"
            stroke="#38bdf8"
            strokeOpacity="0.28"
            strokeWidth="1"
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${24 - spinDeg * 0.25}deg)`,
            }}
          />
          <g
            style={{
              transformOrigin: "100px 65px",
              transform: `rotate(${spinDeg * 0.4}deg)`,
            }}
          >
            <polygon
              points="100,32 126,50 118,86 100,98 82,86 74,50"
              fill="rgba(34, 211, 238, 0.14)"
              stroke="#67e8f9"
              strokeWidth="1.6"
            />
            <line
              x1="100"
              y1="32"
              x2="100"
              y2="98"
              stroke="#22d3ee"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <line
              x1="74"
              y1="50"
              x2="126"
              y2="50"
              stroke="#22d3ee"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
          </g>
        </svg>
      )}

      {/* 7. SMILE SHOWCASE — Radiant Harmonic Smile Waves */}
      {activeId === "smile-showcase" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M30 ${56 + i * 10} Q100 ${96 + i * 8 + waveShift * 0.5} 170 ${56 + i * 10}`}
              stroke={i === 1 ? theme.accent : theme.primary}
              strokeOpacity={0.22 + i * 0.2}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          ))}
          <circle
            cx="72"
            cy="42"
            r="3"
            fill={theme.accent}
            className="presentation-pulse-soft"
          />
          <circle
            cx="128"
            cy="38"
            r="2.2"
            fill={theme.primary}
            fillOpacity="0.6"
          />
          <circle
            cx="100"
            cy="34"
            r="4"
            fill={theme.accent}
            fillOpacity="0.8"
          />
        </svg>
      )}

      {/* 8. INVESTMENT SUMMARY — Completion Ring & Transparency Seal */}
      {activeId === "investment-summary" && (
        <svg
          viewBox="0 0 200 130"
          className="relative z-10 size-full"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="100"
            cy="65"
            r="38"
            stroke={theme.primary}
            strokeOpacity="0.14"
            strokeWidth="5"
          />
          <circle
            cx="100"
            cy="65"
            r="38"
            stroke={theme.accent}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="239"
            strokeDashoffset={Math.max(0, 239 - Math.max(0.72, progress) * 239)}
            style={{
              transformOrigin: "100px 65px",
              transform: "rotate(-90deg)",
            }}
          />
          <path
            d="M88 65 L96 73 L113 56"
            stroke={theme.primary}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

/**
 * Theme-aware decorative scroll-parallax motif for the outer margins.
 */
function OuterThemeParallaxArt({
  theme,
  progress,
  side,
}: {
  theme: WebTheme;
  progress: number;
  side: "left" | "right";
}) {
  const dir = side === "left" ? 1 : -1;
  const shiftY = (progress - 0.5) * 140 * dir;
  const rot = progress * 48 * dir;

  return (
    <svg
      viewBox="0 0 240 600"
      className="h-[72vh] w-full max-w-[240px] opacity-[0.34] transition-opacity duration-700"
      fill="none"
      aria-hidden="true"
    >
      {/* Continuous living spline path that draws itself as you scroll */}
      <path
        d={
          side === "left"
            ? "M52 20 C 120 140, 18 260, 96 370 C 156 460, 44 530, 86 585"
            : "M188 20 C 120 140, 222 260, 144 370 C 84 460, 196 530, 154 585"
        }
        stroke={theme.primary}
        strokeOpacity="0.14"
        strokeWidth="1.5"
      />
      <path
        d={
          side === "left"
            ? "M52 20 C 120 140, 18 260, 96 370 C 156 460, 44 530, 86 585"
            : "M188 20 C 120 140, 222 260, 144 370 C 84 460, 196 530, 154 585"
        }
        stroke={theme.accent}
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="680"
        strokeDashoffset={Math.max(0, 680 - progress * 680)}
      />

      {/* Floating geometric / organic parallax cluster */}
      <g
        style={{
          transform: `translate3d(0, ${shiftY}px, 0)`,
        }}
      >
        <g
          style={{
            transformOrigin: side === "left" ? "76px 190px" : "164px 190px",
            transform: `rotate(${rot}deg)`,
          }}
        >
          {theme.templateId === "modern-geometric" ||
          theme.templateId === "royal-gold" ? (
            <polygon
              points={
                side === "left"
                  ? "76,144 116,167 116,213 76,236 36,213 36,167"
                  : "164,144 204,167 204,213 164,236 124,213 124,167"
              }
              stroke={theme.accent}
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
          ) : (
            <circle
              cx={side === "left" ? 76 : 164}
              cy={190}
              r="42"
              stroke={theme.accent}
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="6 8"
            />
          )}
        </g>

        <circle
          cx={side === "left" ? 76 : 164}
          cy={190}
          r="5"
          fill={theme.primary}
          fillOpacity="0.3"
        />

        {/* Secondary lower parallax accent */}
        <g
          style={{
            transformOrigin: side === "left" ? "118px 430px" : "122px 430px",
            transform: `rotate(${-rot * 1.25}deg)`,
          }}
        >
          <rect
            x={side === "left" ? 90 : 94}
            y="402"
            width="56"
            height="56"
            rx={
              theme.templateId === "liquid-art" ||
              theme.templateId === "botanical-serenity"
                ? 28
                : 14
            }
            stroke={theme.primary}
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <circle
            cx={side === "left" ? 118 : 122}
            cy="430"
            r="3"
            fill={theme.accent}
          />
        </g>
      </g>
    </svg>
  );
}

export function PresentationScrollExperience({
  theme,
  locale,
  chapters,
  visitCount,
  itemCount,
  treatedTeethCount,
  totalLabel,
  accepted,
  canAccept,
  pdfHref,
  isPublicToken,
  waUrl,
  onOpen3D,
  onOpenAccept,
  onTrackPdf,
  onTrackWhatsApp,
}: ScrollExperienceProps) {
  const isRtl = locale === "ar";
  const scrollCopy = useMemo(() => getScrollCopy(locale), [locale]);

  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<PresentationChapterId>(
    chapters[0]?.id || "overview"
  );

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentProgressRef.current += diff * 0.14;
        setProgress(currentProgressRef.current);
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentProgressRef.current = targetProgressRef.current;
        setProgress(currentProgressRef.current);
        rafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (prefersReduced) {
        currentProgressRef.current = targetProgressRef.current;
        setProgress(targetProgressRef.current);
        return;
      }
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const computeScrollTarget = () => {
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetProgressRef.current = raw;

      // Determine active chapter by nearest section above the upper-middle viewport line
      const probeY = window.innerHeight * 0.34;
      let nextActive: PresentationChapterId = chapters[0]?.id || "overview";
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          nextActive = ch.id;
        }
      }
      setActiveId((prev) => (prev === nextActive ? prev : nextActive));

      scheduleTick();
    };

    computeScrollTarget();
    window.addEventListener("scroll", computeScrollTarget, { passive: true });
    window.addEventListener("resize", computeScrollTarget, { passive: true });

    return () => {
      window.removeEventListener("scroll", computeScrollTarget);
      window.removeEventListener("resize", computeScrollTarget);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [chapters]);

  // Keep the active chapter pill centered in the mobile horizontal nav bar
  useEffect(() => {
    const container = mobileNavRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>(
      `[data-chapter-pill="${activeId}"]`
    );
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft -
      container.clientWidth / 2 +
      activeBtn.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [activeId]);

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeId) || chapters[0],
    [chapters, activeId]
  );
  const activeIndex = useMemo(
    () => Math.max(0, chapters.findIndex((c) => c.id === activeId)),
    [chapters, activeId]
  );

  const handleJump = (id: PresentationChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const progressPercent = Math.round(progress * 100);
  const orbLeftY = (progress - 0.5) * 160;
  const orbRightY = (0.5 - progress) * 180;

  return (
    <>
      {/* 1. TOP SCROLL PROGRESS HAIRLINE (Visible across all viewports) */}
      <div
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full origin-left transition-[width] duration-100 ease-out"
          style={{
            width: `${progressPercent}%`,
            background: `linear-gradient(90deg, ${theme.primary} 0%, ${theme.accent} 100%)`,
            boxShadow: `0 0 12px ${theme.accent}80`,
          }}
        />
      </div>

      {/* 2. AMBIENT SCROLL-PARALLAX BACKDROP (Soft light orbs + side vector art) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Left ambient light field */}
        <div
          className="absolute -left-24 top-[14%] h-[420px] w-[420px] rounded-full blur-3xl opacity-[0.11]"
          style={{
            background: `radial-gradient(circle, ${theme.primary} 0%, transparent 72%)`,
            transform: `translate3d(${Math.sin(progress * Math.PI * 2) * 18}px, ${orbLeftY}px, 0)`,
          }}
        />
        {/* Right ambient light field */}
        <div
          className="absolute -right-24 top-[36%] h-[460px] w-[460px] rounded-full blur-3xl opacity-[0.13]"
          style={{
            background: `radial-gradient(circle, ${theme.accent} 0%, transparent 72%)`,
            transform: `translate3d(${Math.cos(progress * Math.PI * 2) * -18}px, ${orbRightY}px, 0)`,
          }}
        />

        {/* Desktop-only left & right decorative scroll-linked vector paths */}
        <div className="hidden xl:flex fixed inset-y-0 left-0 w-[calc((100vw-56rem)/2)] items-center justify-start pl-2">
          <OuterThemeParallaxArt
            theme={theme}
            progress={progress}
            side="left"
          />
        </div>
        <div className="hidden xl:flex fixed inset-y-0 right-0 w-[calc((100vw-56rem)/2)] items-center justify-end pr-2">
          <OuterThemeParallaxArt
            theme={theme}
            progress={progress}
            side="right"
          />
        </div>
      </div>

      {/* 3. LEFT MARGIN — FLOATING INTERACTIVE JOURNEY RAIL (xl+ desktop) */}
      <aside
        aria-label={scrollCopy.journeyEyebrow}
        className={`hidden xl:flex fixed top-20 bottom-6 z-20 w-[calc((100vw-56rem)/2)] items-center justify-center px-4 2xl:px-8 pointer-events-none ${
          isRtl ? "right-0" : "left-0"
        }`}
      >
        <div
          className="pointer-events-auto w-full max-w-[216px] rounded-3xl border bg-white/75 p-4 backdrop-blur-md shadow-[0_18px_48px_-28px_rgba(15,23,42,0.22)] transition-transform duration-300"
          style={{
            borderColor: theme.cardBorder,
            transform: `translate3d(0, ${(0.5 - progress) * 14}px, 0)`,
          }}
        >
          {/* Rail Header */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/70">
            <span
              className="text-[10px] font-bold uppercase tracking-widest truncate"
              style={{ color: theme.primary }}
            >
              {scrollCopy.journeyEyebrow}
            </span>
            <span
              className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeText,
              }}
            >
              {progressPercent}%
            </span>
          </div>

          {/* Vertical Spine + Chapters */}
          <div className="relative">
            {/* Background track */}
            <div
              className={`absolute top-2 bottom-2 w-[2px] rounded-full bg-slate-200/80 ${
                isRtl ? "right-[9px]" : "left-[9px]"
              }`}
            />
            {/* Dynamic progress fill */}
            <div
              className={`absolute top-2 w-[2px] rounded-full transition-[height] duration-200 ${
                isRtl ? "right-[9px]" : "left-[9px]"
              }`}
              style={{
                height: `calc(${Math.min(100, Math.max(6, progress * 100))}% - 16px)`,
                background: `linear-gradient(180deg, ${theme.primary} 0%, ${theme.accent} 100%)`,
              }}
            />

            <nav className="relative space-y-1">
              {chapters.map((ch, idx) => {
                const isActive = ch.id === activeId;
                const isPast = idx < activeIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleJump(ch.id)}
                    className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition-all duration-200 ${
                      isActive
                        ? "bg-white shadow-xs"
                        : "hover:bg-white/70"
                    }`}
                  >
                    <span
                      className={`relative z-10 flex size-3.5 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isActive ? "scale-110" : ""
                      }`}
                      style={{
                        borderColor:
                          isActive || isPast ? theme.primary : "#CBD5E1",
                        backgroundColor: isActive
                          ? theme.primary
                          : isPast
                            ? theme.accent
                            : "#FFFFFF",
                        boxShadow: isActive
                          ? `0 0 0 4px ${theme.accent}28`
                          : undefined,
                      }}
                    >
                      {isActive && (
                        <span className="size-1.5 rounded-full bg-white" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono text-[9px] font-bold ${
                            isActive ? "opacity-90" : "text-slate-400"
                          }`}
                          style={isActive ? { color: theme.accent } : undefined}
                        >
                          {ch.code}
                        </span>
                        <span
                          className={`truncate text-[11px] transition-colors ${
                            isActive
                              ? "font-bold text-slate-900"
                              : isPast
                                ? "font-medium text-slate-600"
                                : "font-medium text-slate-500 group-hover:text-slate-800"
                          }`}
                        >
                          {ch.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Subtle scroll cue at top of page */}
          <div
            className={`mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400 transition-opacity duration-500 ${
              progress > 0.14 ? "opacity-40" : "opacity-100"
            }`}
          >
            <ChevronDown className="size-3.5 presentation-bounce-soft" />
            <span>{scrollCopy.scrollHint}</span>
          </div>
        </div>
      </aside>

      {/* 4. RIGHT MARGIN — CONTEXT-REACTIVE ANIMATED VISUAL STAGE (xl+ desktop) */}
      <aside
        aria-label={activeChapter?.label || scrollCopy.progressLabel}
        className={`hidden xl:flex fixed top-20 bottom-6 z-20 w-[calc((100vw-56rem)/2)] items-center justify-center px-4 2xl:px-8 pointer-events-none ${
          isRtl ? "left-0" : "right-0"
        }`}
      >
        <div
          className="pointer-events-auto w-full max-w-[236px] rounded-3xl border bg-white/80 p-4 backdrop-blur-md shadow-[0_20px_54px_-28px_rgba(15,23,42,0.24)] space-y-3.5 transition-transform duration-300"
          style={{
            borderColor: theme.cardBorder,
            transform: `translate3d(0, ${(progress - 0.5) * 16}px, 0)`,
          }}
        >
          {/* Context-Reactive Live SVG Animation */}
          <ContextualStageVisual
            activeId={activeId}
            progress={progress}
            theme={theme}
            visitCount={visitCount}
            treatedTeethCount={treatedTeethCount}
          />

          {/* Active Section Context Caption */}
          {activeChapter && (
            <div className="space-y-1 px-0.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: theme.primary }}
                >
                  <Sparkles
                    className="size-3"
                    style={{ color: theme.accent }}
                  />
                  {activeChapter.code} · {activeChapter.label}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                {activeChapter.caption}
              </p>
            </div>
          )}

          {/* Compact Plan Snapshot */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70">
            <div className="rounded-xl bg-slate-50/90 px-2.5 py-2 border border-slate-100">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                {scrollCopy.sessionsShort}
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-slate-900">
                {visitCount > 0 ? visitCount : "—"}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50/90 px-2.5 py-2 border border-slate-100">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                {scrollCopy.proceduresShort}
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-slate-900">
                {itemCount > 0 ? itemCount : "—"}
              </div>
            </div>
          </div>

          {/* Total Amount Pill */}
          <div
            className="rounded-2xl px-3.5 py-2.5 shadow-2xs"
            style={{
              background: theme.bannerBg,
              color: theme.bannerText,
            }}
          >
            <div
              className="text-[9px] font-bold uppercase tracking-wider"
              style={{ color: theme.bannerMuted }}
            >
              {scrollCopy.totalShort}
            </div>
            <div className="mt-0.5 text-sm font-black tracking-tight">
              {totalLabel}
            </div>
          </div>

          {/* Contextual Quick Action */}
          <div className="flex flex-col gap-1.5">
            {activeId === "simulation-3d" ? (
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-3 py-2 text-[11px] font-bold text-slate-950 shadow-xs hover:bg-cyan-300 transition active:scale-95"
              >
                <Play className="size-3.5 fill-slate-950" />
                <span>{scrollCopy.launch3D}</span>
              </button>
            ) : canAccept ? (
              <button
                type="button"
                disabled={accepted}
                onClick={onOpenAccept}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition ${
                  accepted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                    : "cursor-pointer text-white shadow-xs hover:brightness-110 active:scale-95"
                }`}
                style={accepted ? undefined : { backgroundColor: theme.primary }}
              >
                <CheckCircle2 className="size-3.5" />
                <span>
                  {accepted ? scrollCopy.acceptedLabel : scrollCopy.acceptPlan}
                </span>
              </button>
            ) : null}

            <a
              href={pdfHref}
              target={isPublicToken ? "_blank" : undefined}
              rel={isPublicToken ? "noreferrer" : undefined}
              onClick={onTrackPdf}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition active:scale-95"
            >
              <Download className="size-3" />
              <span>{scrollCopy.downloadPdf}</span>
            </a>
          </div>
        </div>
      </aside>

      {/* 5. MOBILE & TABLET HORIZONTAL CHAPTER NAV BAR (< xl) */}
      <nav
        aria-label={scrollCopy.journeyEyebrow}
        className="xl:hidden sticky top-[56px] sm:top-[60px] z-30 border-b bg-white/92 backdrop-blur-md"
        style={{ borderColor: theme.cardBorder }}
      >
        <div
          ref={mobileNavRef}
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2 sm:px-6 max-w-4xl mx-auto"
        >
          {chapters.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                data-chapter-pill={ch.id}
                onClick={() => handleJump(ch.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition active:scale-95 ${
                  isActive
                    ? "text-white shadow-xs"
                    : "bg-slate-100/90 text-slate-600 hover:bg-slate-200/70"
                }`}
                style={
                  isActive ? { backgroundColor: theme.primary } : undefined
                }
              >
                <span
                  className={`font-mono text-[9px] font-bold ${
                    isActive ? "text-white/75" : "text-slate-400"
                  }`}
                >
                  {ch.code}
                </span>
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 6. MOBILE & TABLET STICKY BOTTOM ACTION BAR (< xl) */}
      <div
        className="xl:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-white/95 backdrop-blur-xl shadow-[0_-8px_28px_-14px_rgba(15,23,42,0.18)]"
        style={{
          borderColor: theme.cardBorder,
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">
              {scrollCopy.totalShort}
            </div>
            <div
              className="mt-0.5 text-sm sm:text-base font-black tracking-tight tabular-nums truncate"
              style={{ color: theme.primary }}
            >
              {totalLabel}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={pdfHref}
              target={isPublicToken ? "_blank" : undefined}
              rel={isPublicToken ? "noreferrer" : undefined}
              onClick={onTrackPdf}
              title={scrollCopy.downloadPdf}
              aria-label={scrollCopy.downloadPdf}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition active:scale-95"
            >
              <Download className="size-4" />
            </a>

            {activeId === "simulation-3d" ? (
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 text-xs font-bold text-slate-950 shadow-xs hover:bg-cyan-300 transition active:scale-95 whitespace-nowrap"
              >
                <Play className="size-3.5 fill-slate-950" />
                <span>{scrollCopy.launch3D}</span>
              </button>
            ) : canAccept ? (
              <button
                type="button"
                disabled={accepted}
                onClick={onOpenAccept}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold whitespace-nowrap transition ${
                  accepted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                    : "cursor-pointer text-white shadow-xs hover:brightness-110 active:scale-95"
                }`}
                style={accepted ? undefined : { backgroundColor: theme.primary }}
              >
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  {accepted ? scrollCopy.acceptedLabel : scrollCopy.acceptPlan}
                </span>
              </button>
            ) : waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onTrackWhatsApp}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition active:scale-95 whitespace-nowrap"
              >
                <span>WhatsApp</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
