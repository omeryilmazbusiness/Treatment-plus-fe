"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchClinicSettingsDataAction } from "../actions";
import { PricingView } from "./pricing-view";

export default function PricingPage() {
  return (
    <PageLoader
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Fiyat listesi yükleniyor...
        </div>
      }
      load={async () => {
        const result = await fetchClinicSettingsDataAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (!result.success || !result.data) {
          return (
        <main className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-xl font-bold text-[#0b1f4d]">Fiyat Listesi Yüklenemedi</h1>
          <p className="mt-2 text-sm text-slate-500">
            {result.error || "Fiyat bilgileri alınırken bir hata oluştu."}
          </p>
        </main>
      );
        }
        if (result.data.userRole === "staff") return redirectTo("/app");
        return (
          <PricingView
            key={result.data.workspaceId}
            initialSettings={result.data.settings}
            initialTreatments={result.data.treatments}
            initialPriceList={result.data.priceList}
          />
        );
      }}
    />
  );
}
