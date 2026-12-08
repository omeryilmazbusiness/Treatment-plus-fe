"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Check,
  Coins,
  Crown,
  FileText,
  Globe,
  Lock,
  MessageCircle,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import {
  PLAN_ID_FREE_TRIAL,
  isFreeStarterPlan,
  isProfessionalTier,
  isSubscriptionActive,
  isSubscriptionExpired,
  isUnlimited,
  localizeAddonPackItem,
  localizePlanCatalogItem,
  statusLabel,
  subscriptionDisplayName,
  usageOf,
  type BillingInterval,
  type CreditAddonPack,
  type PlanCatalogItem,
  type Subscription,
} from "@/modules/subscription/domain/subscription";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { PageHeaderPortal } from "../header-context-slot";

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

interface PackagesViewProps {
  clinicName?: string;
  userEmail?: string;
  initialSubscription: Subscription | null;
  plans: PlanCatalogItem[];
  addons?: CreditAddonPack[];
  salesWhatsAppNumber?: string;
}

type PackagesTab = BillingInterval | "addons";

interface SelectedOffer {
  kind: "plan" | "addon";
  name: string;
  priceText: string;
  periodLabel: string;
  quotaText: string;
}

const WHATSAPP_MODAL_COPY: Record<
  keyof typeof PANEL_DICT,
  {
    planTitle: string;
    addonTitle: string;
    description: string;
    selectedLabel: string;
    nextStepNote: string;
    missingNumberNote: string;
    cancelBtn: string;
    confirmBtn: string;
    periodMonth: string;
    periodYear: string;
    periodOneTime: string;
    buildMessage: (offer: SelectedOffer, clinicName: string, userEmail: string) => string;
  }
