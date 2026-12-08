import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchPackagesDataAction } from "../actions";
import { PackagesView } from "./packages-view";

async function PackagesContent() {
  await connection();
  const result = await fetchPackagesDataAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  if (!result.success || !result.data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-[#0b1f4d]">
          Paket Bilgileri Yüklenemedi
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {result.error || "Paket bilgileri alınırken bir hata oluştu."}
        </p>
      </main>
    );
  }

  if (result.data.userRole === "staff") {
    redirect("/app");
  }

  return (
    <PackagesView
      key={result.data.workspaceId}
      clinicName={result.data.clinicName}
      userEmail={result.data.userEmail}
      initialSubscription={result.data.subscription}
      plans={result.data.plans}
      addons={result.data.addons}
      salesWhatsAppNumber={result.data.salesWhatsAppNumber}
    />
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Paketler yükleniyor...
        </div>
      }
    >
      <PackagesContent />
    </Suspense>
  );
}
