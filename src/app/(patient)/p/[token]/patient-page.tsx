"use client";

import { AlertCircle } from "lucide-react";
import { usePathname } from "next/navigation";

import { SAMPLE_ULTIMATE_PLAN } from "@/app/ornekler/ultimate/sample-ultimate-data";
import type { UltimatePlanDTO } from "@/modules/share/domain/share";
import {
  normalizeLocale,
  translateUltimatePlanDTO,
} from "@/platform/translate/dynamic-translate";
import { PageLoader, segmentAfter } from "@/ui/page-loader";

import { PatientPresentationClient } from "./patient-presentation-client";

function Unavailable({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-center">
      <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <AlertCircle className="size-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">Tedavi Planına Ulaşılamadı</h2>
        <p className="text-xs text-slate-600 leading-relaxed font-light">
          {message ||
            "Bu bağlantı geçersiz veya süresi dolmuş olabilir. Lütfen kliniğiniz ile iletişime geçiniz."}
        </p>
      </div>
    </main>
  );
}

export function PatientPage() {
  const token = segmentAfter(usePathname(), "/p/");
  return (
    <PageLoader
      loadKey={token}
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 text-xs font-medium">
          Tedavi planınız yükleniyor...
        </div>
      }
      load={async () => {
        if (!token || token === "_") return <Unavailable message="" />;
        const isDemoToken =
          token === "demo-preview" || token.startsWith("demo-") || token === "TP-2026-0842";
        if (isDemoToken) {
          return <PatientPresentationClient data={SAMPLE_ULTIMATE_PLAN} token={token} />;
        }

        let planData: UltimatePlanDTO | null = null;
        let errorMsg = "";
        try {
          const res = await fetch(`/v1/public/plans/${encodeURIComponent(token)}`, {
            method: "GET",
            cache: "no-store",
          });
          if (res.ok) {
            const fetched = (await res.json()) as UltimatePlanDTO;
            const targetLocale =
              normalizeLocale(fetched?.plan?.locale) ??
              normalizeLocale(fetched?.clinic?.locale) ??
              "tr";
            planData = await translateUltimatePlanDTO(fetched, targetLocale);
          } else {
            errorMsg = "Tedavi planı bulunamadı veya bağlantı süresi dolmuş olabilir.";
          }
        } catch {
          errorMsg = "Bağlantı sağlanamadı. Lütfen daha sonra tekrar deneyiniz.";
        }

        if (!planData) return <Unavailable message={errorMsg} />;
        return <PatientPresentationClient data={planData} token={token} />;
      }}
    />
  );
}