> = {
  tr: {
    planTitle: "Paket Aktivasyonu Hakkında",
    addonTitle: "Ek Kredi Paketi Hakkında",
    description:
      "Paket tanımlama ve yükseltme işlemleri ekibimiz tarafından WhatsApp üzerinden hızlıca gerçekleştirilmektedir. Onayladığınızda seçtiğiniz paket bilgileriyle birlikte WhatsApp hattımıza yönlendirileceksiniz.",
    selectedLabel: "Seçilen Paket",
    nextStepNote:
      "Ekibimiz hesabınıza paketi anında tanımlayarak size bilgi verecektir.",
    missingNumberNote:
      "WhatsApp iletişim numarası henüz tanımlanmamış. Lütfen daha sonra tekrar deneyin veya destek bölümünden bize ulaşın.",
    cancelBtn: "Vazgeç",
    confirmBtn: "Tamam, WhatsApp'a Git",
    periodMonth: "Aylık",
    periodYear: "Yıllık",
    periodOneTime: "Tek Seferlik",
    buildMessage: (offer, clinicName, userEmail) =>
      [
        `Merhaba, Treatment+ üzerinden ${offer.kind === "addon" ? "ek kredi paketi" : "paket"} almak istiyorum.`,
        `Klinik: ${clinicName}`,
        userEmail ? `Hesap: ${userEmail}` : "",
        `Paket: ${offer.name} (${offer.periodLabel})`,
        `Ücret: ${offer.priceText}`,
        offer.quotaText ? `Kapsam: ${offer.quotaText}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
  },
  en: {
    planTitle: "Package Activation Info",
    addonTitle: "Extra Credits Info",
    description:
      "Package activations and upgrades are handled directly by our team via WhatsApp. Click continue to open WhatsApp with your selected package details pre-filled.",
    selectedLabel: "Selected Package",
    nextStepNote:
      "Our team will activate the package on your account and confirm right away.",
    missingNumberNote:
      "The WhatsApp contact number is not configured yet. Please try again later or reach out via Support.",
    cancelBtn: "Cancel",
    confirmBtn: "Continue to WhatsApp",
    periodMonth: "Monthly",
    periodYear: "Yearly",
    periodOneTime: "One-Time",
    buildMessage: (offer, clinicName, userEmail) =>
      [
        `Hello, I would like to request a ${offer.kind === "addon" ? "credit add-on pack" : "subscription package"} on Treatment+.`,
        `Clinic: ${clinicName}`,
        userEmail ? `Account: ${userEmail}` : "",
        `Package: ${offer.name} (${offer.periodLabel})`,
        `Price: ${offer.priceText}`,
        offer.quotaText ? `Details: ${offer.quotaText}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
  },
  ar: {
    planTitle: "معلومات تفعيل الباقة",
    addonTitle: "معلومات باقة الرصيد الإضافي",
    description:
      "يتم تفعيل الباقات وترقيتها مباشرة عبر فريقنا على واتساب. عند التأكيد سيتم توجيهك إلى واتساب مع تفاصيل الباقة المختارة.",
    selectedLabel: "الباقة المختارة",
    nextStepNote: "سيقوم فريقنا بتفعيل الباقة لحسابك وإبلاغك فورًا.",
    missingNumberNote:
      "لم يتم إعداد رقم واتساب بعد. يرجى المحاولة لاحقًا أو التواصل معنا عبر قسم الدعم.",
    cancelBtn: "إلغاء",
    confirmBtn: "متابعة إلى واتساب",
    periodMonth: "شهري",
    periodYear: "سنوي",
    periodOneTime: "مرة واحدة",
    buildMessage: (offer, clinicName, userEmail) =>
      [
        `مرحبًا، أود طلب ${offer.kind === "addon" ? "باقة رصيد إضافي" : "باقة اشتراك"} في Treatment+.`,
        `العيادة: ${clinicName}`,
        userEmail ? `الحساب: ${userEmail}` : "",
        `الباقة: ${offer.name} (${offer.periodLabel})`,
        `السعر: ${offer.priceText}`,
        offer.quotaText ? `التفاصيل: ${offer.quotaText}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
  },
  ru: {
    planTitle: "Активация тарифа",
    addonTitle: "Дополнительные кредиты",
    description:
      "Подключение и смена тарифов выполняются нашей командой через WhatsApp. После подтверждения откроется WhatsApp с данными выбранного тарифа.",
    selectedLabel: "Выбранный тариф",
    nextStepNote: "Наша команда быстро активирует тариф для вашего аккаунта.",
    missingNumberNote:
      "Номер WhatsApp ещё не настроен. Пожалуйста, повторите попытку позже или свяжитесь с поддержкой.",
    cancelBtn: "Отмена",
    confirmBtn: "Перейти в WhatsApp",
    periodMonth: "Ежемесячно",
    periodYear: "Ежегодно",
    periodOneTime: "Разово",
    buildMessage: (offer, clinicName, userEmail) =>
      [
        `Здравствуйте, я хочу подключить ${offer.kind === "addon" ? "пакет дополнительных кредитов" : "тариф"} в Treatment+.`,
        `Клиника: ${clinicName}`,
        userEmail ? `Аккаунт: ${userEmail}` : "",
        `Тариф: ${offer.name} (${offer.periodLabel})`,
        `Стоимость: ${offer.priceText}`,
        offer.quotaText ? `Условия: ${offer.quotaText}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
  },
};

function buildWhatsAppUrl(rawPhone: string, message: string): string | null {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function PackagesView({
  clinicName = "Klinik",
  userEmail = "",
  initialSubscription,
  plans,
  addons,
  salesWhatsAppNumber = "",
}: PackagesViewProps) {
  const addonPacks = addons ?? [];
  const subscription = initialSubscription;
  const [activeTab, setActiveTab] = useState<PackagesTab>(
    initialSubscription?.interval === "year" &&
      !isFreeStarterPlan(initialSubscription.planId)
      ? "year"
      : "month"
  );
  const interval: BillingInterval = activeTab === "year" ? "year" : "month";
  const [selectedOffer, setSelectedOffer] = useState<SelectedOffer | null>(null);

  useEffect(() => {
    if (!selectedOffer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOffer(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOffer]);

  const visiblePlans = plans.filter(
    (p) => p.isActive !== false && !isFreeStarterPlan(p.id) && p.interval === interval
  );

  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const pkgDict = PANEL_VIEWS_DICT[locale].packages;
  const dashExtra = PANEL_VIEWS_DICT[locale].dashboardExtra;
  const modalCopy = WHATSAPP_MODAL_COPY[locale] ?? WHATSAPP_MODAL_COPY.tr;
  const bonusQuota = subscription?.bonusQuota ?? 0;

  const isFree = subscription ? isFreeStarterPlan(subscription.planId) : true;
  const subActive = subscription ? isSubscriptionActive(subscription) : false;
  const subExpired = subscription ? isSubscriptionExpired(subscription) : false;
  const expiredLabel =
    locale === "ru" ? "Истёк" : locale === "en" ? "Expired" : locale === "ar" ? "منتهي" : "Süresi Doldu";
  const inactiveStatusText = subscription && !subActive
    ? subscription.status !== "active" && subscription.status !== "trialing"
      ? statusLabel(subscription.status, locale)
      : expiredLabel
    : null;
  const isCurrentPro = Boolean(
    subscription &&
      subActive &&
      !isFree &&
      (subscription.hasPatientPortal ?? isProfessionalTier(subscription.tier))
  );

  const usage = subscription ? usageOf(subscription) : null;

  const openPlanPopup = (plan: PlanCatalogItem, quotaText: string) => {
    const periodSuffix = plan.interval === "year" ? pkgDict.perYear : pkgDict.perMonth;
    setSelectedOffer({
      kind: "plan",
      name: plan.name,
      priceText: `${formatMinor(plan.priceMinor, plan.currency)} ${periodSuffix}`.trim(),
      periodLabel: plan.interval === "year" ? modalCopy.periodYear : modalCopy.periodMonth,
      quotaText,
    });
  };

  const openAddonPopup = (pack: CreditAddonPack) => {
    setSelectedOffer({
      kind: "addon",
      name: pack.label,
      priceText: formatMinor(pack.priceMinor, pack.currency),
      periodLabel: modalCopy.periodOneTime,
      quotaText: `+${pack.credits} ${pkgDict.creditUnit}`,
    });
  };

  const whatsAppUrl = selectedOffer
    ? buildWhatsAppUrl(
        salesWhatsAppNumber,
        modalCopy.buildMessage(selectedOffer, clinicName, userEmail)
      )
    : null;

  const handleConfirmWhatsApp = () => {
    if (!whatsAppUrl) return;
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
    setSelectedOffer(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{clinicName}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {dict.pages.packagesTitle}
          </h1>
        </div>

        {/* Aylık / Yıllık / Ek Paketler Geçiş (Masaüstü üst barda) */}
        <div
          role="tablist"
          aria-label={dict.pages.packagesTitle}
          className="hidden shrink-0 rounded-2xl bg-slate-100 p-1 ring-1 ring-slate-900/[0.04] sm:inline-flex"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "month"}
            onClick={() => setActiveTab("month")}
            className={`cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              activeTab === "month"
                ? "bg-white text-[#0b1f4d] shadow-xs"
                : "text-slate-500 hover:text-[#0b1f4d]"
            }`}
          >
            {dict.pages.monthly}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "year"}
            onClick={() => setActiveTab("year")}
            className={`cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              activeTab === "year"
                ? "bg-white text-[#0b1f4d] shadow-xs"
                : "text-slate-500 hover:text-[#0b1f4d]"
            }`}
          >
            {dict.pages.yearly}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "addons"}
            data-testid="tab-addons"
            onClick={() => setActiveTab("addons")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              activeTab === "addons"
                ? "bg-white text-[#0b1f4d] shadow-xs"
                : "text-slate-500 hover:text-[#0b1f4d]"
            }`}
          >
            <Zap className="size-3.5 text-amber-500" strokeWidth={2.3} />
            <span>{pkgDict.addonsTab}</span>
          </button>
        </div>
      </PageHeaderPortal>

      {/* Mevcut Paket & Kredi Özeti */}
      {subscription && usage && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.05]">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                isCurrentPro
                  ? "bg-gradient-to-br from-[#fff7dc] to-[#ffe6a3] text-[#c49720]"
                  : "bg-[#0b1f4d] text-white"
              }`}
            >
              <Crown className="size-5" strokeWidth={2.1} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {pkgDict.currentPackageLabel}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="text-base font-black text-[#0b1f4d]">
                  {isFree ? pkgDict.noPackageSelected : subscriptionDisplayName(subscription)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isCurrentPro
                      ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                      : isFree && subscription.planId === PLAN_ID_FREE_TRIAL
                        ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200/80"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isCurrentPro ? (
                    <>
                      <Globe className="size-3" />
                      {pkgDict.pdfAndWebBadge}
                    </>
                  ) : isFree ? (
                    <>
                      <Lock className="size-3" />
                      {pkgDict.noActivePackageBadge}
                    </>
                  ) : (
                    <>
                      <FileText className="size-3" />
                      {pkgDict.pdfOnlyBadge}
                    </>
                  )}
                </span>
                {inactiveStatusText && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      subExpired && subscription.status === "active"
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
                        : "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                    }`}
                  >
                    {inactiveStatusText}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-3 rounded-2xl bg-slate-50 px-4 py-2.5 ring-1 ring-slate-900/[0.04] sm:flex">
            <Coins className="size-4 text-[#0b1f4d]" strokeWidth={2.1} />
            <div className="text-end">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {pkgDict.remainingCreditsLabel}
              </p>
              <p className="text-lg font-black tabular-nums leading-tight text-[#0b1f4d]">
                {usage.unlimited
                  ? dashExtra.unlimited
                  : `${usage.remaining} ${pkgDict.creditUnit}`}
              </p>
              {bonusQuota > 0 && !usage.unlimited && (
                <p className="mt-0.5 text-[10px] font-bold text-emerald-600">
                  +{bonusQuota} {pkgDict.creditUnit}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobil: Aylık / Yıllık / Ek Paketler Geçiş (Paket kartlarının hemen üstünde) */}
      <div
        role="tablist"
        aria-label={dict.pages.packagesTitle}
        className="flex w-full rounded-2xl bg-white p-1.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/[0.05] sm:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "month"}
          onClick={() => setActiveTab("month")}
          className={`flex-1 cursor-pointer whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
            activeTab === "month"
              ? "bg-[#0b1f4d] text-white shadow-xs"
              : "text-slate-500 hover:text-[#0b1f4d]"
          }`}
        >
          {dict.pages.monthly}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "year"}
          onClick={() => setActiveTab("year")}
          className={`flex-1 cursor-pointer whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
            activeTab === "year"
              ? "bg-[#0b1f4d] text-white shadow-xs"
              : "text-slate-500 hover:text-[#0b1f4d]"
          }`}
        >
          {dict.pages.yearly}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "addons"}
          onClick={() => setActiveTab("addons")}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
            activeTab === "addons"
              ? "bg-[#0b1f4d] text-white shadow-xs"
              : "text-slate-500 hover:text-[#0b1f4d]"
          }`}
        >
          <Zap className="size-3.5 shrink-0 text-amber-400" strokeWidth={2.3} />
          <span>{pkgDict.addonsTab}</span>
        </button>
      </div>

      {activeTab === "addons" ? (
        <section data-testid="addons-panel" className="space-y-5">
          {/* Bilgi bandı */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-xs sm:gap-3 sm:px-5 sm:py-4">
            {/* Mobil sade görünüm */}
            <div className="flex w-full items-center justify-between gap-2 sm:hidden">
              <div className="min-w-0">
                <h2 className="text-xs font-extrabold text-[#0b1f4d]">
                  Tek Seferlik Ek Kredi
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Yalnızca bu ay geçerlidir, yenilenmez.
                </p>
              </div>
              {!isFree && subscription && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                  <CalendarClock className="size-3 text-[#0b1f4d]" />
                  {Math.max(0, subscription.usageDaysRemaining)} gün
                </span>
              )}
            </div>

            {/* Masaüstü görünüm (değişmedi) */}
            <div className="hidden items-start gap-3 sm:flex">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
                <CalendarClock className="size-4.5" strokeWidth={2.1} />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-[#0b1f4d]">
                  Tek Seferlik Aylık Ek Kredi Paketleri
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Yüklenen ek krediler mevcut paketinize <strong className="font-bold text-slate-700">yalnızca bu kullanım ayı için</strong> tek seferlik eklenir ve otomatik yenilenmez.
                </p>
              </div>
            </div>
            {!isFree && subscription && (
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 sm:inline-flex">
                <CalendarClock className="size-3.5 text-[#0b1f4d]" />
                Bu dönem kalan: {Math.max(0, subscription.usageDaysRemaining)} gün
              </span>
            )}
          </div>

          {/* Ek Kredi Kartları */}
          {addonPacks.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white/80 p-10 text-center text-sm text-slate-500">
              {locale === "ru"
                ? "Сейчас нет активных пакетов доп. кредитов."
                : locale === "en"
                  ? "No active credit add-on packs at the moment."
                  : locale === "ar"
                    ? "لا توجد باقات رصيد إضافية نشطة حالياً."
                    : "Şu anda aktif ek kredi paketi bulunmuyor."}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {addonPacks.map((rawPack) => {
                const pack = localizeAddonPackItem(rawPack, locale);
                const perCreditMinor =
                  pack.credits > 0 ? Math.round(pack.priceMinor / pack.credits) : 0;
                const isUnlimitedPlan = Boolean(usage?.unlimited);
                const canPurchase = !isFree && subActive && !isUnlimitedPlan;

                return (
                  <article
                    key={pack.id}
                    data-testid={`addon-${pack.id}`}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 transition sm:p-6 ${
                      isFree
                        ? "bg-white/75 text-[#0b1f4d] opacity-60 saturate-50 shadow-xs ring-1 ring-slate-200/80"
                        : "bg-white text-[#0b1f4d] shadow-[0_14px_36px_-24px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.06]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-black tracking-tight text-[#0b1f4d]">
                          {pack.label}
                        </h3>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                          Tek Seferlik
                        </span>
                      </div>

                      {pack.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                          {pack.description}
                        </p>
                      )}

                      {/* Sabit Fiyat Alanı */}
                      <div className="mt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-black tracking-tight tabular-nums text-[#0b1f4d]">
                            {formatMinor(pack.priceMinor, pack.currency)}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            / tek seferlik
                          </span>
                        </div>

                        <p className="mt-1 text-[11px] font-bold tabular-nums text-slate-500">
                          {formatMinor(perCreditMinor, pack.currency)} / kredi
                        </p>
                      </div>

                      <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        <li className="flex items-center gap-2">
                          <Check
                            className="size-3.5 shrink-0 text-emerald-600"
                            strokeWidth={2.6}
                          />
                          <span>Bu aya özel +{pack.credits} tedavi planı kredisi</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check
                            className="size-3.5 shrink-0 text-emerald-600"
                            strokeWidth={2.6}
                          />
                          <span>Anında mevcut kotanıza tanımlanır</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check
                            className="size-3.5 shrink-0 text-emerald-600"
                            strokeWidth={2.6}
                          />
                          <span>
                            {isCurrentPro
                              ? "PDF + 3D + Web Sunumu ile kullanılabilir"
                              : "Mevcut paket özellikleriyle kullanılabilir"}
                          </span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!canPurchase}
                      onClick={() => openAddonPopup(pack)}
                      data-testid={`buy-${pack.id}`}
                      className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0b1f4d] text-xs font-extrabold text-white shadow-md shadow-[#0b1f4d]/20 transition hover:bg-[#132f6e] disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      {isFree || !subActive ? (
                        <>
                          <Lock className="size-3.5" />
                          <span>{inactiveStatusText ?? "Önce Paket Seçin"}</span>
                        </>
                      ) : isUnlimitedPlan ? (
                        <>
                          <Check className="size-3.5" />
                          <span>Sınırsız Paket</span>
                        </>
                      ) : (
                        <>
                          <Zap className="size-3.5" />
                          <span>Tek Seferlik Yükle ({formatMinor(pack.priceMinor, pack.currency)})</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : visiblePlans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/80 p-10 text-center text-sm text-slate-500">
          Bu faturalama dönemi için aktif paket bulunmuyor.
        </div>
      ) : (
        /* Dinamik Paket Kartları */
        <div
          className={`grid gap-6 ${
            visiblePlans.length === 1
              ? "mx-auto max-w-xl"
              : visiblePlans.length === 2
                ? "lg:grid-cols-2"
                : "md:grid-cols-2 xl:grid-cols-3"
          }`}
        >
          {visiblePlans.map((rawPlan) => {
            const plan = localizePlanCatalogItem(rawPlan, locale);
            const isPro = plan.hasPatientPortal || isProfessionalTier(plan.tier);
            const isCurrentPlan = Boolean(
              subscription && subActive && !isFree && subscription.planId === plan.id
            );
            const badgeText =
              plan.has3dViz && plan.hasPatientPortal
                ? pkgDict.pdfAndWebBadge
                : plan.hasPatientPortal
                  ? "Web Sunumu"
                  : pkgDict.pdfOnlyBadge;
            const quotaText = isUnlimited(plan.quota)
              ? dashExtra.unlimited
              : `${dict.pages.monthly} ${plan.quota} ${pkgDict.creditUnit}`;
            const lowerName = plan.name.toLowerCase();
            const selectButtonLabel = lowerName.includes("communication")
              ? pkgDict.selectComm
              : lowerName.includes("professional")
                ? pkgDict.upgradePro
                : locale === "tr"
                  ? `${plan.name} Seç`
                  : plan.name;

            if (isPro) {
              return (
                <article
                  key={plan.id}
                  data-testid={`package-${plan.id}`}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b1f4d] via-[#13295e] to-[#1e3a78] p-6 text-white shadow-[0_24px_60px_-24px_rgba(11,31,77,0.55)] sm:p-8 ${
                    isCurrentPlan ? "ring-2 ring-[#f0c56a]" : ""
                  }`}
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-amber-300/15 blur-3xl"
                  />

                  <div className="relative">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fff7dc] to-[#ffe6a3] text-[#b8860b] shadow-md">
                        <Crown className="size-6" strokeWidth={2.1} />
                      </div>
                      {isCurrentPlan ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f0c56a] px-3 py-1 text-[11px] font-extrabold text-[#4a3406]">
                          <Check className="size-3" strokeWidth={2.6} />
                          {pkgDict.activePlanBtn}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200 ring-1 ring-white/20">
                          <Sparkles className="size-3" />
                          {badgeText}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-6 text-2xl font-black tracking-tight text-white">
                      {plan.name}
                    </h2>
                    {plan.description && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {plan.description}
                      </p>
                    )}

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="text-4xl font-black tracking-tight tabular-nums text-white">
                        {formatMinor(plan.priceMinor, plan.currency)}
                      </span>
                      <span className="text-sm font-semibold text-slate-300/80">
                        {plan.interval === "year" ? pkgDict.perYear : pkgDict.perMonth}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-amber-200">
                      {quotaText}
                    </p>

                    {plan.features.length > 0 && (
                      <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
                        {plan.features.map((feat, idx) => (
                          <li
                            key={`${plan.id}-feat-${idx}`}
                            className="flex items-start gap-2.5 text-slate-100"
                          >
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-amber-300">
                              <Check className="size-3.5" strokeWidth={2.5} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isCurrentPlan}
                    onClick={() => openPlanPopup(plan, quotaText)}
                    data-testid={`select-${plan.id}`}
                    className={`relative mt-8 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isCurrentPlan
                        ? "bg-white/15 text-white/70"
                        : "bg-gradient-to-r from-[#f5d07a] via-[#f0c56a] to-[#e4ae3d] text-[#3d2b05] shadow-lg shadow-amber-500/25 hover:brightness-105"
                    }`}
                  >
                    {isCurrentPlan ? (
                      <>
                        <Check className="size-4" strokeWidth={2.5} />
                        <span>{pkgDict.activePlanBtn}</span>
                      </>
                    ) : (
                      <>
                        <Crown className="size-4" strokeWidth={2.2} />
                        <span>{selectButtonLabel}</span>
                        <ArrowRight className="size-4" strokeWidth={2.2} />
                      </>
                    )}
                  </button>
                </article>
              );
            }

            return (
              <article
                key={plan.id}
                data-testid={`package-${plan.id}`}
                className={`relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-white p-6 shadow-[0_18px_48px_-28px_rgba(15,23,42,0.22)] ring-1 sm:p-8 ${
                  isCurrentPlan ? "ring-2 ring-[#0b1f4d]" : "ring-slate-900/[0.06]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-[#0b1f4d]">
                      <FileText className="size-6" strokeWidth={2} />
                    </div>
                    {isCurrentPlan ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0b1f4d] px-3 py-1 text-[11px] font-bold text-white">
                        <Check className="size-3" strokeWidth={2.6} />
                        {pkgDict.activePlanBtn}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                        {badgeText}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-6 text-2xl font-black tracking-tight text-[#0b1f4d]">
                    {plan.name}
                  </h2>
                  {plan.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      {plan.description}
                    </p>
                  )}

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-black tracking-tight tabular-nums text-[#0b1f4d]">
                      {formatMinor(plan.priceMinor, plan.currency)}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">
                      {plan.interval === "year" ? pkgDict.perYear : pkgDict.perMonth}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    {quotaText}
                  </p>

                  {plan.features.length > 0 && (
                    <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm">
                      {plan.features.map((feat, idx) => (
                        <li
                          key={`${plan.id}-feat-${idx}`}
                          className="flex items-start gap-2.5 text-slate-700"
                        >
                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                            <Check className="size-3.5" strokeWidth={2.5} />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isCurrentPlan}
                  onClick={() => openPlanPopup(plan, quotaText)}
                  data-testid={`select-${plan.id}`}
                  className={`mt-8 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isCurrentPlan
                      ? "bg-slate-100 text-slate-500"
                      : "bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/20 hover:bg-[#132f6e]"
                  }`}
                >
                  {isCurrentPlan ? (
                    <>
                      <Check className="size-4" strokeWidth={2.5} />
                      <span>{pkgDict.activePlanBtn}</span>
                    </>
                  ) : (
                    <>
                      <span>{selectButtonLabel}</span>
                      <ArrowRight className="size-4" strokeWidth={2.2} />
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* WhatsApp Paket Onay Popup */}
      {selectedOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOffer(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="whatsapp-offer-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-900/10"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                  <MessageCircle className="size-5" strokeWidth={2.2} />
                </span>
                <div>
                  <h2
                    id="whatsapp-offer-title"
                    className="text-base font-black tracking-tight text-[#0b1f4d]"
                  >
                    {selectedOffer.kind === "addon" ? modalCopy.addonTitle : modalCopy.planTitle}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">WhatsApp</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                aria-label={modalCopy.cancelBtn}
                className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5">
              <p className="text-sm leading-relaxed text-slate-600">
                {modalCopy.description}
              </p>

              <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-900/[0.05]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {modalCopy.selectedLabel}
                </p>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-base font-black text-[#0b1f4d]">
                    {selectedOffer.name}
                  </span>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200/80">
                    {selectedOffer.periodLabel}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs">
                  <span className="font-semibold text-slate-500">
                    {selectedOffer.quotaText}
                  </span>
                  <span className="text-sm font-black tabular-nums text-[#0b1f4d]">
                    {selectedOffer.priceText}
                  </span>
                </div>
              </div>

              {whatsAppUrl ? (
                <p className="text-xs leading-relaxed text-slate-500">
                  {modalCopy.nextStepNote}
                </p>
              ) : (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-medium text-amber-800">
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <span>{modalCopy.missingNumberNote}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                {modalCopy.cancelBtn}
              </button>
              <button
                type="button"
                disabled={!whatsAppUrl}
                onClick={handleConfirmWhatsApp}
                data-testid="confirm-whatsapp-redirect"
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-extrabold text-white shadow-sm shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MessageCircle className="size-4" strokeWidth={2.2} />
                <span>{modalCopy.confirmBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
