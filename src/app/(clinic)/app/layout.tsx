import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { fetchTermsGateStatusAction } from "@/app/terms/actions";
import { readUiLocale } from "@/platform/i18n/server";
import { TermsGateModal } from "@/ui/auth/terms-gate";
import { PanelDocumentLocale, UiLocaleProvider } from "@/ui/i18n/locale-provider";
import { Mark } from "@/ui/mark";
import { fetchCurrentRoleAction } from "./actions";
import { ClinicNav } from "./clinic-nav";
import { HeaderContextSlot } from "./header-context-slot";
import { SidebarLogoutButton } from "./logout-button";
import { MotionShell } from "./motion-shell";

async function TermsGateServer() {
  await connection();
  const status = await fetchTermsGateStatusAction();
  if (!status.needsReacceptance || !status.terms) {
    return null;
  }
  return <TermsGateModal terms={status.terms} />;
}

async function ClinicNavServer() {
  await connection();
  const [role, initialLocale] = await Promise.all([
    fetchCurrentRoleAction(),
    readUiLocale(),
  ]);
  return (
    <UiLocaleProvider initialLocale={initialLocale}>
      <ClinicNav isStaff={role === "staff"} />
    </UiLocaleProvider>
  );
}

/**
 * Persistent app shell. The sidebar and top header bar are fixed and sit above
 * page modals (z-55), so they stay visible on every /app screen.
 *
 * Palette: premium white field, black drawer, navy accents.
 */
export default function ClinicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#f7f8fa]">
      <PanelDocumentLocale />
      {/* Çok hafif lacivert ambient — parlak renk yok */}
      <div className="pointer-events-none fixed -start-40 -top-40 size-[26rem] rounded-full bg-[#0b1f4d]/[0.04] blur-3xl" />
      <div className="pointer-events-none fixed -bottom-48 end-0 size-[28rem] rounded-full bg-slate-300/25 blur-3xl" />

      {/* Sol sabit menü — siyah drawer (RTL'de sağda konumlanır) */}
      <aside className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 rounded-2xl bg-[#0a0a0a] p-1.5 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.55)] lg:inset-y-0 lg:start-0 lg:end-auto lg:bottom-0 lg:z-[55] lg:flex lg:w-60 lg:flex-col lg:rounded-none lg:border-e lg:border-white/5 lg:p-4 lg:shadow-none">
        <Link
          href="/app"
          aria-label="Treatment+"
          className="mb-6 hidden items-center gap-3 px-1 pt-1 lg:flex"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-white">
            <Mark className="size-6" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Treatment<span className="text-[#8eb4ff]">+</span>
          </span>
        </Link>

        <Suspense
          fallback={
            <nav className="flex gap-1 lg:flex-col lg:gap-1.5">
              <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
              <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
              <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
            </nav>
          }
        >
          <ClinicNavServer />
        </Suspense>
        <SidebarLogoutButton />
      </aside>

      <div className="relative flex min-h-dvh flex-col gap-3 px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-3 lg:gap-4 lg:pb-5 lg:ps-[16.5rem] lg:pe-5 lg:pt-5">
        {/* Üst bar — sayfa ile birlikte kayar, sabit kalmaz */}
        <header className="relative z-30 flex min-h-16 w-full shrink-0 items-center gap-2.5 rounded-2xl border border-white/70 bg-white/85 px-3 py-2.5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl backdrop-saturate-150 sm:gap-3 sm:px-6 sm:py-2 lg:h-[4.5rem]">
          <Link href="/app" className="flex shrink-0 items-center lg:hidden" aria-label="Treatment+">
            <Mark className="size-7" />
          </Link>

          <HeaderContextSlot />
        </header>

        <main className="min-w-0 flex-1">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white/40" />}>
            <MotionShell>{children}</MotionShell>
          </Suspense>
        </main>
      </div>

      <Suspense fallback={null}>
        <TermsGateServer />
      </Suspense>
    </div>
  );
}
