import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchClinicSettingsDataAction } from "../actions";
import { PricingView } from "./pricing-view";

async function PricingContent() {
  await connection();
  const result = await fetchClinicSettingsDataAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  if (!result.success || !result.data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-[#0b1f4d]">
          Fiyat Listesi Yüklenemedi
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {result.error || "Fiyat bilgileri alınırken bir hata oluştu."}
        </p>
      </main>
    );
  }

  if (result.data.userRole === "staff") {
    redirect("/app");
  }

  return (
    <PricingView
      key={result.data.workspaceId}
      initialSettings={result.data.settings}
      initialTreatments={result.data.treatments}
      initialPriceList={result.data.priceList}
    />
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Fiyat listesi yükleniyor...
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}
