"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Loader2 } from "lucide-react";

import { CanvasErrorBoundary } from "@/ui/canvas-error-boundary";

import type {
  StudioPlanItem,
  StudioVisit,
  ToothCondition,
} from "@/ui/treatment-studio/types";

const SimulationModule = dynamic(
  () =>
    import("@/ui/treatment-studio/simulation-module").then(
      (mod) => mod.SimulationModule
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full flex-col items-center justify-center gap-3 rounded-[1.5rem] bg-[#070d1f] text-slate-300 sm:h-[520px]">
        <Loader2 className="h-7 w-7 animate-spin text-sky-400" />
        <span className="text-xs font-medium tracking-wide text-slate-400">
          3D Model Yükleniyor…
        </span>
      </div>
    ),
  }
);

const DEMO_CONDITIONS: Record<string, ToothCondition> = {
  "14": "missing",
  "12": "missing",
  "22": "missing",
  "24": "missing",
  "11": "caries",
  "21": "caries",
  "36": "root_canal",
};

const DEMO_VISITS: StudioVisit[] = [
  {
    id: "landing-visit-1",
    orderNum: 1,
    title: "1. Seans · İmplant & Endodonti",
    phaseLabel: "1. Aşama",
    chartTeeth: ["14", "12", "22", "24", "36"],
  },
  {
    id: "landing-visit-2",
    orderNum: 2,
    title: "2. Seans · Zirkonyum & Estetik Restorasyon",
    phaseLabel: "2. Aşama",
    chartTeeth: ["11", "21"],
  },
];

const DEMO_ITEMS: StudioPlanItem[] = [
  {
    id: "landing-demo-1",
    treatmentCode: "TR04",
    treatmentType: "implant",
    treatmentName: "Dental İmplant Tedavisi",
    teeth: ["14", "12", "22", "24"],
    quantity: 4,
    unitPrice: 14000,
    visitId: "landing-visit-1",
  },
  {
    id: "landing-demo-2",
    treatmentCode: "TR02",
    treatmentType: "root_canal",
    treatmentName: "Kanal Tedavisi (Endodonti)",
    teeth: ["36"],
    quantity: 1,
    unitPrice: 3500,
    visitId: "landing-visit-1",
  },
  {
    id: "landing-demo-3",
    treatmentCode: "TR03",
    treatmentType: "crown",
    treatmentName: "Zirkonyum Porselen Kron",
    teeth: ["11", "21"],
    quantity: 2,
    unitPrice: 4800,
    visitId: "landing-visit-2",
  },
];

export function LandingDemoSimulation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldMount(true);
      setIsInView(true);
      return;
    }

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMount(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    mountObserver.observe(el);

    const playObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setIsInView(visible);
      },
      { threshold: 0.25 }
    );
    playObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-[2rem] bg-[#0a0f1d] shadow-xl ring-1 ring-slate-900/10"
    >
      {shouldMount ? (
        <CanvasErrorBoundary dark label="3D tedavi simülasyonu şu an yüklenemedi">
          <SimulationModule
            planItems={DEMO_ITEMS}
            visits={DEMO_VISITS}
            conditions={DEMO_CONDITIONS}
            darkMode
            isActive={isInView}
            autoPlay
            minimal
            loop
          />
        </CanvasErrorBoundary>
      ) : (
        <div className="flex h-[360px] w-full flex-col items-center justify-center gap-3 bg-[#070d1f] text-slate-300 sm:h-[520px]">
          <Box className="h-8 w-8 text-sky-400/80" />
          <span className="text-xs font-medium tracking-wide text-slate-400">
            3D Tedavi Simülasyonu
          </span>
        </div>
      )}
    </div>
  );
}
