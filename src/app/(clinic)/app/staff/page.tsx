import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchStaffListAction } from "./actions";
import { StaffView } from "./staff-view";

async function StaffContent() {
  await connection();
  const result = await fetchStaffListAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  if (result.forbidden) {
    redirect("/app");
  }

  if (!result.success || !result.data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-[#0b1f4d]">
          Çalışanlar Yüklenemedi
        </h1>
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
}

export default function StaffPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Çalışanlar yükleniyor...
        </div>
      }
    >
      <StaffContent />
    </Suspense>
  );
}
