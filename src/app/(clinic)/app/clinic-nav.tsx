"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  Building2,
  Coins,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Settings,
} from "lucide-react";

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

const CLINIC_ITEM: NavLeaf = {
  href: "/app/clinic",
  label: "Klinik",
  short: "Klinik",
  icon: Building2,
  exact: true,
};

const TEMPLATE_ITEM: NavLeaf = {
  href: "/app/template",
  label: "Şablon",
  short: "Şablon",
  icon: FileCheck2,
};

const PRICING_ITEM: NavLeaf = {
  href: "/app/pricing",
  label: "Fiyatlar",
  short: "Fiyatlar",
  icon: Coins,
};

const BOTTOM_ITEMS: NavLeaf[] = [
  {
    href: "/app/settings",
    label: "Ayarlar",
    short: "Ayarlar",
    icon: Settings,
  },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  item,
  pathname,
  nested = false,
  className = "",
}: {
  item: NavLeaf;
  pathname: string;
  nested?: boolean;
  className?: string;
}) {
  const active = isActive(pathname, item.href, item.exact);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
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

  return (
    <nav aria-label="Ana menü" className="flex gap-0.5 lg:flex-1 lg:flex-col lg:gap-1.5">
      {/* Mobil: 5 eşit item; Desktop: Klinik grubu + nested Şablon */}
      {TOP_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          pathname={pathname}
          className="flex-1 lg:flex-none"
        />
      ))}

      {/* Desktop: Klinik grubu + altında Şablon ve Fiyatlar; mobil: peer itemlar */}
      <div className="contents lg:flex lg:flex-col lg:gap-1">
        <NavLink
          item={CLINIC_ITEM}
          pathname={pathname}
          className="flex-1 lg:flex-none"
        />
        <div className="contents lg:relative lg:flex lg:flex-col lg:gap-1 lg:border-l lg:border-white/10 lg:ml-5 lg:pl-1">
          <NavLink
            item={TEMPLATE_ITEM}
            pathname={pathname}
            nested
            className="flex-1 lg:flex-none"
          />
          <NavLink
            item={PRICING_ITEM}
            pathname={pathname}
            nested
            className="flex-1 lg:flex-none"
          />
        </div>
      </div>

      {BOTTOM_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          pathname={pathname}
          className="flex-1 lg:flex-none"
        />
      ))}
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
