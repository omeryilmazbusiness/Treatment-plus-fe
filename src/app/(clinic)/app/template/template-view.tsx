"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState, useTransition } from "react";
import {
  Coins,
  Eye,
  FileText,
  Globe,
  Scale,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { updateClinicSettingsAction } from "@/app/(clinic)/app/actions";
import type {
  ClinicSettings,
  Locale,
} from "@/modules/clinic/domain/clinic";
import type { Currency } from "@/shared/money";
import {
  CURRENCY_SYMBOLS,
  getMediaUrl,
  isDeepEqual,
  PALETTE_CONFIGS,
} from "../_ui/clinic-shared";
import {
  FIELD_CLS,
  LABEL_CLS,
  SOFT_CARD,
  SteppedPage,
  type SteppedItem,
} from "../_ui/stepped-page";

type TabType = "prefs" | "copy" | "preview";

const STEPS: SteppedItem<TabType>[] = [
  { id: "prefs", label: "Tercihler", icon: Sparkles },
  { id: "copy", label: "Yazılar", icon: FileText },
  { id: "preview", label: "Önizleme", icon: Eye },
];

interface TemplateViewProps {
  initialSettings: ClinicSettings;
  initialTab?: TabType;
}

export function TemplateView({
  initialSettings,
  initialTab = "prefs",
}: TemplateViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>(() =>
    initialTab && STEPS.some((s) => s.id === initialTab) ? initialTab : "prefs"
  );
  const [settings, setSettings] = useState(initialSettings);
  const [savedSettings, setSavedSettings] = useState(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [copyPane, setCopyPane] = useState<"welcome" | "legal">("welcome");

  const isDirty = !isDeepEqual(settings, savedSettings);
  const palette = PALETTE_CONFIGS[settings.palette] || PALETTE_CONFIGS.navy;
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || "₺";

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.toString());
  };

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (!sp.get("tab")) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", activeTab);
      window.history.replaceState(null, "", url.toString());
    }
    const onPopState = () => {
      const next = new URLSearchParams(window.location.search).get(
        "tab"
      ) as TabType | null;
      if (next && STEPS.some((s) => s.id === next)) setActiveTab(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = <K extends keyof ClinicSettings>(
    field: K,
    val: ClinicSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [field]: val }));
    setStatus(null);
  };

  useEffect(() => {
    if (!isDirty || isPending) return;
    const payload = settings;
    const timer = window.setTimeout(() => {
      startTransition(async () => {
        const res = await updateClinicSettingsAction(payload);
        if (res.success && res.data) {
          setSavedSettings(payload);
          setStatus({ type: "success", message: "Kaydedildi" });
          setTimeout(() => setStatus(null), 2500);
        } else {
          setStatus({
            type: "error",
            message: res.error || "Şablon kaydedilemedi.",
          });
        }
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [settings, isDirty, isPending]);

  return (
    <SteppedPage
      eyebrow="Klinik varsayılanları"
      title="PDF şablon varsayılanları"
      steps={STEPS}
      active={activeTab}
      onStepChange={handleTabChange}
      saving={isPending}
      status={status}
    >
      {activeTab === "prefs" && (
        <div className="tp-stagger mx-auto grid w-full max-w-3xl gap-5">
          <p className="text-center text-sm text-slate-500">
            Buradaki dil ve para birimi her yeni planın başlangıç değerleridir.
            Plan oluştururken isteğe göre değiştirilebilir.
          </p>
          <div className={SOFT_CARD}>
            <div className="mb-4 flex items-center gap-2">
              <Globe className="size-4 text-[#0b1f4d]" />
              <h2 className="text-sm font-bold text-[#0b1f4d]">Varsayılan belge dili</h2>
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05] sm:grid-cols-4">
              {(
                [
                  { code: "tr", label: "Türkçe" },
                  { code: "en", label: "English" },
                  { code: "ar", label: "العربية" },
                  { code: "ru", label: "Русский" },
                ] as const satisfies ReadonlyArray<{ code: Locale; label: string }>
              ).map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  lang={loc.code}
                  onClick={() => setField("locale", loc.code)}
                  className={`tp-tab rounded-xl py-2.5 text-sm font-semibold ${
                    settings.locale === loc.code
                      ? "bg-[#0b1f4d] text-white"
                      : "text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          <div className={SOFT_CARD}>
            <div className="mb-4 flex items-center gap-2">
              <Coins className="size-4 text-[#0b1f4d]" />
              <h2 className="text-sm font-bold text-[#0b1f4d]">Varsayılan para birimi</h2>
            </div>
            <div className="flex rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05]">
              {(["TRY", "EUR", "USD"] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setField("currency", cur)}
                  className={`tp-tab flex-1 rounded-xl py-2.5 text-sm font-semibold ${
                    settings.currency === cur
                      ? "bg-[#0b1f4d] text-white"
                      : "text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  {CURRENCY_SYMBOLS[cur]} {cur}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-slate-400">
            Logo ve klinik kimliği{" "}
            <Link
              href="/app/clinic"
              className="font-semibold text-[#0b1f4d] underline-offset-2 hover:underline"
            >
              Klinik profilinden
            </Link>{" "}
            gelir. Hekim ve plan metinleri her planda ayrıca seçilir.
          </p>
        </div>
      )}

      {activeTab === "copy" && (
        <div className="tp-stagger mx-auto w-full max-w-3xl space-y-4">
          <div className={SOFT_CARD}>
            <div className="flex rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05]">
              {(
                [
                  { id: "welcome" as const, label: "Karşılama", icon: FileText },
                  { id: "legal" as const, label: "Yasal not", icon: Scale },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCopyPane(t.id)}
                  className={`tp-tab flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold ${
                    copyPane === t.id
                      ? "bg-[#0b1f4d] text-white"
                      : "text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  <t.icon className="size-3.5" />
                  {t.label}
                </button>
              ))}
            </div>

            <label className={`${LABEL_CLS} mt-4`}>
              {copyPane === "welcome"
                ? "Varsayılan hasta karşılama metni"
                : "Varsayılan yasal uyarı"}
            </label>
            <textarea
              rows={10}
              value={
                copyPane === "welcome" ? settings.welcomeBody : settings.legal
              }
              onChange={(e) =>
                setField(
                  copyPane === "welcome" ? "welcomeBody" : "legal",
                  e.target.value
                )
              }
              placeholder={
                copyPane === "welcome"
                  ? "Değerli hastamız…"
                  : "Fiyatlar klinik bulgulara göre…"
              }
              className={`${FIELD_CLS} min-h-[220px] resize-y`}
            />
          </div>
        </div>
      )}

      {activeTab === "preview" && (
        <div className="tp-stagger mx-auto w-full max-w-3xl">
          <div className="overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/[0.06] sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex size-12 items-center justify-center overflow-hidden rounded-xl font-bold text-white"
                  style={{
                    backgroundColor: settings.logoKey
                      ? "#ffffff"
                      : palette.primaryHex,
                    border: settings.logoKey ? "1px solid #e2e8f0" : undefined,
                  }}
                >
                  {settings.logoKey ? (
                    <img
                      src={getMediaUrl(settings.logoKey)!}
                      alt=""
                      className="size-full object-contain p-1"
                    />
                  ) : (
                    (settings.name || "D").charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {settings.name || "Klinik Adı"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {settings.slogan || "Slogan"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {settings.phone || "—"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span
                  className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: palette.bgSoft,
                    color: palette.primaryHex,
                  }}
                >
                  {settings.locale === "en" ? "TREATMENT PLAN" : "TEDAVİ PLANI"}
                </span>
                <p
                  className="mt-1 text-[10px] text-slate-400"
                  suppressHydrationWarning
                >
                  {new Date().toLocaleDateString(
                    settings.locale === "en" ? "en-GB" : "tr-TR"
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
              {settings.welcomeBody ||
                "Değerli hastamız, size özel hazırlanan tedavi planı aşağıda sunulmuştur."}
            </div>

            <div className="mt-5 overflow-hidden rounded-xl ring-1 ring-slate-100">
              <table className="w-full text-left text-xs">
                <thead
                  style={{
                    backgroundColor: palette.bgSoft,
                    color: palette.primaryHex,
                  }}
                  className="font-bold"
                >
                  <tr>
                    <th className="px-3 py-2.5">
                      {settings.locale === "en" ? "Procedure" : "İşlem"}
                    </th>
                    <th className="px-3 py-2.5 text-center">
                      {settings.locale === "en" ? "Session" : "Seans"}
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      {settings.locale === "en" ? "Amount" : "Tutar"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      Titanyum İmplant
                    </td>
                    <td className="px-3 py-2.5 text-center">1</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {currencySymbol} 18.000
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      Zirkonyum Kron
                    </td>
                    <td className="px-3 py-2.5 text-center">2</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {currencySymbol} 12.500
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4 border-t border-slate-100 pt-4">
              <p className="max-w-[55%] text-[10px] leading-relaxed text-slate-400">
                {settings.legal ||
                  (settings.locale === "en"
                    ? "Prices may vary based on clinical findings."
                    : "Fiyatlar klinik bulgulara göre değişiklik gösterebilir.")}
              </p>
              <div className="text-right">
                <p className="text-[10px] text-slate-400">
                  {settings.locale === "en" ? "Total" : "Toplam"}
                </p>
                <p
                  className="text-lg font-bold tabular-nums"
                  style={{ color: palette.primaryHex }}
                >
                  {currencySymbol} 30.500
                </p>
                <p className="mt-2 text-[11px] font-semibold text-slate-700">
                  {settings.name || "Klinik"}
                </p>
                <p className="text-[10px] text-slate-400">Hekim bilgisi plana özel</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </SteppedPage>
  );
}
