"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchClinicSettingsDataAction } from "../actions";
import { DoctorsView } from "./doctors-view";

export default function DoctorsPage() {
  return (
    <PageLoader
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Hekimler yükleniyor...
        </div>
      }
      load={async () => {
        const result = await fetchClinicSettingsDataAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (!result.success || !result.data) {
          return (
        <main className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-xl font-bold text-[#0b1f4d]">Hekim Bilgileri Yüklenemedi</h1>
          <p className="mt-2 text-sm text-slate-500">
            {result.error || "Hekim bilgileri alınırken bir hata oluştu."}
          </p>
        </main>
      );
        }
        if (result.data.userRole === "staff") return redirectTo("/app");
        return (
          <DoctorsView
            key={result.data.workspaceId}
            initialSettings={result.data.settings}
          />
        );
      }}
    />
  );
}
