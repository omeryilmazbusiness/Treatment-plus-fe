import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { fetchClinicSettingsDataAction } from "../actions";
import { TemplateView } from "./template-view";

interface PageProps {
  searchParams?: Promise<{ tab?: string }>;
}

async function TemplateContent({ searchParams }: PageProps) {
  await connection();
  const sp = searchParams ? await searchParams : {};
  const rawTab = sp.tab;
  const initialTab =
    rawTab && ["prefs", "copy", "preview"].includes(rawTab)
      ? (rawTab as "prefs" | "copy" | "preview")
      : "prefs";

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
      initialTab={initialTab}
    />
  );
}

export default function TemplatePage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          Şablon varsayılanları yükleniyor...
        </div>
      }
    >
      <TemplateContent {...props} />
    </Suspense>
  );
}
