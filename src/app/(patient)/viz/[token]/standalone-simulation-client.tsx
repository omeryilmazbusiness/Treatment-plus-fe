"use client";

import { useEffect, useMemo } from "react";
import { Sparkles } from "lucide-react";

import { recordPublicEventAction } from "@/app/(clinic)/app/plans/actions";
import { SimulationModule } from "@/ui/treatment-studio/simulation-module";
import {
  inferTreatmentType,
  type StudioPlanItem,
  type StudioVisit,
} from "@/ui/treatment-studio/types";

export interface PublicVizClip {
  code: string;
  teeth?: string[];
  title: string;
  moves?: unknown;
}

export interface PublicVizPlaylist {
  plan_id: string;
  locale?: string;
  clips?: PublicVizClip[];
}

export function StandaloneSimulationClient({
  playlist,
  token,
}: {
  playlist: PublicVizPlaylist;
  token: string;
}) {
  useEffect(() => {
    if (
      !token ||
      token === "demo-preview" ||
      token.startsWith("demo-") ||
      token === "TP-2026-0842"
    ) {
      return;
    }
    recordPublicEventAction(token, "viz_played", {
      source: "standalone_viz",
    }).catch(() => {});
  }, [token]);

  const { planItems, visits } = useMemo(() => {
    const clips = Array.isArray(playlist.clips) ? playlist.clips : [];
    const visitId = "standalone-visit-1";
    const allTeeth = new Set<string>();

    const mappedItems: StudioPlanItem[] = clips.map((clip, idx) => {
      const teeth = Array.isArray(clip.teeth) ? clip.teeth : [];
      teeth.forEach((t) => allTeeth.add(t));
      return {
        id: `viz-clip-${idx}`,
        treatmentCode: clip.code || undefined,
        animationCode: clip.code || undefined,
        treatmentType: inferTreatmentType(clip.title || "", clip.code || ""),
        treatmentName: clip.title || clip.code || "Tedavi",
        teeth,
        quantity: Math.max(1, teeth.length),
        unitPrice: 0,
        visitId,
      };
    });

    const mappedVisits: StudioVisit[] =
      mappedItems.length > 0
        ? [
            {
              id: visitId,
              orderNum: 1,
              title: "Tedavi Simülasyonu",
              phaseLabel: "1. Aşama",
              chartTeeth: Array.from(allTeeth),
            },
          ]
        : [];

    return { planItems: mappedItems, visits: mappedVisits };
  }, [playlist.clips]);

  return (
    <main className="flex min-h-dvh w-full flex-col bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 pb-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-cyan-400 sm:text-sm">
          <Sparkles className="size-4 shrink-0 text-cyan-400" />
          <span className="truncate">3D Parametrik Çene &amp; Diş Simülasyonu</span>
        </div>
      </header>

      <div className="flex-1 w-full max-w-6xl mx-auto p-3 sm:p-5 md:p-6">
        <SimulationModule
          planItems={planItems}
          visits={visits}
          conditions={{}}
          darkMode
        />
      </div>
    </main>
  );
}
