"use client";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchPlansListAction } from "./actions";
import { PlansListClient } from "./plans-list-client";

export default function PlansPage() {
  return (
    <PageLoader
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-ink-soft">
          Tedavi planları yükleniyor...
        </div>
      }
      load={async () => {
        const result = await fetchPlansListAction();
        if (result.unauthenticated) return redirectTo("/login");
        if (!result.success || !result.data) {
          return (
            <main className="mx-auto max-w-xl px-6 py-20 text-center">
              <h1 className="font-serif text-2xl font-medium text-ink">Planlar Yüklenemedi</h1>
              <p className="mt-2 text-sm text-ink-soft">
                {result.error || "Tedavi planları alınırken bir hata oluştu."}
              </p>
            </main>
          );
        }
        return (
          <PlansListClient
            key={result.data.workspaceId}
            workspaceId={result.data.workspaceId}
            initialPlans={result.data.plans}
            initialPatients={result.data.patients}
            doctors={result.data.doctors}
            currency={result.data.currency}
            allowsWebPresentation={result.data.allowsWebPresentation}
          />
        );
      }}
    />
  );
}
