"use client";

import { LogOut } from "lucide-react";

import { logoutClinicAction } from "@/app/login/actions";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { clearTabs } from "./tabs-store";

/** Header logout. Clears the persisted tab strip so accounts never share tabs. */
export function LogoutButton() {
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;
  return (
    <form action={logoutClinicAction} onSubmit={clearTabs}>
      <button
        type="submit"
        aria-label={nav.logout}
        title={nav.logout}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-[#0b1f4d] tp-icon-btn hover:bg-white/70 hover:text-rose-600"
      >
        <LogOut className="size-6" strokeWidth={1.8} />
      </button>
    </form>
  );
}

/** Sidebar bottom logout button (dark drawer). */
export function SidebarLogoutButton() {
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;
  return (
    <form
      action={logoutClinicAction}
      onSubmit={clearTabs}
      className="mt-auto hidden border-t border-white/10 pt-3 lg:block"
    >
      <button
        type="submit"
        className="tp-nav-item flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] font-semibold text-white/55 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
      >
        <LogOut className="size-5 shrink-0" strokeWidth={1.7} />
        <span>{nav.logoutLong}</span>
      </button>
    </form>
  );
}
