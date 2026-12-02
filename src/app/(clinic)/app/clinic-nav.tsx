"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  Coins,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCheck,
} from "lucide-react";

import { logoutClinicAction } from "@/app/login/actions";
import { clearTabs, readLastPlanPath, writeLastPlanPath } from "./tabs-store";

type NavLeaf = {
  href: string;
  label: string;
  short: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const TOP_ITEMS: NavLeaf[] = [
  {
    href: "/app",
    label: "Genel Bakış",
    short: "Genel",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/app/plans",
    label: "Tedavi Planları",
    short: "Planlar",
    icon: FileText,
  },
];

const SETTINGS_CHILDREN: NavLeaf[] = [
  {
    href: "/app/clinic",
    label: "Klinik",
    short: "Klinik",
    icon: Building2,
    exact: true,
  },
  {
    href: "/app/doctors",
    label: "Hekimler",
    short: "Hekimler",
    icon: UserCheck,
  },
  {
    href: "/app/template",
    label: "Şablon",
    short: "Şablon",
    icon: FileCheck2,
  },
  {
    href: "/app/pricing",
    label: "Fiyatlar",
    short: "Fiyatlar",
    icon: Coins,
  },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  item,
  pathname,
  hrefOverride,
  onClick,
  nested = false,
  className = "",
}: {
  item: NavLeaf;
  pathname: string;
  hrefOverride?: string;
  onClick?: () => void;
  nested?: boolean;
  className?: string;
}) {
  const active = isActive(pathname, item.href, item.exact);
  const Icon = item.icon;

  return (
    <Link
      href={hrefOverride ?? item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`tp-nav-item group relative flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 sm:px-2 lg:flex-row lg:gap-3.5 lg:py-3 ${
        nested ? "lg:ml-3 lg:px-3 lg:py-2.5" : "lg:px-4"
      } ${
        active
          ? "bg-white/[0.08] text-white"
          : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
      } ${className}`}
    >
      {active && (
        <span className="tp-nav-indicator absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#8eb4ff] sm:inset-x-6 lg:inset-x-auto lg:bottom-2 lg:left-0 lg:top-2 lg:h-auto lg:w-1" />
      )}
      <Icon
        className={`shrink-0 ${nested ? "size-4 lg:size-[1.125rem]" : "size-5"}`}
        strokeWidth={active ? 2 : 1.7}
      />
      <span className="text-[10px] font-semibold leading-none sm:text-[11px] lg:hidden">
        {item.short}
      </span>
      <span
        className={`hidden font-semibold lg:inline ${
          nested ? "text-[13px] text-white/80" : "text-[15px]"
        }`}
      >
        {item.label}
      </span>
    </Link>
  );
}

