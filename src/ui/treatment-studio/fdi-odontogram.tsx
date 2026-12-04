"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import type { ToothCondition } from "./types";
import {
  AnatomicalToothSvg,
  LOWER_TEETH_FDI,
  TOOTH_METADATA,
  UPPER_TEETH_FDI,
} from "./anatomical-tooth-svg";

export {
  AnatomicalToothSvg,
  LOWER_TEETH_FDI,
  TOOTH_METADATA,
  UPPER_TEETH_FDI,
};

const CONDITION_DOT_CLASS: Record<ToothCondition, string> = {
  intact: "bg-emerald-400",
  missing: "bg-rose-500 ring-2 ring-rose-200",
  filled: "bg-sky-500 ring-2 ring-sky-200",
  caries: "bg-amber-600 ring-2 ring-amber-200",
  root_canal: "bg-purple-500 ring-2 ring-purple-200",
  implant: "bg-teal-500 ring-2 ring-teal-200",
  crown: "bg-amber-400 ring-2 ring-amber-200",
  bridge: "bg-indigo-500 ring-2 ring-indigo-200",
};

const CONDITION_LABELS_TR: Record<ToothCondition, string> = {
  intact: "Sağlam",
  missing: "Eksik Diş",
  filled: "Dolgulu",
  caries: "Çürük",
  root_canal: "Kanal Tedavili",
  implant: "İmplant",
  crown: "Kuron",
  bridge: "Köprü",
};

/** Compact single-word labels under teeth (intact stays blank). */
const CONDITION_SHORT_TR: Record<ToothCondition, string> = {
  intact: "",
  missing: "Eksik",
  filled: "Dolgu",
  caries: "Çürük",
  root_canal: "Kanal",
  implant: "İmplant",
  crown: "Kuron",
  bridge: "Köprü",
};

const CONDITION_SHORT_CLASS: Record<ToothCondition, string> = {
  intact: "",
  missing: "text-rose-600",
  filled: "text-sky-600",
  caries: "text-amber-700",
  root_canal: "text-purple-600",
  implant: "text-teal-600",
  crown: "text-orange-600",
  bridge: "text-indigo-600",
};

interface FdiOdontogramProps {
  conditions: Record<string, ToothCondition>;
  selectedTeeth: string[];
  onToggleTooth: (toothNumber: string, multiSelect?: boolean) => void;
  activeTreatments?: Record<string, string[]>;
  readonly?: boolean;
  className?: string;
}

