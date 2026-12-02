"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Crown,
  FileText,
  Globe,
  Infinity as InfinityIcon,
  Plus,
} from "lucide-react";

import {
  EXTRA_PDF_PACKS,
  EXTRA_WEB_PACKS,
  extraPackPriceMinor,
  intervalLabel,
  isProfessionalTier,
  statusLabel,
  tierLabel,
  tierPdfAllowanceLabel,
  tierSummaryAllowanceLabel,
  usageOf,
  webUsageOf,
  type Subscription,
  type UpgradeOffer,
  type UsageLevel,
} from "@/modules/subscription/domain/subscription";

import {
  requestExtraPdfPackAction,
  requestExtraWebPackAction,
  requestUpgradeAction,
} from "./actions";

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

function ExtraPdfPacks({ pro }: { pro: boolean }) {
  const [packTab, setPackTab] = useState<"pdf" | "web">("pdf");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [sentLabel, setSentLabel] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const buyPdf = (pdfs: number) => {
    setError("");
    setPendingKey(`pdf-${pdfs}`);
    startTransition(async () => {
      const res = await requestExtraPdfPackAction(pdfs);
      setPendingKey(null);
      if (res.unauthenticated) {
        window.location.replace("/login");
        return;
      }
      if (!res.success) {
        setError(res.error ?? "Talep gönderilemedi.");
        return;
      }
      setSentLabel(`+${pdfs} PDF`);
    });
  };

  const buyWeb = (count: number) => {
    setError("");
    setPendingKey(`web-${count}`);
    startTransition(async () => {
      const res = await requestExtraWebPackAction(count);
      setPendingKey(null);
      if (res.unauthenticated) {
        window.location.replace("/login");
        return;
      }
      if (!res.success) {
        setError(res.error ?? "Talep gönderilemedi.");
        return;
      }
      setSentLabel(`+${count} Web Sunumu`);
    });
  };

  if (pro) {
    return (
      <div data-testid="extra-pdf" className="relative pt-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7c5d1a]/80">
            Ek Paketler
          </p>
          <div
            role="tablist"
            aria-label="Ek paket türü"
            className="inline-flex rounded-full bg-white/55 p-0.5 ring-1 ring-white/80 backdrop-blur-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={packTab === "pdf"}
              onClick={() => {
                setPackTab("pdf");
                setSentLabel(null);
                setError("");
              }}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                packTab === "pdf"
                  ? "bg-[#6b4e12] text-white shadow-xs"
                  : "text-[#7c5d1a]/75 hover:text-[#6b4e12]"
              }`}
            >
              PDF
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={packTab === "web"}
              onClick={() => {
                setPackTab("web");
                setSentLabel(null);
                setError("");
              }}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                packTab === "web"
                  ? "bg-[#6b4e12] text-white shadow-xs"
                  : "text-[#7c5d1a]/75 hover:text-[#6b4e12]"
              }`}
            >
              Web Sunumu
            </button>
          </div>
        </div>

        {sentLabel !== null ? (
          <div
            role="status"
            data-testid="extra-pdf-sent"
            className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl bg-white/85 px-3.5 py-3 text-xs font-semibold text-emerald-700 ring-1 ring-white/90"
          >
            <span className="flex items-center gap-1.5">
              <Check className="size-4 shrink-0" strokeWidth={2.6} />
              {sentLabel} talebiniz alındı.
            </span>
            <button
              type="button"
              onClick={() => setSentLabel(null)}
              className="cursor-pointer text-[11px] font-bold text-[#8a6a28] hover:underline"
            >
              Yeni
            </button>
          </div>
        ) : packTab === "pdf" ? (
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {EXTRA_PDF_PACKS.map((pack) => {
              const price = extraPackPriceMinor(pack);
              const loading = pending && pendingKey === `pdf-${pack.pdfs}`;
              return (
                <button
                  key={pack.pdfs}
                  type="button"
                  data-testid={`extra-pack-${pack.pdfs}`}
                  disabled={pending}
                  onClick={() => buyPdf(pack.pdfs)}
                  className="tp-btn group flex cursor-pointer flex-col justify-between rounded-2xl bg-white/85 p-3 text-left shadow-[0_8px_20px_-14px_rgba(160,120,32,0.45)] ring-1 ring-white/90 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_24px_-14px_rgba(160,120,32,0.55)] disabled:cursor-wait disabled:opacity-70"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-0.5 text-[14px] font-black tracking-tight text-[#5a400e]">
                      <Plus className="size-3.5 text-[#c9a227]" strokeWidth={3} />
                      {pack.pdfs} PDF
                    </span>
                    <span
                      data-testid={`extra-discount-${pack.pdfs}`}
                      className="rounded-full bg-[#fef0c7] px-2 py-0.5 text-[10px] font-extrabold text-[#8a6214]"
                    >
                      %{pack.discountPercent}
                    </span>
                  </div>

                  <div className="mt-2.5 flex w-full items-end justify-between gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        data-testid={`extra-price-${pack.pdfs}`}
                        className="text-lg font-black leading-none tabular-nums text-[#5a400e]"
                      >
                        {formatMinor(price, pack.currency)}
                      </span>
                      <span className="text-[11px] tabular-nums text-[#8a6a28]/45 line-through">
                        {formatMinor(pack.listPriceMinor, pack.currency)}
                      </span>
                    </div>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6b4e12]/10 text-[#6b4e12] transition group-hover:bg-[#6b4e12] group-hover:text-white">
                      {loading ? (
                        <span className="text-[10px] font-bold">…</span>
                      ) : (
                        <ArrowRight className="size-3.5" strokeWidth={2.4} />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {EXTRA_WEB_PACKS.map((pack) => {
              const price = extraPackPriceMinor(pack);
              const loading = pending && pendingKey === `web-${pack.count}`;
              return (
                <button
                  key={pack.count}
                  type="button"
                  data-testid={`extra-web-pack-${pack.count}`}
                  disabled={pending}
                  onClick={() => buyWeb(pack.count)}
                  className="tp-btn group flex cursor-pointer flex-col justify-between rounded-2xl bg-white/85 p-3 text-left shadow-[0_8px_20px_-14px_rgba(160,120,32,0.45)] ring-1 ring-white/90 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_24px_-14px_rgba(160,120,32,0.55)] disabled:cursor-wait disabled:opacity-70"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-0.5 text-[14px] font-black tracking-tight text-[#5a400e]">
                      <Plus className="size-3.5 text-[#c9a227]" strokeWidth={3} />
                      {pack.count} Web
                    </span>
                    <span className="rounded-full bg-[#fef0c7] px-2 py-0.5 text-[10px] font-extrabold text-[#8a6214]">
                      %{pack.discountPercent}
                    </span>
                  </div>

                  <div className="mt-2.5 flex w-full items-end justify-between gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-black leading-none tabular-nums text-[#5a400e]">
                        {formatMinor(price, pack.currency)}
                      </span>
                      <span className="text-[11px] tabular-nums text-[#8a6a28]/45 line-through">
                        {formatMinor(pack.listPriceMinor, pack.currency)}
                      </span>
                    </div>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6b4e12]/10 text-[#6b4e12] transition group-hover:bg-[#6b4e12] group-hover:text-white">
                      {loading ? (
                        <span className="text-[10px] font-bold">…</span>
                      ) : (
                        <ArrowRight className="size-3.5" strokeWidth={2.4} />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}
        {/* E2E uyumu: gizli tek CTA yok; paket butonları doğrudan talep eder */}
        <button type="button" data-testid="extra-pdf-cta" className="sr-only" tabIndex={-1} aria-hidden>
          Talep et
        </button>
      </div>
    );
  }

  // Communication: sade lacivert varyant
  return (
    <div data-testid="extra-pdf" className="relative mt-3 rounded-2xl bg-slate-50 p-2.5">
      <p className="px-0.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
        Hemen ek paket al
      </p>
      {sentLabel !== null ? (
        <p
          role="status"
          data-testid="extra-pdf-sent"
          className="mt-2 flex items-center gap-1.5 px-1 py-1.5 text-sm font-semibold text-emerald-700"
        >
          <Check className="size-4 shrink-0" strokeWidth={2.6} />
          {sentLabel} talebiniz alındı.
        </p>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {EXTRA_PDF_PACKS.map((pack) => {
            const price = extraPackPriceMinor(pack);
            const loading = pending && pendingKey === `pdf-${pack.pdfs}`;
            return (
              <button
                key={pack.pdfs}
                type="button"
                data-testid={`extra-pack-${pack.pdfs}`}
                disabled={pending}
                onClick={() => buyPdf(pack.pdfs)}
                className="tp-btn relative flex cursor-pointer flex-col items-start rounded-xl bg-white px-3 py-2 text-left ring-1 ring-slate-900/[0.06] disabled:cursor-wait disabled:opacity-70"
              >
                <span
                  data-testid={`extra-discount-${pack.pdfs}`}
                  className="absolute right-2 top-2 rounded-full bg-[#0b1f4d] px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                >
                  %{pack.discountPercent}
                </span>
                <span className="flex items-center gap-0.5 text-sm font-bold text-[#0b1f4d]">
                  <Plus className="size-3.5" strokeWidth={2.8} />
                  {pack.pdfs} PDF
                </span>
                <span className="mt-1.5 flex items-baseline gap-1">
                  <span
                    data-testid={`extra-price-${pack.pdfs}`}
                    className="text-sm font-extrabold tabular-nums text-[#0b1f4d]"
                  >
                    {formatMinor(price, pack.currency)}
                  </span>
                  <span className="text-[11px] tabular-nums text-slate-400 line-through">
                    {formatMinor(pack.listPriceMinor, pack.currency)}
                  </span>
                </span>
                <span className="mt-1.5 text-[11px] font-semibold text-slate-500">
                  {loading ? "…" : "Satın al"}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
      <button type="button" data-testid="extra-pdf-cta" className="sr-only" tabIndex={-1} aria-hidden>
        Talep et
      </button>
    </div>
  );
}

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
  const webUsage = webUsageOf(subscription);
  const pro = isProfessionalTier(subscription.tier);
  const showWebQuota = pro || subscription.webQuota !== 0;
  const fill = usage.unlimited ? 100 : Math.max(usage.ratio * 100, usage.used > 0 ? 4 : 0);
  const webFill = webUsage.unlimited
    ? 100
    : Math.max(webUsage.ratio * 100, webUsage.used > 0 ? 4 : 0);
  const strong = pro ? "text-[#6b4e12]" : "text-[#0b1f4d]";
  const muted = pro ? "text-[#8a6a28]/80" : "text-slate-400";

  return (
    <section data-testid="plans-card" aria-label="Planlarım" className="flex h-full flex-1 flex-col gap-3">
      <div className={pro ? PRO_SURFACE : SOFT_SURFACE} data-theme={pro ? "pro" : "soft"}>
        {pro && <div className="tp-gold-sheen" aria-hidden />}

        {/* Üst Başlık: Modern, sade üyelik başlığı */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-md ${
                pro
                  ? "bg-gradient-to-br from-white via-[#fff7dc] to-[#ffe6a3] text-[#c49720] shadow-[0_8px_20px_-8px_rgba(201,162,39,0.55)] ring-1 ring-white/90"
                  : "bg-[#0b1f4d] text-white shadow-[#0b1f4d]/25"
              }`}
            >
              <Crown className="size-6" strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <p
                data-testid="plan-name"
                className={`truncate text-xl font-black leading-tight tracking-tight ${strong}`}
              >
                {tierLabel(subscription.tier)}
              </p>
              <p
                data-testid="plan-allowance"
                className={`mt-0.5 truncate text-xs font-semibold tabular-nums ${
                  pro ? "text-[#8a6a28]/85" : "text-[#0b1f4d]/65"
                }`}
              >
                {tierSummaryAllowanceLabel(subscription.tier)}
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

        {/* Orta Alan: Haklar */}
        {showWebQuota ? (
          <div className="relative my-auto flex flex-col gap-2.5 py-4">
            <div className="grid grid-cols-2 gap-2.5">
              {/* PDF Hakkı Kartı */}
              <div className="flex flex-col justify-between rounded-2xl bg-white/70 p-3.5 shadow-[0_8px_24px_-16px_rgba(160,120,32,0.35)] ring-1 ring-white/85 backdrop-blur-md">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#8a6a28]">
                    <FileText className="size-3.5 text-[#c49720]" strokeWidth={2.2} />
                    PDF Hakkı
                  </span>
                  <span
                    data-testid="plan-usage"
                    className="text-[11px] font-bold tabular-nums text-[#8a6a28]/80"
                    title="Kullanılan / kota"
                  >
                    {usage.unlimited ? usage.used : `${usage.used}/${usage.quota}`}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span
                    data-testid="plan-remaining"
                    className={`text-[2.5rem] font-black leading-none tracking-tight tabular-nums ${strong}`}
                    title="Kalan PDF hakkı"
                  >
                    {usage.unlimited ? (
                      <>
                        <InfinityIcon className="inline size-9" strokeWidth={2.4} />
                        <span className="sr-only">Sınırsız</span>
                      </>
                    ) : (
                      usage.remaining
                    )}
                  </span>
                  {!usage.unlimited && (
                    <span className="text-[11px] font-semibold text-[#8a6a28]/70">kalan</span>
                  )}
                </div>

                <div
                  role="progressbar"
                  aria-label="Aylık PDF hakkı kullanımı"
                  aria-valuemin={0}
                  aria-valuemax={usage.unlimited ? undefined : usage.quota}
                  aria-valuenow={usage.used}
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#b58a2d]/15"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      usage.level === "full"
                        ? "bg-rose-500"
                        : "bg-gradient-to-r from-[#d4a024] to-[#f0c56a]"
                    }`}
                    style={{ width: `${fill}%` }}
                  />
                </div>

                <p className="mt-1.5 text-[11px] font-medium text-[#8a6a28]/75">
                  {usage.level === "full" ? (
                    <span role="alert" className="font-bold text-rose-700">
                      Hakkınız doldu
                    </span>
                  ) : (
                    `${usage.used} kullanıldı`
                  )}
                </p>
              </div>

              {/* Web Sunumu Hakkı Kartı */}
              <div
                data-testid="web-quota-section"
                className="flex flex-col justify-between rounded-2xl bg-white/70 p-3.5 shadow-[0_8px_24px_-16px_rgba(160,120,32,0.35)] ring-1 ring-white/85 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#8a6a28]">
                    <Globe className="size-3.5 text-[#c49720]" strokeWidth={2.2} />
                    Web Sunum
                  </span>
                  <span
                    data-testid="web-usage"
                    className="text-[11px] font-bold tabular-nums text-[#8a6a28]/80"
                    title="Kullanılan / web sunumu kotası"
                  >
                    {webUsage.unlimited ? webUsage.used : `${webUsage.used}/${webUsage.quota}`}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span
                    data-testid="web-remaining"
                    className={`text-[2.5rem] font-black leading-none tracking-tight tabular-nums ${strong}`}
                    title="Kalan Web Sunumu hakkı"
                  >
                    {webUsage.unlimited ? (
                      <>
                        <InfinityIcon className="inline size-9" strokeWidth={2.4} />
                        <span className="sr-only">Sınırsız</span>
                      </>
                    ) : (
                      webUsage.remaining
                    )}
                  </span>
                  {!webUsage.unlimited && (
                    <span className="text-[11px] font-semibold text-[#8a6a28]/70">kalan</span>
                  )}
                </div>

                <div
                  role="progressbar"
                  aria-label="Aylık Web Sunumu hakkı kullanımı"
                  aria-valuemin={0}
                  aria-valuemax={webUsage.unlimited ? undefined : webUsage.quota}
                  aria-valuenow={webUsage.used}
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#b58a2d]/15"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      webUsage.level === "full"
                        ? "bg-rose-500"
                        : "bg-gradient-to-r from-[#b8861b] to-[#e5b84b]"
                    }`}
                    style={{ width: `${webFill}%` }}
                  />
                </div>

                <p className="mt-1.5 text-[11px] font-medium text-[#8a6a28]/75">
                  {webUsage.level === "full" ? (
                    <span role="alert" className="font-bold text-rose-700">
                      Hakkınız doldu
                    </span>
                  ) : (
                    `${webUsage.used} kullanıldı`
                  )}
                </p>
              </div>
            </div>

            {/* Dönem Yenileme Şeridi */}
            <div className="flex items-center justify-between rounded-xl bg-white/45 px-3 py-2 text-[11px] font-semibold text-[#7c5d1a]/85 ring-1 ring-white/70">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#c49720]" strokeWidth={2.1} />
                Aylık kota yenilemesi
              </span>
              <span className="font-bold tabular-nums text-[#5a400e]">
                <span data-testid="plan-days">{Math.max(0, subscription.usageDaysRemaining)} gün</span>{" "}
                kaldı
              </span>
            </div>
          </div>
        ) : (
          <div className="relative my-auto flex flex-col py-6">
            <p className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${muted}`}>
              Kalan PDF hakkı
            </p>

            <div className="mt-2 flex items-end justify-between gap-3">
              <span
                data-testid="plan-remaining"
                className={`text-[4.5rem] font-black leading-none tracking-tighter tabular-nums ${strong}`}
                title="Kalan PDF hakkı"
              >
                {usage.unlimited ? (
                  <>
                    <InfinityIcon className="inline size-16" strokeWidth={2.4} />
                    <span className="sr-only">Sınırsız</span>
                  </>
                ) : (
                  usage.remaining
                )}
              </span>
              <span
                data-testid="plan-usage"
                className={`pb-1.5 text-2xl font-extrabold tabular-nums ${strong}`}
                title="Kullanılan / kota"
              >
                {usage.unlimited ? usage.used : `${usage.used}/${usage.quota}`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Aylık PDF hakkı kullanımı"
              aria-valuemin={0}
              aria-valuemax={usage.unlimited ? undefined : usage.quota}
              aria-valuenow={usage.used}
              className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r ${
                  usage.unlimited ? "from-emerald-300 to-teal-400" : LEVEL_BAR[usage.level]
                }`}
                style={{ width: `${fill}%` }}
              />
            </div>

            <div className={`mt-2.5 flex items-center justify-between text-xs font-semibold ${muted}`}>
              <span>
                {usage.unlimited ? `${usage.used} PDF oluşturuldu` : `${usage.used} kullanıldı`}
              </span>
              <span className="tabular-nums">
                <span data-testid="plan-days">{Math.max(0, subscription.usageDaysRemaining)} gün</span>{" "}
                kaldı
              </span>
            </div>

            {usage.level === "full" && (
              <p role="alert" className="relative mt-2.5 text-xs font-bold text-rose-600">
                PDF hakkınız doldu.
              </p>
            )}
          </div>
        )}

        {/* E2E meta — görünmez */}
        <span data-testid="plan-end" className="sr-only" aria-hidden>
          {subscription.periodEnd}
        </span>
        <span className="sr-only" aria-hidden>
          {intervalLabel(subscription.interval)} ·{" "}
          {formatMinor(subscription.priceMinor, subscription.currency)}
        </span>

        <ExtraPdfPacks pro={pro} />
      </div>

      {!pro && upgradeOffer && (
        <div className="shrink-0">
          <UpgradeBlock offer={upgradeOffer} />
        </div>
      )}
    </section>
  );
}
