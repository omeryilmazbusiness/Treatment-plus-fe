"use client";

import {
  Building2,
  ChevronRight,
  Coins,
  LogOut,
  Package,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { logoutClinicAction } from "@/app/login/actions";
import { PageHeaderPortal } from "../header-context-slot";
import { clearTabs } from "../tabs-store";

interface SettingsItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const SETTINGS_ITEMS: readonly SettingsItem[] = [
  {
    href: "/app/clinic",
    label: "Klinik",
    icon: Building2,
  },
  {
    href: "/app/doctors",
    label: "Hekimler",
    icon: UserCheck,
  },
  {
    href: "/app/pricing",
    label: "Fiyatlar",
    icon: Coins,
  },
  {
    href: "/app/packages",
    label: "Paketler",
    icon: Package,
  },
];

export function SettingsClient() {
  return (
    <div
      data-testid="settings-hub"
      className="mx-auto flex w-full max-w-[1500px] flex-col gap-3 pb-4"
    >
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">Klinik</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            Ayarlar
          </h1>
        </div>
      </PageHeaderPortal>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-3 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] sm:p-6">
        <div className="tp-stagger flex flex-col gap-2">
          {SETTINGS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="tp-card group flex min-h-14 items-center gap-3.5 rounded-2xl bg-slate-50/70 px-4 py-3.5 ring-1 ring-slate-900/[0.04] transition hover:bg-slate-50"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b1f4d] shadow-2xs ring-1 ring-slate-900/[0.05]">
                  <Icon className="size-5" strokeWidth={1.8} />
                </span>
                <p className="min-w-0 flex-1 truncate text-sm font-bold text-[#0b1f4d]">
                  {item.label}
                </p>
                <ChevronRight className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#0b1f4d]" />
              </Link>
            );
          })}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <form action={logoutClinicAction} onSubmit={clearTabs}>
            <button
              type="submit"
              className="tp-btn flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 ring-1 ring-rose-200/70 transition hover:bg-rose-100/70"
            >
              <LogOut className="size-4 shrink-0" strokeWidth={2} />
              <span>Oturumu Kapat</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
