"use client";

import { AlertCircle } from "lucide-react";
import { usePathname } from "next/navigation";

import { SAMPLE_ULTIMATE_PLAN } from "@/app/ornekler/ultimate/sample-ultimate-data";
import { PageLoader, segmentAfter } from "@/ui/page-loader";

import {
  StandaloneSimulationClient,
  type PublicVizPlaylist,
} from "./standalone-simulation-client";

function Unavailable({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-center">
      <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400">
          <AlertCircle className="size-6" />
        </div>
        <h2 className="text-base font-bold text-white">3D Simülasyona Ulaşılamadı</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          {message ||
            "Bu bağlantı geçersiz veya süresi dolmuş olabilir. Lütfen kliniğiniz ile iletişime geçiniz."}
        </p>
      </div>
    </main>
  );
}

export function VizPage() {
  const token = segmentAfter(usePathname(), "/viz/");
  return (
    <PageLoader
      loadKey={token}
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400 text-xs font-medium">
          3D tedavi simülasyonu yükleniyor...
        </div>
      }
      load={async () => {
        if (!token || token === "_") return <Unavailable message="" />;
        let playlist: PublicVizPlaylist | null = null;
        let errorMsg = "";
        const isDemoToken =
          token === "demo-preview" || token.startsWith("demo-") || token === "TP-2026-0842";

        if (isDemoToken) {
          playlist = {
            plan_id: SAMPLE_ULTIMATE_PLAN.plan.id,
            locale: SAMPLE_ULTIMATE_PLAN.plan.locale || "tr",
            clips: SAMPLE_ULTIMATE_PLAN.plan.items.map((item) => ({
              code: item.animation_code || "",
              teeth:
                item.teeth && item.teeth.length > 0
                  ? item.teeth
                  : item.tooth_number
                    ? [item.tooth_number]
                    : [],
              title: item.treatment_name,
            })),
          };
        } else {
          try {
            const res = await fetch(`/v1/public/plans/${encodeURIComponent(token)}/viz`, {
              method: "GET",
              cache: "no-store",
            });
            if (res.ok) {
              playlist = (await res.json()) as PublicVizPlaylist;
            } else {
              errorMsg = "3D simülasyon bulunamadı veya bağlantı süresi dolmuş olabilir.";
            }
          } catch {
            errorMsg = "Bağlantı sağlanamadı. Lütfen daha sonra tekrar deneyiniz.";
          }
        }

        if (!playlist) return <Unavailable message={errorMsg} />;
        return <StandaloneSimulationClient playlist={playlist} token={token} />;
      }}
    />
  );
}