export function FdiOdontogram({
  conditions,
  selectedTeeth,
  onToggleTooth,
  activeTreatments = {},
  readonly = false,
  className,
}: FdiOdontogramProps) {
  const selectedSet = useMemo(() => new Set(selectedTeeth), [selectedTeeth]);

  // Drag-to-select (paint selection) state refs
  const isDraggingRef = useRef(false);
  const dragModeRef = useRef<"select" | "deselect" | "pending-selected" | null>(null);
  const pendingStartToothRef = useRef<string | null>(null);
  const visitedTeethRef = useRef<Set<string>>(new Set());
  const selectedSetRef = useRef<Set<string>>(selectedSet);

  useEffect(() => {
    selectedSetRef.current = new Set(selectedTeeth);
  }, [selectedTeeth]);

  const processDragOverTooth = useCallback(
    (tooth: string) => {
      if (readonly || !isDraggingRef.current) return;
      if (visitedTeethRef.current.has(tooth)) return;
      visitedTeethRef.current.add(tooth);

      if (dragModeRef.current === "pending-selected") {
        const isTargetSelected = selectedSetRef.current.has(tooth);
        if (!isTargetSelected) {
          dragModeRef.current = "select";
          pendingStartToothRef.current = null;
        } else {
          dragModeRef.current = "deselect";
          if (pendingStartToothRef.current) {
            selectedSetRef.current.delete(pendingStartToothRef.current);
            onToggleTooth(pendingStartToothRef.current, true);
            pendingStartToothRef.current = null;
          }
        }
      }

      if (dragModeRef.current === "select" && !selectedSetRef.current.has(tooth)) {
        selectedSetRef.current.add(tooth);
        onToggleTooth(tooth, true);
      } else if (dragModeRef.current === "deselect" && selectedSetRef.current.has(tooth)) {
        selectedSetRef.current.delete(tooth);
        onToggleTooth(tooth, true);
      }
    },
    [readonly, onToggleTooth]
  );

  const handleToothPointerDown = useCallback(
    (tooth: string, e: React.PointerEvent) => {
      if (readonly || e.button !== 0) return;
      if (e.pointerType === "touch") return;
      e.preventDefault();
      isDraggingRef.current = true;
      visitedTeethRef.current.clear();
      visitedTeethRef.current.add(tooth);

      if (!selectedSetRef.current.has(tooth)) {
        dragModeRef.current = "select";
        pendingStartToothRef.current = null;
        selectedSetRef.current.add(tooth);
        onToggleTooth(tooth, true);
      } else {
        dragModeRef.current = "pending-selected";
        pendingStartToothRef.current = tooth;
      }
    },
    [readonly, onToggleTooth]
  );

  const handleToothClick = useCallback(
    (tooth: string, e: React.MouseEvent) => {
      if (readonly) return;
      // Desktop mouse/pen already handled via pointerdown drag-paint
      if ((e.nativeEvent as PointerEvent).pointerType !== "touch" && e.detail !== 0) {
        return;
      }
      const next = !selectedSetRef.current.has(tooth);
      if (next) {
        selectedSetRef.current.add(tooth);
      } else {
        selectedSetRef.current.delete(tooth);
      }
      onToggleTooth(tooth, next);
    },
    [readonly, onToggleTooth]
  );

  const handleContainerPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (readonly || e.button !== 0 || e.pointerType === "touch") return;
      const target = (e.target as HTMLElement | null)?.closest("[data-tooth-fdi]");
      if (!target) {
        isDraggingRef.current = true;
        dragModeRef.current = "select";
        pendingStartToothRef.current = null;
        visitedTeethRef.current.clear();
      }
    },
    [readonly]
  );

  const handleContainerPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (readonly || !isDraggingRef.current) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const toothEl = el?.closest("[data-tooth-fdi]") as HTMLElement | null;
      const tooth = toothEl?.dataset.toothFdi;
      if (tooth) {
        processDragOverTooth(tooth);
      }
    },
    [readonly, processDragOverTooth]
  );

  useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (!isDraggingRef.current) return;
      if (dragModeRef.current === "pending-selected" && pendingStartToothRef.current) {
        const tooth = pendingStartToothRef.current;
        selectedSetRef.current.delete(tooth);
        onToggleTooth(tooth, false);
      }
      isDraggingRef.current = false;
      dragModeRef.current = null;
      pendingStartToothRef.current = null;
      visitedTeethRef.current.clear();
    };

    window.addEventListener("pointerup", handleGlobalPointerUp);
    window.addEventListener("pointercancel", handleGlobalPointerUp);
    return () => {
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", handleGlobalPointerUp);
    };
  }, [onToggleTooth]);

  return (
    <div
      onPointerDown={handleContainerPointerDown}
      onPointerMove={handleContainerPointerMove}
      className={
        className ||
        "w-full select-none rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs transition-all md:p-5"
      }
    >
      {/* Upper Jaw Arch Header */}
      <div className="mb-3">
        <div className="mb-2 flex justify-center md:hidden">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
            ← Kaydırın →
          </span>
        </div>
        <div className="mb-2.5 hidden items-center justify-between gap-2 border-b border-slate-100 pb-2 md:flex">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-slate-900"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Üst Çene (Maksilla)
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400">
            <span>Sağ (Q1)</span>
            <span className="text-slate-200">|</span>
            <span>Sol (Q2)</span>
          </div>
        </div>

        {/* Upper + Occlusal + Lower unified scroll container on mobile */}
        <div className="no-scrollbar -mx-1.5 overflow-x-auto px-1.5 py-2 md:mx-0 md:overflow-visible md:px-0 md:py-0">
          <div className="min-w-[640px] md:min-w-0">
            {/* Upper teeth grid */}
            <div className="grid grid-cols-16 items-end justify-items-center gap-0.5 sm:gap-1">
          {UPPER_TEETH_FDI.map((tooth, idx) => {
            const isSelected = selectedSet.has(tooth);
            const condition = conditions[tooth] || "intact";
            const prevTooth = idx > 0 ? UPPER_TEETH_FDI[idx - 1] : undefined;
            const nextTooth = idx < UPPER_TEETH_FDI.length - 1 ? UPPER_TEETH_FDI[idx + 1] : undefined;
            const connectLeft =
              condition === "bridge" &&
              prevTooth !== undefined &&
              (conditions[prevTooth] === "bridge" ||
                conditions[prevTooth] === "crown" ||
                conditions[prevTooth] === "implant");
            const connectRight =
              condition === "bridge" &&
              nextTooth !== undefined &&
              (conditions[nextTooth] === "bridge" ||
                conditions[nextTooth] === "crown" ||
                conditions[nextTooth] === "implant");

            const treatments = activeTreatments[tooth] || [];
            const hasPlan = treatments.length > 0;
            const meta = TOOTH_METADATA[tooth];
            const treatmentHint = hasPlan ? ` • ${treatments.join(", ")}` : "";

            return (
              <div
                key={tooth}
                data-tooth-fdi={tooth}
                onPointerDown={(e) => handleToothPointerDown(tooth, e)}
                onClick={(e) => handleToothClick(tooth, e)}
                onPointerEnter={() => processDragOverTooth(tooth)}
                className={`group relative flex w-full flex-col items-center justify-end rounded-xl px-0.5 py-1.5 transition-all md:touch-none ${
                  readonly ? "cursor-default" : "cursor-pointer"
                } ${
                  isSelected
                    ? "bg-slate-900/10 ring-2 ring-slate-800 shadow-xs scale-[1.04] z-10"
                    : hasPlan
                    ? "bg-emerald-50/90 ring-1 ring-emerald-200/80"
                    : !readonly
                    ? "hover:bg-slate-100/70 hover:shadow-2xs"
                    : ""
                }`}
                title={`#${tooth} ${meta?.nameTr || ""} • ${CONDITION_LABELS_TR[condition]}${treatmentHint}`}
              >
                {/* Tooth Visual SVG representation (Upper jaw - roots point up) */}
                <div
                  className={`relative h-20 w-full max-w-[38px] flex items-center justify-center transition ${
                    hasPlan && !isSelected ? "opacity-80" : ""
                  }`}
                >
                  <AnatomicalToothSvg
                    fdi={tooth}
                    jaw="upper"
                    type={meta?.type || "molar"}
                    condition={condition}
                    isSelected={isSelected}
                    hasTreatments={hasPlan}
                    connectLeft={connectLeft}
                    connectRight={connectRight}
                  />
                </div>

                {/* Tooth Number */}
                <span
                  className={`mt-1 text-[11px] font-bold transition ${
                    isSelected
                      ? "text-slate-950 font-black"
                      : hasPlan
                      ? "text-emerald-700"
                      : condition !== "intact"
                      ? "text-slate-900"
                      : "text-slate-600 group-hover:text-slate-900"
                  }`}
                >
                  {tooth}
                </span>

                {condition === "intact" ? (
                  <span
                    className={`mt-0.5 size-1.5 rounded-full transition-all ${CONDITION_DOT_CLASS.intact}`}
                  />
                ) : (
                  <span
                    className={`mt-0.5 max-w-full truncate text-[8px] font-semibold leading-none tracking-tight ${CONDITION_SHORT_CLASS[condition]}`}
                  >
                    {CONDITION_SHORT_TR[condition]}
                  </span>
                )}
              </div>
            );
          })}
        </div>

      {/* Midline Occlusal Separator */}
      <div className="relative my-3 flex items-center justify-center">
        <div className="w-full border-t border-dashed border-slate-200"></div>
        <span className="absolute bg-slate-50/90 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 rounded-full">
          Oklüzal Düzlem
        </span>
      </div>

      {/* Lower Jaw Arch */}
      <div>
        {/* Lower teeth grid */}
        <div className="grid grid-cols-16 items-start justify-items-center gap-0.5 sm:gap-1">
          {LOWER_TEETH_FDI.map((tooth, idx) => {
            const isSelected = selectedSet.has(tooth);
            const condition = conditions[tooth] || "intact";
            const prevTooth = idx > 0 ? LOWER_TEETH_FDI[idx - 1] : undefined;
            const nextTooth = idx < LOWER_TEETH_FDI.length - 1 ? LOWER_TEETH_FDI[idx + 1] : undefined;
            const connectLeft =
              condition === "bridge" &&
              prevTooth !== undefined &&
              (conditions[prevTooth] === "bridge" ||
                conditions[prevTooth] === "crown" ||
                conditions[prevTooth] === "implant");
            const connectRight =
              condition === "bridge" &&
              nextTooth !== undefined &&
              (conditions[nextTooth] === "bridge" ||
                conditions[nextTooth] === "crown" ||
                conditions[nextTooth] === "implant");

            const treatments = activeTreatments[tooth] || [];
            const hasPlan = treatments.length > 0;
            const meta = TOOTH_METADATA[tooth];
            const treatmentHint = hasPlan ? ` • ${treatments.join(", ")}` : "";

            return (
              <div
                key={tooth}
                data-tooth-fdi={tooth}
                onPointerDown={(e) => handleToothPointerDown(tooth, e)}
                onClick={(e) => handleToothClick(tooth, e)}
                onPointerEnter={() => processDragOverTooth(tooth)}
                className={`group relative flex w-full flex-col items-center justify-start rounded-xl px-0.5 py-1.5 transition-all md:touch-none ${
                  readonly ? "cursor-default" : "cursor-pointer"
                } ${
                  isSelected
                    ? "bg-slate-900/10 ring-2 ring-slate-800 shadow-xs scale-[1.04] z-10"
                    : hasPlan
                    ? "bg-emerald-50/90 ring-1 ring-emerald-200/80"
                    : !readonly
                    ? "hover:bg-slate-100/70 hover:shadow-2xs"
                    : ""
                }`}
                title={`#${tooth} ${meta?.nameTr || ""} • ${CONDITION_LABELS_TR[condition]}${treatmentHint}`}
              >
                {/* Tooth Number */}
                <span
                  className={`mb-1 text-[11px] font-bold transition ${
                    isSelected
                      ? "text-slate-950 font-black"
                      : hasPlan
                      ? "text-emerald-700"
                      : condition !== "intact"
                      ? "text-slate-900"
                      : "text-slate-600 group-hover:text-slate-900"
                  }`}
                >
                  {tooth}
                </span>

                {/* Tooth Visual SVG representation (Lower jaw - roots point down) */}
                <div
                  className={`relative h-20 w-full max-w-[38px] flex items-center justify-center transition ${
                    hasPlan && !isSelected ? "opacity-80" : ""
                  }`}
                >
                  <AnatomicalToothSvg
                    fdi={tooth}
                    jaw="lower"
                    type={meta?.type || "molar"}
                    condition={condition}
                    isSelected={isSelected}
                    hasTreatments={hasPlan}
                    connectLeft={connectLeft}
                    connectRight={connectRight}
                  />
                </div>

                {condition === "intact" ? (
                  <span
                    className={`mt-0.5 size-1.5 rounded-full transition-all ${CONDITION_DOT_CLASS.intact}`}
                  />
                ) : (
                  <span
                    className={`mt-0.5 max-w-full truncate text-[8px] font-semibold leading-none tracking-tight ${CONDITION_SHORT_CLASS[condition]}`}
                  >
                    {CONDITION_SHORT_TR[condition]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 hidden items-center justify-between border-t border-slate-100 pt-2.5 md:flex">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-slate-900"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Alt Çene (Mandibula)
            </span>
          </div>
          <div className="hidden items-center gap-3 text-[11px] font-semibold text-slate-400 md:flex">
            <span>Sağ (Q4)</span>
            <span className="text-slate-200">|</span>
            <span>Sol (Q3)</span>
          </div>
        </div>
    </div>
  );
}
