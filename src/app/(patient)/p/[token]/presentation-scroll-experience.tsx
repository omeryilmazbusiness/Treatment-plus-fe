"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  Play,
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

interface ToothShapeParams {
  topCenterY: number;
  cuspX: number;
  cuspY: number;
  crownSideX: number;
  crownSideY: number;
  waistX: number;
  waistY: number;
  rootSpreadX: number;
  rootTipY: number;
  furcationY: number;
}

const TOOTH_KEYFRAMES: ToothShapeParams[] = [
  // 0.00 — Classic natural tooth
  {
    topCenterY: 29,
    cuspX: 16,
    cuspY: 23,
    crownSideX: 25,
    crownSideY: 46,
    waistX: 19,
    waistY: 66,
    rootSpreadX: 13,
    rootTipY: 103,
    furcationY: 79,
  },
  // 0.33 — Wide diagnostic molar
  {
    topCenterY: 35,
    cuspX: 21,
    cuspY: 22,
    crownSideX: 32,
    crownSideY: 47,
    waistX: 25,
    waistY: 66,
    rootSpreadX: 20,
    rootTipY: 104,
    furcationY: 73,
  },
  // 0.67 — Precision implant & crown silhouette
  {
    topCenterY: 26,
    cuspX: 17,
    cuspY: 24,
    crownSideX: 23,
    crownSideY: 46,
    waistX: 13,
    waistY: 66,
    rootSpreadX: 8,
    rootTipY: 106,
    furcationY: 104,
  },
  // 1.00 — Radiant perfected aesthetic tooth
  {
    topCenterY: 24,
    cuspX: 15,
    cuspY: 22,
    crownSideX: 24,
    crownSideY: 44,
    waistX: 18,
    waistY: 65,
    rootSpreadX: 11,
    rootTipY: 101,
    furcationY: 82,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function sampleToothShape(progress: number): ToothShapeParams {
  const clamped = Math.min(1, Math.max(0, progress));
  const scaled = clamped * (TOOTH_KEYFRAMES.length - 1);
  const idx = Math.min(TOOTH_KEYFRAMES.length - 2, Math.floor(scaled));
  const t = smoothstep(scaled - idx);
  const a = TOOTH_KEYFRAMES[idx]!;
  const b = TOOTH_KEYFRAMES[idx + 1]!;

  return {
    topCenterY: lerp(a.topCenterY, b.topCenterY, t),
    cuspX: lerp(a.cuspX, b.cuspX, t),
    cuspY: lerp(a.cuspY, b.cuspY, t),
    crownSideX: lerp(a.crownSideX, b.crownSideX, t),
    crownSideY: lerp(a.crownSideY, b.crownSideY, t),
    waistX: lerp(a.waistX, b.waistX, t),
    waistY: lerp(a.waistY, b.waistY, t),
    rootSpreadX: lerp(a.rootSpreadX, b.rootSpreadX, t),
    rootTipY: lerp(a.rootTipY, b.rootTipY, t),
    furcationY: lerp(a.furcationY, b.furcationY, t),
  };
}

function buildToothPath(p: ToothShapeParams): string {
  const f = (n: number) => n.toFixed(2);
  return [
    `M 100 ${f(p.topCenterY)}`,
    `C ${f(100 + p.cuspX * 0.45)} ${f(p.topCenterY)}, ${f(100 + p.cuspX * 0.65)} ${f(p.cuspY)}, ${f(100 + p.cuspX)} ${f(p.cuspY)}`,
    `C ${f(100 + p.crownSideX * 1.08)} ${f(p.cuspY)}, ${f(100 + p.crownSideX * 1.06)} ${f((p.cuspY + p.crownSideY) / 2)}, ${f(100 + p.crownSideX)} ${f(p.crownSideY)}`,
    `C ${f(100 + p.crownSideX * 0.96)} ${f((p.crownSideY + p.waistY) / 2)}, ${f(100 + p.waistX * 1.04)} ${f(p.waistY - 4)}, ${f(100 + p.waistX)} ${f(p.waistY)}`,
    `C ${f(100 + p.waistX * 0.98)} ${f((p.waistY + p.rootTipY) / 2)}, ${f(100 + p.rootSpreadX * 1.18)} ${f(p.rootTipY)}, ${f(100 + p.rootSpreadX)} ${f(p.rootTipY)}`,
    `C ${f(100 + p.rootSpreadX * 0.45)} ${f(p.rootTipY)}, ${f(100 + p.rootSpreadX * 0.25)} ${f(p.furcationY)}, 100 ${f(p.furcationY)}`,
    `C ${f(100 - p.rootSpreadX * 0.25)} ${f(p.furcationY)}, ${f(100 - p.rootSpreadX * 0.45)} ${f(p.rootTipY)}, ${f(100 - p.rootSpreadX)} ${f(p.rootTipY)}`,
    `C ${f(100 - p.rootSpreadX * 1.18)} ${f(p.rootTipY)}, ${f(100 - p.waistX * 0.98)} ${f((p.waistY + p.rootTipY) / 2)}, ${f(100 - p.waistX)} ${f(p.waistY)}`,
    `C ${f(100 - p.waistX * 1.04)} ${f(p.waistY - 4)}, ${f(100 - p.crownSideX * 0.96)} ${f((p.crownSideY + p.waistY) / 2)}, ${f(100 - p.crownSideX)} ${f(p.crownSideY)}`,
    `C ${f(100 - p.crownSideX * 1.06)} ${f((p.cuspY + p.crownSideY) / 2)}, ${f(100 - p.crownSideX * 1.08)} ${f(p.cuspY)}, ${f(100 - p.cuspX)} ${f(p.cuspY)}`,
    `C ${f(100 - p.cuspX * 0.65)} ${f(p.cuspY)}, ${f(100 - p.cuspX * 0.45)} ${f(p.topCenterY)}, 100 ${f(p.topCenterY)} Z`,
  ].join(" ");
}

/**
 * Scroll-reactive morphing tooth visual for the right side stage.
 * Smoothly transforms shape and clinical details as the user scrolls.
 */
function ContextualStageVisual({
  activeId,
  progress,
  theme,
}: {
  activeId: PresentationChapterId;
  progress: number;
  theme: WebTheme;
}) {
  const clamped = Math.min(1, Math.max(0, progress));
  const shape = sampleToothShape(clamped);
  const toothPath = buildToothPath(shape);

  const isDarkStage = activeId === "simulation-3d";
  const strokeMain = isDarkStage ? "#67e8f9" : theme.primary;
  const strokeAccent = isDarkStage ? "#22d3ee" : theme.accent;

  const spinDeg = clamped * 200;
  const tiltDeg = Math.sin(clamped * Math.PI * 2) * 5;
  const floatY = Math.sin(clamped * Math.PI * 3) * 2.5;
  const waveShift = Math.sin(clamped * Math.PI * 4) * 6;

  // Stage-specific overlay opacities tied smoothly to scroll progress
  const diagnosticAlpha = Math.max(0, 1 - Math.abs(clamped - 0.33) / 0.24);
  const implantAlpha = Math.max(0, 1 - Math.abs(clamped - 0.67) / 0.22);
  const sparkleAlpha = Math.max(0, (clamped - 0.68) / 0.32);
  const scanY = 26 + ((clamped * 420) % 76);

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

      <svg
        viewBox="0 0 200 130"
        className="relative z-10 size-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="morph-tooth-fill" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0%"
              stopColor={isDarkStage ? "#164e63" : "#FFFFFF"}
              stopOpacity={isDarkStage ? 0.55 : 0.96}
            />
            <stop
              offset="100%"
              stopColor={strokeAccent}
              stopOpacity={isDarkStage ? 0.2 : 0.14}
            />
          </linearGradient>
        </defs>

        {/* Subtle rotating precision orbital ring behind the tooth */}
        <g
          style={{
            transformOrigin: "100px 65px",
            transform: `rotate(${spinDeg * 0.4}deg)`,
          }}
        >
          <circle
            cx="100"
            cy="65"
            r="48"
            stroke={strokeMain}
            strokeOpacity="0.14"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle cx="148" cy="65" r="2.6" fill={strokeAccent} fillOpacity="0.75" />
          <circle cx="52" cy="65" r="2" fill={strokeMain} fillOpacity="0.45" />
        </g>

        {/* Morphing anatomical tooth */}
        <g
          style={{
            transformOrigin: "100px 65px",
            transform: `translate3d(0, ${floatY}px, 0) rotate(${tiltDeg}deg)`,
          }}
        >
          {/* Main tooth body */}
          <path
            d={toothPath}
            fill="url(#morph-tooth-fill)"
            stroke={strokeMain}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Enamel sheen highlight curve */}
          <path
            d={`M ${100 - shape.crownSideX * 0.52} ${shape.cuspY + 10} C ${100 - shape.crownSideX * 0.64} ${shape.crownSideY - 2}, ${100 - shape.waistX * 0.58} ${shape.waistY - 8}, ${100 - shape.waistX * 0.45} ${shape.waistY - 3}`}
            stroke={isDarkStage ? "#a5f3fc" : "#FFFFFF"}
            strokeOpacity={isDarkStage ? 0.55 : 0.9}
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Diagnostic stage: subtle pulp / root-canal contour & scan line */}
          {diagnosticAlpha > 0.02 && (
            <g opacity={diagnosticAlpha}>
              <path
                d={`M 100 ${shape.topCenterY + 14} C 106 ${shape.crownSideY}, 111 ${shape.waistY}, ${100 + shape.rootSpreadX * 0.65} ${shape.rootTipY - 10}`}
                stroke={strokeAccent}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="3 3"
              />
              <path
                d={`M 100 ${shape.topCenterY + 14} C 94 ${shape.crownSideY}, 89 ${shape.waistY}, ${100 - shape.rootSpreadX * 0.65} ${shape.rootTipY - 10}`}
                stroke={strokeAccent}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="3 3"
              />
              <line
                x1="58"
                x2="142"
                y1={scanY}
                y2={scanY}
                stroke={strokeAccent}
                strokeWidth="1.3"
                strokeOpacity="0.6"
              />
            </g>
          )}

          {/* Implant stage: crown collar + titanium screw threads */}
          {implantAlpha > 0.02 && (
            <g opacity={implantAlpha}>
              <line
                x1={100 - shape.waistX + 2}
                x2={100 + shape.waistX - 2}
                y1={shape.waistY}
                y2={shape.waistY}
                stroke={strokeAccent}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {[0, 1, 2, 3].map((i) => {
                const y = shape.waistY + 8 + i * 7.5;
                const halfW = Math.max(4, shape.waistX - 3 - i * 1.4);
                return (
                  <line
                    key={i}
                    x1={100 - halfW}
                    x2={100 + halfW}
                    y1={y}
                    y2={y + 2}
                    stroke={strokeAccent}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          {/* Final stage: aesthetic radiance sparkles */}
          {sparkleAlpha > 0.02 && (
            <g opacity={sparkleAlpha}>
              <path
                d="M135 28 L137 33 L142 35 L137 37 L135 42 L133 37 L128 35 L133 33 Z"
                fill={strokeAccent}
              />
              <path
                d="M65 36 L66.3 39.2 L69.5 40.5 L66.3 41.8 L65 45 L63.7 41.8 L60.5 40.5 L63.7 39.2 Z"
                fill={strokeMain}
                fillOpacity="0.7"
              />
              <circle cx="132" cy="54" r="2" fill={strokeAccent} fillOpacity="0.6" />
            </g>
          )}
        </g>
      </svg>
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
          {/* Scroll-Reactive Morphing Tooth Animation */}
          <ContextualStageVisual
            activeId={activeId}
            progress={progress}
            theme={theme}
          />

          {/* Compact Plan Snapshot */}
          <div className="grid grid-cols-2 gap-2">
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
