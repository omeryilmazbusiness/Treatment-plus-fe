import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchClinicSettingsDataAction } from "../actions";
import { TemplateView } from "./template-view";

async function TemplateContent() {
  await connection();

  const result = await fetchClinicSettingsDataAction();

  if (result.unauthenticated) {
    redirect("/login");
  }

  if (!result.success || !result.data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="text-xl font-bold text-[#0b1f4d]">Şablon Varsayılanları Yüklenemedi</h1>
        <p className="mt-2 text-sm text-slate-500">
          {result.error || "PDF şablon ayarları alınırken bir hata oluştu."}
        </p>
      </main>
    );
  }

  return (
    <TemplateView
      key={result.data.workspaceId}
      initialSettings={result.data.settings}
      userEmail={result.data.userEmail}
    />
  );
}

export default function TemplatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Şablon varsayılanları yükleniyor...
        </div>
      }
    >
      <TemplateContent />
    </Suspense>
  );
}
