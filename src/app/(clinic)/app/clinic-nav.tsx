"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  Building2,
  ChevronDown,
  Coins,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Package,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";

import { PANEL_DICT, type PanelDictionary } from "@/ui/i18n/dictionaries/panel";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { readLastPlanPath, writeLastPlanPath } from "./tabs-store";

type NavLeaf = {
  href: string;
  labelKey: keyof PanelDictionary["nav"];
  shortKey: keyof PanelDictionary["nav"];
  icon: typeof LayoutDashboard;
  exact?: boolean;
  ownerOnly?: boolean;
};

const TOP_ITEMS: NavLeaf[] = [
  {
    href: "/app",
    labelKey: "overview",
    shortKey: "overviewShort",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/app/plans",
    labelKey: "plans",
    shortKey: "plansShort",
    icon: FileText,
  },
];

const SETTINGS_CHILDREN: NavLeaf[] = [
  {
    href: "/app/clinic",
    labelKey: "clinic",
    shortKey: "clinic",
    icon: Building2,
    exact: true,
    ownerOnly: true,
  },
  {
    href: "/app/doctors",
    labelKey: "doctors",
    shortKey: "doctors",
    icon: UserCheck,
    ownerOnly: true,
  },
  {
    href: "/app/staff",
    labelKey: "staff",
    shortKey: "staff",
    icon: Users,
    ownerOnly: true,
  },
  {
    href: "/app/pricing",
    labelKey: "pricing",
    shortKey: "pricing",
    icon: Coins,
    ownerOnly: true,
  },
  {
    href: "/app/packages",
    labelKey: "packages",
    shortKey: "packages",
    icon: Package,
    ownerOnly: true,
  },
  {
    href: "/app/complaints",
    labelKey: "complaints",
    shortKey: "complaints",
    icon: LifeBuoy,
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
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;
  const active = isActive(pathname, item.href, item.exact);
  const Icon = item.icon;

  return (
    <Link
      href={hrefOverride ?? item.href}
      onClick={onClick}
      aria-label={nav[item.labelKey]}
      title={nav[item.labelKey]}
      aria-current={active ? "page" : undefined}
      className={`tp-nav-item group relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-3 sm:px-2 lg:flex-row lg:justify-start lg:gap-3.5 lg:py-3 ${
        nested ? "lg:ms-3 lg:px-3 lg:py-2.5" : "lg:px-4"
      } ${
        active
          ? "bg-white/[0.08] text-white"
          : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
      } ${className}`}
    >
      {active && (
        <span className="tp-nav-indicator absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#8eb4ff] sm:inset-x-6 lg:inset-x-auto lg:bottom-2 lg:start-0 lg:top-2 lg:h-auto lg:w-1" />
      )}
      <Icon
        className={`shrink-0 ${nested ? "size-4 lg:size-[1.125rem]" : "size-5"}`}
        strokeWidth={active ? 2 : 1.7}
      />
      <span
        className={`hidden font-semibold lg:inline ${
          nested ? "text-[13px] text-white/80" : "text-[15px]"
        }`}
      >
        {nav[item.labelKey]}
      </span>
    </Link>
  );
}

function ClinicNavContent({ isStaff = false }: { isStaff?: boolean }) {
  const pathname = usePathname();
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;
  const visibleSettingsChildren = isStaff
    ? SETTINGS_CHILDREN.filter((item) => !item.ownerOnly)
    : SETTINGS_CHILDREN;
  const isChildActive = visibleSettingsChildren.some((item) =>
    isActive(pathname, item.href, item.exact),
  );
  const isSettingsRoute = isActive(pathname, "/app/settings");

  const [desktopOpen, setDesktopOpen] = useState(false);
  const [lastPlanPath, setLastPlanPath] = useState<string | null>(null);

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

  const settingsHighlighted = isSettingsRoute || (isChildActive && !desktopOpen);
  const mobileSettingsHighlighted = isSettingsRoute || isChildActive;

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

      {/* Ayarlar: Mobilde /app/settings sayfasına gider; masaüstünde açılır/kapanır grup */}
      <div className="relative flex-1 lg:flex lg:flex-none lg:flex-col">
        <Link
          href="/app/settings"
          aria-label={nav.settings}
          title={nav.settings}
          aria-current={mobileSettingsHighlighted ? "page" : undefined}
          className={`tp-nav-item group relative flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-3 sm:px-2 lg:hidden ${
            mobileSettingsHighlighted
              ? "bg-white/[0.08] text-white"
              : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
          }`}
        >
          {mobileSettingsHighlighted && (
            <span className="tp-nav-indicator absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#8eb4ff] sm:inset-x-6" />
          )}
          <Settings
            className="size-5 shrink-0"
            strokeWidth={mobileSettingsHighlighted ? 2 : 1.7}
          />
        </Link>

        <button
          type="button"
          onClick={() => setDesktopOpen((prev) => !prev)}
          aria-label={nav.settings}
          title={nav.settings}
          aria-expanded={desktopOpen}
          aria-controls="settings-submenu"
          className={`tp-nav-item group relative hidden w-full cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 lg:flex ${
            settingsHighlighted
              ? "bg-white/[0.08] text-white"
              : desktopOpen || isChildActive
                ? "text-white/90 hover:bg-white/[0.05] hover:text-white"
                : "text-white/45 hover:bg-white/[0.05] hover:text-white/90"
          }`}
        >
          {settingsHighlighted && (
            <span className="tp-nav-indicator absolute bottom-2 start-0 top-2 w-1 rounded-full bg-[#8eb4ff]" />
          )}
          <Settings
            className="size-5 shrink-0"
            strokeWidth={settingsHighlighted || isChildActive ? 2 : 1.7}
          />
          <span className="font-semibold text-[15px]">{nav.settings}</span>
          <ChevronDown
            aria-hidden
            className={`ms-auto size-4 shrink-0 text-white/50 transition-transform duration-200 ${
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
            <div className="relative ms-5 mt-1 flex flex-col gap-1 border-s border-white/10 ps-1">
              {visibleSettingsChildren.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} nested />
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function ClinicNav({ isStaff = false }: { isStaff?: boolean }) {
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
      <ClinicNavContent isStaff={isStaff} />
    </Suspense>
  );
}
