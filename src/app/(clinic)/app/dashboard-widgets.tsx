"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Coins,
  Crown,
  Infinity as InfinityIcon,
} from "lucide-react";

import {
  intervalLabel,
  isProfessionalTier,
  statusLabel,
  tierLabel,
  tierPdfAllowanceLabel,
  usageOf,
  type Subscription,
  type UpgradeOffer,
  type UsageLevel,
} from "@/modules/subscription/domain/subscription";

import { requestUpgradeAction } from "./actions";

function formatMinor(minor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("tr-TR", {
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
      title="Kuruluma devam et"
      aria-label={`Kurulum yüzde ${percent} tamamlandı. Kuruluma devam et`}
      className="tp-btn group inline-flex h-11 items-center gap-2.5 rounded-2xl bg-white/90 px-3.5 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] backdrop-blur hover:shadow-[0_14px_32px_-14px_rgba(11,31,77,0.18)]"
    >
      <span className="relative flex size-8 shrink-0 items-center justify-center">
        <svg viewBox="0 0 28 28" className="size-8 -rotate-90" aria-hidden="true">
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
      <span className="flex flex-col items-start leading-tight">
        <span className="text-sm font-bold tabular-nums text-[#0b1f4d]">Kurulum %{percent}</span>
        <span className="text-[11px] font-medium text-slate-400">
          {doneCount}/{totalSteps} · Devam et
        </span>
      </span>
      <ArrowRight
        className="size-4 text-slate-400 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-[#0b1f4d]"
        strokeWidth={2.2}
      />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Planlarım                                                           */
/* ------------------------------------------------------------------ */

const LEVEL_BAR: Record<UsageLevel, string> = {
  ok: "from-[#0b1f4d] to-[#3b82f6]",
  warn: "from-amber-300 to-orange-400",
  full: "from-rose-400 to-red-400",
};

const STATUS_DOT: Record<string, string> = {
  active: "bg-emerald-400",
  trialing: "bg-sky-400",
  past_due: "bg-amber-400",
  paused: "bg-slate-400",
  canceled: "bg-rose-400",
};

/** Communication: soft beyaz. */
const SOFT_SURFACE =
  "relative flex flex-1 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.2)] ring-1 ring-slate-900/[0.04]";

/** Professional: gold + shine. */
const PRO_SURFACE =
  "tp-gold-card relative flex flex-1 flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 sm:p-6 text-[#6b4e12]";

function UpgradeBlock({ offer }: { offer: UpgradeOffer }) {
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  const { target, discountedMinor, discountPercent } = offer;
  const period = target.interval === "year" ? "yıl" : "ay";

  const submit = () => {
    setMessage("");
    startTransition(async () => {
      const res = await requestUpgradeAction();
      if (res.unauthenticated) {
        window.location.replace("/login");
        return;
      }
      if (!res.success) {
        setState("error");
        setMessage(res.error ?? "Talep gönderilemedi.");
        return;
      }
      setState("sent");
    });
  };

  return (
    <div
      data-testid="upgrade-card"
      className="relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(135deg,#ecfeff_0%,#ccfbf1_50%,#e0f2fe_100%)] p-4 shadow-[0_14px_34px_-18px_rgba(13,148,136,0.5)]"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/80 blur-2xl" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
            <Crown className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold leading-tight tracking-tight text-teal-950">
              {tierLabel(target.tier)}
            </p>
            <p data-testid="upgrade-allowance" className="mt-0.5 text-xs font-bold text-teal-800/80">
              {tierPdfAllowanceLabel(target.tier)}
            </p>
          </div>
        </div>
        <span
          data-testid="upgrade-offer-badge"
          className="shrink-0 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm"
        >
          %{discountPercent}
        </span>
      </div>

      {state === "sent" ? (
        <div
          data-testid="upgrade-sent"
          role="status"
          className="relative mt-3 flex items-center gap-2 rounded-xl bg-white/85 px-3 py-2 text-sm font-semibold text-emerald-700"
        >
          <Check className="size-4 shrink-0" strokeWidth={2.6} />
          Talebiniz alındı.
        </div>
      ) : (
        <div className="relative mt-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span
              data-testid="upgrade-price"
              className="text-3xl font-extrabold tracking-tight tabular-nums text-teal-950"
            >
              {formatMinor(discountedMinor, target.currency)}
            </span>
            <span className="text-sm tabular-nums text-teal-900/45 line-through">
              {formatMinor(target.priceMinor, target.currency)}
            </span>
            <span className="text-xs text-teal-900/55">/ {period}</span>
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            data-testid="upgrade-cta"
            className="tp-btn tp-btn-primary inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 px-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/30 disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "…" : "Yükselt"}
            {!pending && <ArrowRight className="size-4" strokeWidth={2.4} />}
          </button>
        </div>
      )}
      {state === "error" && (
        <p role="alert" className="relative mt-1.5 text-xs font-medium text-rose-600">
          {message}
        </p>
      )}
    </div>
  );
}

export function PlansCard({
  subscription,
  upgradeOffer,
}: {
  subscription: Subscription | null;
  upgradeOffer: UpgradeOffer | null;
}) {
  if (!subscription) {
    return (
      <section data-testid="plans-card" aria-label="Planlarım" className="flex h-full flex-1 flex-col">
        <div className={`${SOFT_SURFACE} justify-center`}>
          <h3 className="text-sm font-semibold text-[#0b1f4d]">Planlarım</h3>
          <p className="mt-1.5 text-sm text-slate-400">Paket bilgisi şu anda alınamadı.</p>
        </div>
      </section>
    );
  }

  const usage = usageOf(subscription);
  const pro = isProfessionalTier(subscription.tier);
  const fill = usage.unlimited ? 100 : Math.max(usage.ratio * 100, usage.used > 0 ? 4 : 0);
  const strong = pro ? "text-[#6b4e12]" : "text-[#0b1f4d]";
  const muted = pro ? "text-[#8a6a28]/80" : "text-slate-400";

  return (
    <section data-testid="plans-card" aria-label="Kredi Paneli" className="flex h-full flex-1 flex-col gap-3">
      <div className={pro ? PRO_SURFACE : SOFT_SURFACE} data-theme={pro ? "pro" : "soft"}>
        {pro && <div className="tp-gold-sheen" aria-hidden />}

        {/* Üst Başlık */}
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-md ${
                pro
                  ? "bg-gradient-to-br from-white via-[#fff7dc] to-[#ffe6a3] text-[#c49720] shadow-[0_8px_20px_-8px_rgba(201,162,39,0.55)] ring-1 ring-white/90"
                  : "bg-[#0b1f4d] text-white shadow-[#0b1f4d]/25"
              }`}
            >
              <Crown className="size-5" strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <p
                data-testid="plan-name"
                className={`truncate text-lg font-black leading-tight tracking-tight ${strong}`}
              >
                {tierLabel(subscription.tier)}
              </p>
              <p className={`mt-0.5 text-xs font-semibold ${muted}`}>
                Kredi Paneli
              </p>
            </div>
          </div>

          <span
            data-testid="plan-status"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              pro
                ? "bg-white/75 text-[#7a5a14] ring-1 ring-white/85 backdrop-blur-sm"
                : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                pro ? "bg-[#c9a227]" : STATUS_DOT[subscription.status] ?? STATUS_DOT.active
              }`}
            />
            {statusLabel(subscription.status)}
          </span>
        </div>

        {/* Orta Alan: Tek Kredi Paneli */}
        <div className="relative my-auto py-6">
          <div
            className={`rounded-2xl p-5 ${
              pro
                ? "bg-white/75 shadow-[0_8px_24px_-16px_rgba(160,120,32,0.35)] ring-1 ring-white/85 backdrop-blur-md"
                : "bg-slate-50/80 ring-1 ring-slate-900/[0.04]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] ${
                  pro ? "text-[#8a6a28]" : "text-slate-400"
                }`}
              >
                <Coins className={`size-3.5 ${pro ? "text-[#c49720]" : "text-[#0b1f4d]"}`} strokeWidth={2.2} />
                Kalan Kredi
              </span>
              <span
                data-testid="plan-usage"
                className={`text-xs font-bold tabular-nums ${muted}`}
                title="Kullanılan / toplam kredi"
              >
                {usage.unlimited ? usage.used : `${usage.used}/${usage.quota}`}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span
                data-testid="plan-remaining"
                className={`text-[3.75rem] font-black leading-none tracking-tighter tabular-nums ${strong}`}
                title="Kalan kredi"
              >
                {usage.unlimited ? (
                  <>
                    <InfinityIcon className="inline size-14" strokeWidth={2.4} />
                    <span className="sr-only">Sınırsız</span>
                  </>
                ) : (
                  usage.remaining
                )}
              </span>
              {!usage.unlimited && (
                <span className={`text-xs font-semibold ${muted}`}>kredi kaldı</span>
              )}
            </div>

            <div
              role="progressbar"
              aria-label="Aylık kredi kullanımı"
              aria-valuemin={0}
              aria-valuemax={usage.unlimited ? undefined : usage.quota}
              aria-valuenow={usage.used}
              className={`mt-4 h-2 overflow-hidden rounded-full ${
                pro ? "bg-[#b58a2d]/15" : "bg-slate-200/80"
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  pro
                    ? usage.level === "full"
                      ? "bg-rose-500"
                      : "bg-gradient-to-r from-[#d4a024] to-[#f0c56a]"
                    : `bg-gradient-to-r ${usage.unlimited ? "from-emerald-300 to-teal-400" : LEVEL_BAR[usage.level]}`
                }`}
                style={{ width: `${fill}%` }}
              />
            </div>

            <div className={`mt-2.5 flex items-center justify-between text-xs font-semibold ${muted}`}>
              <span>
                {usage.level === "full" ? (
                  <span role="alert" className="font-bold text-rose-700">
                    Krediniz doldu
                  </span>
                ) : (
                  `${usage.used} kredi kullanıldı`
                )}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="size-3.5" strokeWidth={2} />
                <span data-testid="plan-days">{Math.max(0, subscription.usageDaysRemaining)} gün</span>
              </span>
            </div>
          </div>
        </div>

        {/* Alt Bilgi: 1 tedavi planı = 1 kredi */}
        <div
          className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
            pro
              ? "bg-white/55 text-[#6b4e12] ring-1 ring-white/80"
              : "bg-slate-50 text-slate-600 ring-1 ring-slate-900/[0.04]"
          }`}
        >
          <Coins className={`size-4 shrink-0 ${pro ? "text-[#c49720]" : "text-[#0b1f4d]"}`} strokeWidth={2.1} />
          <span>1 tedavi planı = 1 kredi</span>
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

      {!pro && upgradeOffer && (
        <div className="shrink-0">
          <UpgradeBlock offer={upgradeOffer} />
        </div>
      )}
    </section>
  );
}
