"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  ImageIcon,
  Layers,
  RotateCcw,
  Scan,
  Sparkles,
  X,
} from "lucide-react";
import { AnatomicalToothSvg, FdiOdontogram, TOOTH_METADATA } from "./fdi-odontogram";
import { XRayViewer } from "./xray-viewer";
import type { ToothCondition } from "./types";
import { STUDIO_UI_DICT } from "@/ui/i18n/dictionaries/studio-ui";
import { useUiLocale } from "@/ui/i18n/locale-provider";

export const CONDITION_CONFIG: Record<
  ToothCondition,
  {
    labelTr: string;
    labelEn: string;
    badgeClass: string;
    dotColor: string;
    borderClass: string;
  }
> = {
  intact: {
    labelTr: "Sağlam",
    labelEn: "Intact",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
    borderClass: "border-emerald-200",
  },
  missing: {
    labelTr: "Eksik",
    labelEn: "Missing",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotColor: "bg-rose-500",
    borderClass: "border-rose-200",
  },
  caries: {
    labelTr: "Çürük",
    labelEn: "Caries",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotColor: "bg-amber-500",
    borderClass: "border-amber-200",
  },
  filled: {
    labelTr: "Dolgu",
    labelEn: "Filled",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotColor: "bg-sky-500",
    borderClass: "border-sky-200",
  },
  root_canal: {
    labelTr: "Kanal",
    labelEn: "Root Canal",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    dotColor: "bg-purple-500",
    borderClass: "border-purple-200",
  },
  implant: {
    labelTr: "İmplant",
    labelEn: "Implant",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    dotColor: "bg-teal-500",
    borderClass: "border-teal-200",
  },
  crown: {
    labelTr: "Kuron",
    labelEn: "Crown",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotColor: "bg-orange-500",
    borderClass: "border-orange-200",
  },
  bridge: {
    labelTr: "Köprü",
    labelEn: "Bridge",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotColor: "bg-indigo-500",
    borderClass: "border-indigo-200",
  },
};

const CONDITION_BUTTONS: {
  id: ToothCondition;
  sampleType: "molar" | "incisor" | "premolar";
}[] = [
  { id: "missing", sampleType: "molar" },
  { id: "intact", sampleType: "molar" },
  { id: "filled", sampleType: "molar" },
  { id: "caries", sampleType: "molar" },
  { id: "root_canal", sampleType: "molar" },
  { id: "implant", sampleType: "incisor" },
  { id: "crown", sampleType: "premolar" },
  { id: "bridge", sampleType: "molar" },
];

function groupFindingsByCondition(
  entries: [string, ToothCondition][]
): { cond: ToothCondition; teeth: string[] }[] {
  const map = new Map<ToothCondition, string[]>();
  for (const [tooth, cond] of entries) {
    const list = map.get(cond) ?? [];
    list.push(tooth);
    map.set(cond, list);
  }
  return Array.from(map.entries()).map(([cond, teeth]) => ({
    cond,
    teeth: [...teeth].sort((a, b) => Number(a) - Number(b)),
  }));
}

function buildToothStatusSummary(
  entries: [string, ToothCondition][]
): string {
  if (entries.length === 0) return "";
  return groupFindingsByCondition(entries)
    .map(({ cond, teeth }) => {
      const label = CONDITION_CONFIG[cond]?.labelTr || cond;
      return `${label} ${teeth.join(", ")}`;
    })
    .join(" · ");
}

function buildNotesFromConditions(
  _conditions: Record<string, ToothCondition>,
  upper: [string, ToothCondition][],
  lower: [string, ToothCondition][]
): string {
  const parts: string[] = [];
  const upperText = buildToothStatusSummary(upper);
  const lowerText = buildToothStatusSummary(lower);
  if (upperText) parts.push(`Üst: ${upperText}`);
  if (lowerText) parts.push(`Alt: ${lowerText}`);
  return parts.join("\n");
}

interface DiagnosisModuleProps {
  conditions: Record<string, ToothCondition>;
  onConditionsChange: (conditions: Record<string, ToothCondition>) => void;
  xrayUrl?: string;
  onXrayChange?: (url: string) => void;
  onUploadXray?: (file: File) => Promise<{ url: string; error?: string }>;
  onDeleteXray?: () => Promise<{ error?: string } | void>;
  patientName?: string;
  isLocked?: boolean;
}

function scrollCollapseIntoView(el: HTMLElement | null) {
  if (!el) return;
  // Wait a beat so expand height is measurable, then settle after animation.
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  });
  window.setTimeout(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  }, 220);
}

