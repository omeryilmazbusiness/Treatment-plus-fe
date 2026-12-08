"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Coins,
  Crown,
  FileText,
  Gift,
  Globe,
  Infinity as InfinityIcon,
  Lock,
  Sparkles,
} from "lucide-react";

import {
  PLAN_ID_FREE_TRIAL,
  intervalLabel,
  isFreeStarterPlan,
  isProfessionalTier,
  isSubscriptionActive,
  isSubscriptionExpired,
  statusLabel,
  subscriptionDisplayName,
  usageOf,
  type Subscription,
  type UpgradeOffer,
} from "@/modules/subscription/domain/subscription";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import type { Locale } from "@/shared/locale";

const EXPIRED_LABEL: Record<Locale, string> = {
  tr: "Süresi Doldu",
  en: "Expired",
  ru: "Истёк",
  ar: "منتهي",
};

const DAYS_UNIT: Record<Locale, string> = {
  tr: "gün",
  en: "days",
  ru: "дн.",
  ar: "يوم",
};

function formatMinor(minor: number, currency: string, intlLocale = "tr-TR"): string {
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    }).format(minor / 100);
  } catch {
    return `${(minor / 100).toFixed(2)} ${currency}`;
  }
}

/* ------------------------------------------------------------------ */
/* Kurulum ilerlemesi                                                  */
/* ------------------------------------------------------------------ */

