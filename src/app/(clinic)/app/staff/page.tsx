"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchStaffListAction } from "./actions";
import { StaffView } from "./staff-view";

export default function StaffPage() {
  return (
    <PageLoader
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Çalışanlar yükleniyor...
        </div>
      }
      load={async () => {
        const result = await fetchStaffListAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (result.forbidden) return redirectTo("/app");
        if (!result.success || !result.data) {
          return (
        <main className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-xl font-bold text-[#0b1f4d]">Çalışanlar Yüklenemedi</h1>
          <p className="mt-2 text-sm text-slate-500">
            {result.error || "Çalışan listesi alınırken bir hata oluştu."}
          </p>
        </main>
      );
        }
        return (
          <StaffView
            key={result.data.workspaceId}
            initialMembers={result.data.members}
            maxStaff={result.data.max}
          />
        );
      }}
    />
  );
}