function SoftCollapse({
  open,
  scrollTrigger = 0,
  icon: Icon,
  title,
  meta,
  onToggle,
  children,
  accent = false,
}: {
  open: boolean;
  scrollTrigger?: number;
  icon: typeof Scan;
  title: string;
  meta?: React.ReactNode;
  onToggle: () => void;
  children: React.ReactNode;
  accent?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  const lastTrigger = useRef(scrollTrigger);

  useEffect(() => {
    const openedNow = open && !wasOpen.current;
    const triggeredNow = open && scrollTrigger !== lastTrigger.current;
    if (openedNow || triggeredNow) {
      scrollCollapseIntoView(rootRef.current);
    }
    wasOpen.current = open;
    lastTrigger.current = scrollTrigger;
  }, [open, scrollTrigger]);

  return (
    <div
      ref={rootRef}
      className={`scroll-mt-24 overflow-hidden rounded-[1.5rem] bg-white shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] ${
        accent ? "ring-[#0b1f4d]/15" : ""
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="tp-tab flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
      >
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
            open ? "bg-[#0b1f4d] text-white" : "bg-slate-50 text-[#0b1f4d]"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-[#0b1f4d]">
          {title}
        </span>
        {meta}
        <ChevronDown
          className={`size-4 shrink-0 text-slate-400 transition ${
            open ? "rotate-180 text-[#0b1f4d]" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100 px-4 pb-4 pt-3 sm:px-5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DiagnosisModule({
  conditions,
  onConditionsChange,
  xrayUrl,
  onXrayChange,
  onUploadXray,
  onDeleteXray,
  patientName = "Ömer Yılmaz",
  isLocked = false,
}: DiagnosisModuleProps) {
  const { locale } = useUiLocale();
  const ui = STUDIO_UI_DICT[locale];
  const diag = ui.diagnosis;
  const odo = ui.odontogram;
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>([]);
  const [xrayOpen, setXrayOpen] = useState(Boolean(xrayUrl));
  const [xrayScrollTick, setXrayScrollTick] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesScrollTick, setNotesScrollTick] = useState(0);
  const [generalNotes, setGeneralNotes] = useState("");

  const findingCount = useMemo(
    () => Object.values(conditions).filter((c) => c !== "intact").length,
    [conditions]
  );
  const missingCount = useMemo(
    () => Object.values(conditions).filter((c) => c === "missing").length,
    [conditions]
  );
  const intactCount = 32 - findingCount;

  const upperFindings = Object.entries(conditions).filter(
    ([tooth, cond]) => cond !== "intact" && TOOTH_METADATA[tooth]?.jaw === "upper"
  );
  const lowerFindings = Object.entries(conditions).filter(
    ([tooth, cond]) => cond !== "intact" && TOOTH_METADATA[tooth]?.jaw === "lower"
  );

  const handleToggleTooth = (toothNumber: string) => {
    if (isLocked) return;
    setSelectedTeeth((prev) =>
      prev.includes(toothNumber)
        ? prev.filter((t) => t !== toothNumber)
        : [...prev, toothNumber]
    );
  };

  const handleApplyCondition = (cond: ToothCondition) => {
    if (isLocked || selectedTeeth.length === 0) return;
    const next = { ...conditions };
    selectedTeeth.forEach((t) => {
      if (cond === "intact") delete next[t];
      else next[t] = cond;
    });
    onConditionsChange(next);
    setSelectedTeeth([]);
  };

  const handleRemoveSingleCondition = (tooth: string) => {
    if (isLocked) return;
    const next = { ...conditions };
    delete next[tooth];
    onConditionsChange(next);
  };

  const handleConfirmTeeth = () => {
    setXrayOpen(true);
    setXrayScrollTick((n) => n + 1);
    setNotesOpen(false);
  };

  const handleContinueToNotes = () => {
    setNotesOpen(true);
    setNotesScrollTick((n) => n + 1);
  };

  const handleGenerateSoftSummary = () => {
    const next = buildNotesFromConditions(conditions, upperFindings, lowerFindings);
    setGeneralNotes(next || "Seçili teşhis yok.");
  };

  return (
    <div className="space-y-4">
      {/* 1. Odontogram + conditions */}
      <div className="grid grid-cols-1 items-stretch gap-4 rounded-[1.5rem] bg-white p-2.5 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] sm:p-5 xl:grid-cols-12">
        <div className="flex h-full flex-col xl:col-span-8 2xl:col-span-9">
          <FdiOdontogram
            conditions={conditions}
            selectedTeeth={selectedTeeth}
            onToggleTooth={handleToggleTooth}
            readonly={isLocked}
            className="flex h-full w-full select-none flex-col justify-between rounded-2xl bg-slate-50/70 p-2.5 transition-all sm:p-5"
          />
        </div>

        <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-slate-50/80 p-4 xl:col-span-4 2xl:col-span-3 sm:p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0b1f4d]">
                <Scan className="size-4" strokeWidth={1.9} />
                <span className="text-sm font-semibold">{diag.title}</span>
              </div>
            </div>

            {selectedTeeth.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                  <Layers className="size-4 shrink-0 text-[#0b1f4d]" strokeWidth={1.8} />
                  <span>Dişler:</span>
                </span>
                {[...selectedTeeth]
                  .sort((a, b) => Number(a) - Number(b))
                  .map((tooth) => (
                    <button
                      key={tooth}
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        setSelectedTeeth((prev) => prev.filter((t) => t !== tooth))
                      }
                      title={`${tooth} dişini seçimden çıkar`}
                      className="group inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0b1f4d] px-2 py-0.5 font-mono text-[11px] font-semibold text-white transition hover:bg-[#142e6b] disabled:cursor-default"
                    >
                      <span>{tooth}</span>
                    </button>
                  ))}
                {!isLocked ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTeeth([])}
                    className="ml-auto cursor-pointer text-[11px] font-medium text-slate-400 transition hover:text-rose-500"
                  >
                    {locale === "ru" ? "Очистить" : locale === "en" ? "Clear" : locale === "ar" ? "مسح" : "Temizle"}
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-400">
                <Layers className="size-4" strokeWidth={1.8} />
                <span className="text-xs font-medium">{diag.selectTooth}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {CONDITION_BUTTONS.map((btn) => {
                const cfg = CONDITION_CONFIG[btn.id];
                const disabled = isLocked || selectedTeeth.length === 0;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleApplyCondition(btn.id)}
                    className={`tp-btn group flex items-center gap-2 rounded-2xl bg-white px-2.5 py-2 text-left ring-1 ring-slate-900/[0.04] ${
                      disabled
                        ? "cursor-not-allowed opacity-40"
                        : "hover:ring-[#0b1f4d]/15"
                    }`}
                  >
                    <span className="flex h-9 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-50 p-0.5">
                      <AnatomicalToothSvg
                        fdi={`preview-${btn.id}`}
                        jaw="upper"
                        type={btn.sampleType}
                        condition={btn.id}
                        isSelected={false}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={`size-1.5 shrink-0 rounded-full ${cfg.dotColor}`} />
                        <span className="truncate text-xs font-semibold text-[#0b1f4d]">
                          {odo.conditionShort[btn.id] || odo.conditionFull[btn.id]}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleConfirmTeeth}
              disabled={isLocked}
              className="tp-btn tp-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] text-sm font-semibold text-white shadow-lg shadow-[#0b1f4d]/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="size-4" strokeWidth={2.4} />
              {diag.done}
            </button>
          </div>
        </div>
      </div>

      {/* Soft metrics — single minimal pill */}
      <div className="flex items-center justify-center gap-1 rounded-full bg-white/80 px-2 py-1.5 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/[0.04] backdrop-blur-sm sm:justify-start sm:px-3">
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
          title="Sağlam"
        >
          <span className="size-1.5 rounded-full bg-emerald-400" />
          <span className="text-sm font-semibold tabular-nums tracking-tight text-[#0b1f4d]">
            {intactCount}
          </span>
        </div>
        <span className="h-3 w-px bg-slate-200/80" aria-hidden />
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
          title="Eksik"
        >
          <span className="size-1.5 rounded-full bg-rose-400" />
          <span className="text-sm font-semibold tabular-nums tracking-tight text-[#0b1f4d]">
            {missingCount}
          </span>
        </div>
        <span className="h-3 w-px bg-slate-200/80" aria-hidden />
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
          title="Bulgu"
        >
          <span className="size-1.5 rounded-full bg-amber-400" />
          <span className="text-sm font-semibold tabular-nums tracking-tight text-[#0b1f4d]">
            {findingCount}
          </span>
        </div>
      </div>

      {/* 2. X-Ray collapse */}
      <SoftCollapse
        open={xrayOpen}
        scrollTrigger={xrayScrollTick}
        icon={ImageIcon}
        title={diag.xray}
        accent={xrayOpen && !notesOpen}
        meta={
          xrayUrl ? (
            <CheckCircle2 className="size-4 text-emerald-500" strokeWidth={2} />
          ) : (
            <span className="text-xs font-medium text-slate-400">OPG</span>
          )
        }
        onToggle={() => setXrayOpen((v) => !v)}
      >
        <XRayViewer
          initialImageUrl={xrayUrl}
          onImageChange={onXrayChange}
          onUploadFile={onUploadXray}
          onDeleteFile={onDeleteXray}
          isLocked={isLocked}
          patientName={patientName}
        />
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleContinueToNotes}
            className="tp-btn tp-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] px-5 text-sm font-semibold text-white shadow-lg shadow-[#0b1f4d]/20 sm:w-auto"
          >
            {locale === "ru" ? "Далее" : locale === "en" ? "Continue" : locale === "ar" ? "متابعة" : "İlerle"}
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </button>
        </div>
      </SoftCollapse>

      {/* 3. Notes + findings — compact, frameless */}
      <SoftCollapse
        open={notesOpen}
        scrollTrigger={notesScrollTick}
        icon={FileText}
        title={diag.generalNotes}
        accent={notesOpen}
        meta={
          generalNotes.trim() ? (
            <CheckCircle2 className="size-4 text-emerald-500" strokeWidth={2} />
          ) : null
        }
        onToggle={() => setNotesOpen((v) => !v)}
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Notes — only tooth status summary */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">
                {locale === "ru" ? "Сводка" : locale === "en" ? "Summary" : locale === "ar" ? "ملخص" : "Özet"}
              </span>
              <button
                type="button"
                disabled={isLocked}
                onClick={handleGenerateSoftSummary}
                className="tp-btn inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#0b1f4d] transition hover:bg-slate-50 disabled:opacity-40"
              >
                <Sparkles className="size-3.5 text-slate-400" strokeWidth={1.8} />
                {locale === "ru" ? "Обновить" : locale === "en" ? "Refresh" : locale === "ar" ? "تحديث" : "Yenile"}
              </button>
            </div>

            <textarea
              rows={5}
              disabled={isLocked}
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              placeholder={diag.notesPlaceholder}
              className="w-full resize-none rounded-2xl border-0 bg-slate-50/80 px-3.5 py-3 text-sm leading-relaxed text-[#0b1f4d] placeholder:text-slate-300 outline-hidden transition focus:bg-slate-50 focus:ring-1 focus:ring-[#0b1f4d]/15"
            />
          </div>

          {/* Findings — wrap chips, no stacked cards */}
          <div className="space-y-5 lg:col-span-7">
            {(
              [
                { key: "upper" as const, title: diag.upperPrefix, findings: upperFindings },
                { key: "lower" as const, title: diag.lowerPrefix, findings: lowerFindings },
              ] as const
            ).map((jaw) => (
              <div key={jaw.key} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold tracking-tight text-[#0b1f4d]">
                      {jaw.title}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-slate-300">
                      {jaw.findings.length}
                    </span>
                  </div>
                  {jaw.key === "upper" && !isLocked && findingCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        onConditionsChange({});
                        setSelectedTeeth([]);
                      }}
                      className="tp-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-100 transition hover:bg-rose-50"
                      title="Tüm teşhisleri sıfırla"
                    >
                      <RotateCcw className="size-3.5" strokeWidth={2} />
                      {locale === "ru" ? "Сбросить" : locale === "en" ? "Reset" : locale === "ar" ? "إعادة تعيين" : "Sıfırla"}
                    </button>
                  ) : null}
                </div>

                {jaw.findings.length === 0 ? (
                  <div className="flex items-center gap-1.5 text-emerald-500">
                    <CheckCircle2 className="size-3.5" strokeWidth={2} />
                    <span className="text-xs font-medium">
                      {locale === "ru" ? "Чисто" : locale === "en" ? "Clear" : locale === "ar" ? "سليم" : "Temiz"}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {groupFindingsByCondition(jaw.findings).map(({ cond, teeth }) => {
                      const cfg = CONDITION_CONFIG[cond] || CONDITION_CONFIG.intact;
                      const condLabel = odo.conditionShort[cond] || odo.conditionFull[cond];
                      return (
                        <div
                          key={cond}
                          className="group inline-flex items-center gap-2 rounded-full bg-slate-50 py-1.5 pl-3 pr-2 ring-1 ring-slate-900/[0.04]"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedTeeth(teeth)}
                            className="inline-flex cursor-pointer items-center gap-1.5"
                            title={`${condLabel}: ${teeth.join(", ")}`}
                          >
                            <span className={`size-1.5 shrink-0 rounded-full ${cfg.dotColor}`} />
                            <span className="text-xs font-semibold text-[#0b1f4d]">
                              {condLabel}
                            </span>
                            <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                              {teeth.join(", ")}
                            </span>
                          </button>
                          {!isLocked ? (
                            <button
                              type="button"
                              onClick={() => {
                                const next = { ...conditions };
                                for (const t of teeth) {
                                  delete next[t];
                                }
                                onConditionsChange(next);
                                setSelectedTeeth((prev) =>
                                  prev.filter((t) => !teeth.includes(t))
                                );
                              }}
                              className="tp-icon-btn flex size-6 cursor-pointer items-center justify-center rounded-full text-slate-400 opacity-100 transition hover:bg-white hover:text-rose-500 md:size-5 md:text-slate-300 md:opacity-0 md:group-hover:opacity-100"
                              aria-label={`${cfg.labelTr} teşhislerini kaldır`}
                            >
                              <X className="size-3" strokeWidth={2.2} />
                            </button>
                          ) : (
                            <span className="size-1" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </SoftCollapse>
    </div>
  );
}