export function SetupProgressChip({
  percent,
  doneCount,
  totalSteps,
}: {
  percent: number;
  doneCount: number;
  totalSteps: number;
}) {
  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  // Tamamlanmış kurulumu göstermiyoruz; yalnızca eksik adımlar kaldığında görünür.
  if (percent >= 100) return null;

  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circumference * (1 - clamped / 100);

  return (
    <Link
      href="/setup"
      data-testid="setup-progress"
      data-percent={percent}
      title={dict.dashboard.setupChipLabel}
      aria-label={`${dict.dashboard.setupChipLabel} ${percent}%`}
      className="tp-btn group inline-flex h-10 w-full items-center gap-2.5 rounded-xl bg-white/90 px-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.06] backdrop-blur hover:shadow-[0_14px_32px_-14px_rgba(11,31,77,0.18)] sm:h-11 sm:w-auto sm:rounded-2xl sm:px-3.5"
    >
      <span className="relative flex size-7 shrink-0 items-center justify-center sm:size-8">
        <svg viewBox="0 0 28 28" className="size-7 -rotate-90 sm:size-8" aria-hidden="true">
          <circle cx="14" cy="14" r={radius} fill="none" strokeWidth="3" className="stroke-slate-100" />
          <circle
            cx="14"
            cy="14"
            r={radius}
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="stroke-[#0b1f4d] transition-[stroke-dashoffset] duration-700"
          />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start leading-tight sm:flex-initial">
        <span className="text-xs font-bold tabular-nums text-[#0b1f4d] sm:text-sm">
          {percent}%
        </span>
        <span className="truncate text-[11px] font-medium text-slate-500 sm:text-slate-400">
          {doneCount}/{totalSteps} · {dict.dashboard.setupChipLabel}
        </span>
      </span>
      <ArrowRight
        className="size-4 shrink-0 text-slate-400 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-[#0b1f4d]"
        strokeWidth={2.2}
      />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Kredi & Paket Paneli (Modern Yeni Tasarım)                          */
/* ------------------------------------------------------------------ */

export function PlansCard({
  subscription,
}: {
  subscription: Subscription | null;
  upgradeOffer: UpgradeOffer | null;
}) {
  const { locale } = useUiLocale();
  const d = PANEL_VIEWS_DICT[locale].dashboardExtra;
  const pkg = PANEL_VIEWS_DICT[locale].packages;

  if (!subscription) {
    return (
      <section data-testid="plans-card" aria-label={d.remainingCredits} className="flex h-full flex-1 flex-col">
        <div className="relative flex flex-1 flex-col justify-center rounded-[1.75rem] border border-slate-200/80 bg-white p-6 text-center shadow-xs">
          <h3 className="text-sm font-bold text-[#0b1f4d]">{d.noPackage}</h3>
          <p className="mt-1.5 text-xs text-slate-400">{d.noActivePackage}</p>
          <Link
            href="/app/packages"
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-xs font-bold text-white"
          >
            {d.selectAndUpgrade}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    );
  }

  const usage = usageOf(subscription);
  const pro = subscription.hasPatientPortal ?? isProfessionalTier(subscription.tier);
  const isFree = isFreeStarterPlan(subscription.planId);
  const isTrial = subscription.planId === PLAN_ID_FREE_TRIAL;
  const expired = isSubscriptionExpired(subscription);
  const active = isSubscriptionActive(subscription);
  const statusText = !active
    ? subscription.status !== "active" && subscription.status !== "trialing"
      ? statusLabel(subscription.status, locale)
      : EXPIRED_LABEL[locale]
    : isFree
      ? d.noPackageBadge
      : statusLabel(subscription.status, locale);
  const displayUsed = usage.unlimited
    ? usage.used
    : usage.quota === 0
      ? 0
      : Math.min(usage.used, usage.quota);
  const fill = usage.unlimited
    ? 100
    : usage.quota === 0
      ? 0
      : Math.max((displayUsed / usage.quota) * 100, displayUsed > 0 ? 6 : 0);

  // Koyu tema: yalnızca Professional Paket; Açık tema: Communication Paket ve Yeni Üye Deneme / Paket Yok
  const darkTheme = pro;

  return (
    <section data-testid="plans-card" aria-label="Kredi Paneli" className="flex h-full flex-1 flex-col">
      <div
        data-theme={pro ? "pro-dark" : isFree ? "starter-light" : "comm-light"}
        className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 sm:p-6 ${
          pro
            ? "bg-gradient-to-b from-[#090f20] via-[#0e1936] to-[#132550] text-white shadow-[0_24px_48px_-24px_rgba(9,15,32,0.75)] ring-1 ring-white/10"
            : "border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/90 text-[#0b1f4d] shadow-[0_12px_32px_-20px_rgba(15,23,42,0.18)]"
        }`}
      >
        {/* Yumuşak arka plan ışık vurgusu */}
        {darkTheme && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-sky-400/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-14 -left-10 size-40 rounded-full bg-blue-500/15 blur-3xl"
            />
          </>
        )}

        {/* Üst Başlık */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${
                pro
                  ? "bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/25"
                  : "bg-[#0b1f4d] text-white shadow-md shadow-[#0b1f4d]/20"
              }`}
            >
              {pro ? (
                <Crown className="size-5" strokeWidth={2.1} />
              ) : isTrial ? (
                <Gift className="size-5" strokeWidth={2.1} />
              ) : (
                <FileText className="size-5" strokeWidth={2} />
              )}
            </span>
            <div className="min-w-0">
              <p
                data-testid="plan-name"
                className={`truncate text-base font-extrabold leading-tight tracking-tight ${
                  darkTheme ? "text-white" : "text-[#0b1f4d]"
                }`}
              >
                {isFree ? d.noPackage : subscriptionDisplayName(subscription)}
              </p>
              <p
                className={`mt-0.5 hidden text-xs font-medium sm:block ${
                  darkTheme ? "text-slate-300/80" : "text-slate-500"
                }`}
              >
                {isFree ? d.noActivePackage : d.remainingCredits}
              </p>
            </div>
          </div>

          <span
            data-testid="plan-status"
            className={`hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-flex ${
              !active
                ? expired && subscription.status === "active"
                  ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
                  : "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                : pro
                  ? "bg-sky-400/15 text-sky-200 ring-1 ring-sky-300/25"
                  : isTrial
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                    : isFree
                      ? "bg-slate-100 text-slate-600 ring-1 ring-slate-200/80"
                      : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                !active
                  ? expired && subscription.status === "active"
                    ? "bg-rose-500"
                    : "bg-amber-500"
                  : pro
                    ? "bg-sky-400"
                    : isTrial
                      ? "bg-emerald-500"
                      : isFree
                        ? "bg-slate-400"
                        : "bg-emerald-500"
              }`}
            />
            {statusText}
          </span>
        </div>

        {/* Orta Alan: Kredi Göstergesi */}
        <div className="relative my-5">
          <div
            className={`rounded-2xl p-4 sm:p-5 ${
              darkTheme
                ? "bg-white/[0.06] ring-1 ring-white/10 backdrop-blur-md"
                : "bg-white shadow-xs ring-1 ring-slate-200/80"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                  darkTheme ? "text-slate-300" : "text-slate-400"
                }`}
              >
                <Coins
                  className={`size-3.5 ${pro ? "text-sky-400" : "text-[#0b1f4d]"}`}
                  strokeWidth={2.2}
                />
                {d.remainingCredits}
              </span>
              <span
                data-testid="plan-usage"
                className={`rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums ${
                  darkTheme
                    ? "bg-white/[0.08] text-slate-200"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {usage.unlimited ? usage.used : `${displayUsed}/${usage.quota}`}
              </span>
            </div>

            <div className="mt-3.5 flex items-baseline gap-2.5">
              <span
                data-testid="plan-remaining"
                className={`text-4xl font-black leading-none tracking-tighter tabular-nums sm:text-[3.5rem] ${
                  darkTheme ? "text-white" : "text-[#0b1f4d]"
                }`}
              >
                {usage.unlimited ? (
                  <>
                    <InfinityIcon className="inline size-12" strokeWidth={2.4} />
                    <span className="sr-only">{d.unlimited}</span>
                  </>
                ) : (
                  usage.remaining
                )}
              </span>
              {!usage.unlimited && (
                <span
                  className={`text-xs font-semibold ${
                    darkTheme ? "text-slate-300/80" : "text-slate-500"
                  }`}
                >
                  {d.creditsLeft}
                </span>
              )}
            </div>

            {/* 3 haklık denemede 3 segmentli bar, diğerlerinde akıcı bar */}
            {isTrial && usage.quota === 3 ? (
              <div
                role="progressbar"
                aria-label="Ücretsiz deneme kullanımı"
                aria-valuemin={0}
                aria-valuemax={3}
                aria-valuenow={displayUsed}
                className="mt-4 grid grid-cols-3 gap-2"
              >
                {[0, 1, 2].map((idx) => {
                  const filled = idx < displayUsed;
                  return (
                    <span
                      key={idx}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        filled
                          ? usage.level === "full"
                            ? "bg-rose-500"
                            : "bg-gradient-to-r from-[#0b1f4d] to-blue-500"
                          : "bg-slate-200/80"
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <div
                role="progressbar"
                aria-label="Aylık kredi kullanımı"
                aria-valuemin={0}
                aria-valuemax={usage.unlimited ? undefined : usage.quota}
                aria-valuenow={displayUsed}
                className={`mt-4 h-2 overflow-hidden rounded-full ${
                  darkTheme ? "bg-white/10" : "bg-slate-200/80"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    usage.level === "full"
                      ? "bg-rose-500"
                      : pro
                        ? "bg-gradient-to-r from-sky-400 to-blue-400"
                        : "bg-gradient-to-r from-[#0b1f4d] to-blue-500"
                  }`}
                  style={{ width: `${fill}%` }}
                />
              </div>
            )}

            <div
              className={`mt-3 flex items-center justify-between text-xs font-semibold ${
                darkTheme ? "text-slate-300/80" : "text-slate-500"
              }`}
            >
              <span>
                {usage.quota === 0 ? (
                  <span role="alert" className={`font-bold ${darkTheme ? "text-rose-400" : "text-rose-600"}`}>
                    {d.noCredits}
                  </span>
                ) : usage.level === "full" ? (
                  <span role="alert" className={`font-bold ${darkTheme ? "text-rose-400" : "text-rose-600"}`}>
                    {d.noCredits}
                  </span>
                ) : (
                  `${displayUsed} ${d.creditsUsed}`
                )}
              </span>
              {!isFree && (
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="size-3.5" strokeWidth={2} />
                  <span data-testid="plan-days">{Math.max(0, subscription.daysRemaining)} {DAYS_UNIT[locale]}</span>
                </span>
              )}
            </div>
          </div>

          {/* Özellik Durumu Satırı */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold ${
                !active
                  ? darkTheme
                    ? "bg-white/[0.04] text-slate-400 ring-1 ring-white/10"
                    : "bg-slate-100/80 text-slate-400 ring-1 ring-slate-200/60"
                  : darkTheme
                    ? "bg-white/[0.05] text-slate-200 ring-1 ring-white/10"
                    : "bg-white text-slate-700 ring-1 ring-slate-200/80"
              }`}
            >
              {active ? (
                <Check
                  className={`size-3.5 shrink-0 ${darkTheme ? "text-emerald-400" : "text-emerald-600"}`}
                  strokeWidth={2.6}
                />
              ) : (
                <Lock className="size-3.5 shrink-0" strokeWidth={2.2} />
              )}
              <span>{d.pdfPlan}</span>
            </div>
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold ${
                pro && active
                  ? "bg-sky-400/15 text-sky-200 ring-1 ring-sky-300/25"
                  : darkTheme
                    ? "bg-white/[0.04] text-slate-400 ring-1 ring-white/10"
                    : "bg-slate-100/80 text-slate-400 ring-1 ring-slate-200/60"
              }`}
            >
              {pro && active ? (
                <>
                  <Check
                    className="size-3.5 shrink-0 text-emerald-400 sm:hidden"
                    strokeWidth={2.6}
                  />
                  <Globe
                    className="hidden size-3.5 shrink-0 text-sky-300 sm:block"
                    strokeWidth={2.2}
                  />
                </>
              ) : (
                <Lock className="size-3.5 shrink-0" strokeWidth={2.2} />
              )}
              <span>{pro && active ? d.presentationActive : d.presentationLocked}</span>
            </div>
          </div>
        </div>

        {/* Alt Aksiyon */}
        <div className="relative space-y-2.5">
          <Link
            href="/app/packages"
            data-testid="upgrade-cta"
            className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold transition ${
              pro
                ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/15"
                : darkTheme
                  ? "bg-white text-[#0b1f4d] shadow-lg shadow-black/20 hover:bg-slate-100"
                  : "bg-[#0b1f4d] text-white shadow-md shadow-[#0b1f4d]/20 hover:bg-[#132f6e]"
            }`}
          >
            {pro ? (
              <>
                <Sparkles className="size-3.5 text-sky-300" />
                <span>{d.managePackage}</span>
              </>
            ) : isFree ? (
              <>
                <Crown className="size-3.5 text-sky-300" />
                <span>{d.selectAndUpgrade}</span>
              </>
            ) : (
              <>
                <Crown className="size-3.5 text-sky-300" />
                <span>{pkg.upgradePro}</span>
              </>
            )}
            <ArrowRight className="size-3.5" strokeWidth={2.4} />
          </Link>

          <p
            className={`text-center text-[11px] font-medium ${
              darkTheme ? "text-slate-400" : "text-slate-400"
            }`}
          >
            {d.creditHint}
          </p>
        </div>

        {/* E2E meta — görünmez */}
        <span data-testid="plan-end" className="sr-only" aria-hidden>
          {subscription.periodEnd}
        </span>
        <span className="sr-only" aria-hidden>
          {intervalLabel(subscription.interval)} ·{" "}
          {formatMinor(subscription.priceMinor, subscription.currency)}
        </span>
      </div>
    </section>
  );
}
