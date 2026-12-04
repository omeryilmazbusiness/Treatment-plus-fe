import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchAdminBootstrapAction } from "./actions";
import { AdminPanelClient } from "./admin-panel-client";

async function AdminContent() {
  await connection();
  const result = await fetchAdminBootstrapAction();

  if (result.unauthenticated) {
    redirect("/login");
  }
  if (result.forbidden) {
    redirect("/app");
  }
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

  return <AdminPanelClient initialData={result.data} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#f7f8fa] text-sm text-slate-500">
          Admin paneli yükleniyor...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
