"use client";

import type { ReactNode } from "react";

import { PageLoader, redirectTo } from "@/ui/page-loader";

import { fetchSetupDataAction } from "./actions";
import { SetupScreen } from "./setup-screen";

export function SetupContent({ fallback }: { fallback: ReactNode }) {
  return (
    <PageLoader
      fallback={fallback}
      load={async () => {
  const result = await fetchSetupDataAction();

  if (result.unauthenticated) return redirectTo("/login");

  if (result.success && result.data?.userRole === "staff") return redirectTo("/app");

  if (!result.success || !result.data) {
    return (
      <div className="setup-night relative isolate flex min-h-dvh items-center justify-center px-6 text-center text-white">
        <div aria-hidden className="setup-aurora fixed inset-0 -z-10" />
        <div className="setup-glass max-w-md rounded-[28px] p-8">
          <h1 className="text-xl font-semibold">Kurulum yüklenemedi</h1>
          <p className="mt-2 text-sm text-white/60">
            {result.error ?? "Bilgiler alınırken bir hata oluştu."}
          </p>
          <a
            href="/setup"
            className="setup-pill mt-6 inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white/90"
          >
            Tekrar dene
          </a>
        </div>
      </div>
    );
  }

  return (
    <SetupScreen
      key={result.data.workspaceId}
      settings={result.data.settings}
      catalog={result.data.catalog}
    />
  );
}}
    />
  );
}