function ClinicNavContent() {
  const pathname = usePathname();
  const isChildActive = SETTINGS_CHILDREN.some((item) =>
    isActive(pathname, item.href, item.exact),
  );
  const isSettingsRoute = isActive(pathname, "/app/settings");

  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPlanPath, setLastPlanPath] = useState<string | null>(null);
  const settingsGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname.startsWith("/app/plans/") && pathname.length > "/app/plans/".length) {
      writeLastPlanPath(pathname);
      setLastPlanPath(pathname);
    } else if (pathname === "/app/plans") {
      writeLastPlanPath(null);
      setLastPlanPath(null);
    } else {
      setLastPlanPath(readLastPlanPath());
    }
  }, [pathname]);

  useEffect(() => {
    if (isChildActive) {
      setDesktopOpen(true);
    }
  }, [isChildActive]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (
        settingsGroupRef.current &&
        !settingsGroupRef.current.contains(event.target as Node)
      ) {
        setMobileOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [mobileOpen]);

  const settingsHighlighted = isSettingsRoute || (isChildActive && !desktopOpen);

  return (
    <nav aria-label="Ana menü" className="flex gap-0.5 lg:flex-1 lg:flex-col lg:gap-1.5">
      {TOP_ITEMS.map((item) => {
        const isPlansNav = item.href === "/app/plans";
        const onPlanDetail =
          pathname.startsWith("/app/plans/") && pathname.length > "/app/plans/".length;
        // Başka sekmedeyken Tedavi Planları'na tıklayınca açık kalan hasta belgesine dön;
        // zaten o belgedeyken tıklanırsa plan listesine dön.
        const hrefOverride =
          isPlansNav && !onPlanDetail && lastPlanPath ? lastPlanPath : undefined;

        return (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            hrefOverride={hrefOverride}
            onClick={
              isPlansNav && onPlanDetail
                ? () => {
                    writeLastPlanPath(null);
                    setLastPlanPath(null);
                  }
                : undefined
            }
            className="flex-1 lg:flex-none"
          />
        );
      })}

      {/* Ayarlar açılır/kapanır grubu: Klinik, Şablon, Fiyatlar */}
      <div ref={settingsGroupRef} className="relative flex-1 lg:flex lg:flex-none lg:flex-col">
        <button
          type="button"
          onClick={() => {
            setDesktopOpen((prev) => !prev);
            setMobileOpen((prev) => !prev);
          }}
          aria-expanded={desktopOpen}
          aria-controls="settings-submenu"
          className={`tp-nav-item group relative flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-2 sm:px-2 lg:flex-row lg:gap-3.5 lg:px-4 lg:py-3 ${
            settingsHighlighted
              ? "bg-white/[0.08] text-white"
              : desktopOpen || isChildActive
                ? "text-white/90 hover:bg-white/[0.05] hover:text-white"
                : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
          }`}
        >
          {settingsHighlighted && (
            <span className="tp-nav-indicator absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#8eb4ff] sm:inset-x-6 lg:inset-x-auto lg:bottom-2 lg:left-0 lg:top-2 lg:h-auto lg:w-1" />
          )}
          <Settings
            className="size-5 shrink-0"
            strokeWidth={settingsHighlighted || isChildActive ? 2 : 1.7}
          />
          <span className="text-[10px] font-semibold leading-none sm:text-[11px] lg:hidden">
            Ayarlar
          </span>
          <span className="hidden font-semibold text-[15px] lg:inline">Ayarlar</span>
          <ChevronDown
            aria-hidden
            className={`ml-auto hidden size-4 shrink-0 text-white/50 transition-transform duration-200 lg:block ${
              desktopOpen ? "rotate-180 text-white/80" : ""
            }`}
          />
        </button>

        {/* Desktop: Ayarlar altında açılır/kapanır liste */}
        <div
          id="settings-submenu"
          className={`hidden transition-[grid-template-rows,opacity] duration-200 ease-out lg:grid ${
            desktopOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="relative ml-5 mt-1 flex flex-col gap-1 border-l border-white/10 pl-1">
              {SETTINGS_CHILDREN.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} nested />
              ))}
            </div>
          </div>
        </div>

        {/* Mobil: Alt barın üzerinde açılır/kapanır pencere */}
        {mobileOpen && (
          <div className="absolute bottom-full right-0 mb-3 w-48 rounded-2xl border border-white/10 bg-[#0a0a0a]/95 p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xl lg:hidden">
            <div className="flex flex-col gap-0.5">
              {SETTINGS_CHILDREN.map((item) => {
                const active = isActive(pathname, item.href, item.exact);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-white/[0.1] text-white"
                        : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={active ? 2 : 1.7} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <form
                action={logoutClinicAction}
                onSubmit={clearTabs}
                className="mt-1 border-t border-white/10 pt-1"
              >
                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-400 transition-colors hover:bg-rose-500/15"
                >
                  <LogOut className="size-4 shrink-0" strokeWidth={1.7} />
                  <span>Oturumu Kapat</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export function ClinicNav() {
  return (
    <Suspense
      fallback={
        <nav className="flex gap-1 lg:flex-col lg:gap-1.5">
          <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
          <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
          <div className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
        </nav>
      }
    >
      <ClinicNavContent />
    </Suspense>
  );
}
