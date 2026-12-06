import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchMyComplaintsAction } from "../actions";
import { ComplaintsView } from "./complaints-view";

async function ComplaintsContent() {
  await connection();
  const result = await fetchMyComplaintsAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  if (!result.success || !result.data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-[#0b1f4d]">Şikayet &amp; Bildiri Yüklenemedi</h1>
        <p className="mt-2 text-sm text-slate-500">
          {result.error || "Bildiriler alınırken bir hata oluştu."}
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
}

export default function ComplaintsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Yükleniyor...
        </div>
      }
    >
      <ComplaintsContent />
    </Suspense>
  );
}
