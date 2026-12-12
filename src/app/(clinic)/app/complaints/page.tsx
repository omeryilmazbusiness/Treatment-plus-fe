"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchMyComplaintsAction } from "../actions";
import { ComplaintsView } from "./complaints-view";

export default function ComplaintsPage() {
  return (
    <PageLoader
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Yükleniyor...
        </div>
      }
      load={async () => {
        const result = await fetchMyComplaintsAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (!result.success || !result.data) {
          return (
        <main className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-xl font-bold text-[#0b1f4d]">Destek Sayfası Yüklenemedi</h1>
          <p className="mt-2 text-sm text-slate-500">
            {result.error || "Destek kayıtları alınırken bir hata oluştu."}
          </p>
        </main>
      );
        }
        return (
          <ComplaintsView
            clinicName={result.data.clinicName}
            initialComplaints={result.data.page.items}
          />
        );
      }}
    />
  );
}
