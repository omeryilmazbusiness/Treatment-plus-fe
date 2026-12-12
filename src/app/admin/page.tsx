"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchAdminBootstrapAction } from "./actions";
import { AdminPanelClient } from "./admin-panel-client";

const VALID_TABS = ["overview", "users", "plans", "complaints", "admins"] as const;
type AdminTabKey = (typeof VALID_TABS)[number];

const fallback = (
  <div className="flex min-h-dvh items-center justify-center bg-[#f7f8fa] text-sm text-slate-500">
    Admin paneli yükleniyor...
  </div>
);

function AdminContent() {
  const rawTab = useSearchParams().get("tab");
  const initialTab: AdminTabKey =
    rawTab && (VALID_TABS as readonly string[]).includes(rawTab)
      ? (rawTab as AdminTabKey)
      : "overview";
  return (
    <PageLoader
      fallback={fallback}
      load={async () => {
        const result = await fetchAdminBootstrapAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (result.forbidden) return redirectTo("/app");
        if (!result.success || !result.data) {
          return (
            <main className="mx-auto max-w-xl px-6 py-20 text-center">
              <h1 className="text-xl font-bold text-slate-900">Admin Paneli Yüklenemedi</h1>
              <p className="mt-2 text-sm text-slate-500">
                {result.error || "Admin verileri alınırken bir hata oluştu."}
              </p>
            </main>
          );
        }
        return <AdminPanelClient initialData={result.data} initialTab={initialTab} />;
      }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={fallback}>
      <AdminContent />
    </Suspense>
  );
}
