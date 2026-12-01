"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Download,
  FileCheck2,
  FileText,
  Globe,
  Layers,
  Loader2,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";

import { updateClinicSettingsAction } from "@/app/(clinic)/app/actions";
import type { ClinicSettings, Locale } from "@/modules/clinic/domain/clinic";
import type { Currency } from "@/shared/money";
import {
  A4Document,
  exportPlanElementToPdf,
  normalizeTemplateId,
  SAMPLE_TREATMENT_ITEMS,
  SAMPLE_TREATMENT_ITEMS_AR,
  SAMPLE_TREATMENT_ITEMS_EN,
  SAMPLE_TREATMENT_ITEMS_RU,
  TEMPLATE_META,
  type PdfPlanData,
  type TemplateId,
} from "@/ui/pdf-templates";

import { PageHeaderPortal } from "../header-context-slot";
import {
  CURRENCY_SYMBOLS,
  getMediaUrl,
  isDeepEqual,
  PALETTE_CONFIGS,
} from "../_ui/clinic-shared";
import { FIELD_CLS, LABEL_CLS, SOFT_CARD } from "../_ui/stepped-page";

const ZOOM_LEVELS = [50, 62, 75, 100] as const;

const PAGE_TITLES = [
  "Kapak",
  "Sıcak Bir Karşılama",
  "Hasta Koordinatörü & VIP Destek",
  "Kliniğimiz Hakkında",
  "Klinik Rakamları & Kapasite",
  "Baş Cerrah & Hekim Profili",
  "Mevcut Durum & Diş Haritası",
  "Teşhis & Detaylı İnceleme",
  "1. Seans: Cerrahi & İmplant",
  "All-on-4 Biyomekanik Konsept",
  "2. Seans: Kalıcı Zirkonyum Köprü",
  "Kalıcı Köprü Uygulaması & Takip",
  "Tedavi Planınızı 3D İzleyin",
  "Neden Zirkonyum Köprü?",
  "Sonuç: Kusursuz Gülüş Dönüşümü",
  "Kendi Bünyemizdeki Laboratuvar",
  "Laboratuvar Standartlarımız",
  "Uluslararası Akreditasyon & Ödüller",
  "Avrupa Sağlık Ödülleri",
  "Konaklamanız: 5 Yıldızlı Otel",
  "5 Yıldızlı Rezidans & VIP Transfer",
  "İletişim, Kroki & Randevu",
];

interface TemplateViewProps {
  initialSettings: ClinicSettings;
  userEmail: string;
}

export function TemplateView({
  initialSettings,
  userEmail,
}: TemplateViewProps) {
  const [settings, setSettings] = useState<ClinicSettings>(() => ({
    ...initialSettings,
    templateId: normalizeTemplateId(initialSettings.templateId),
    showMotifs: initialSettings.showMotifs !== false,
  }));
  const [savedSettings, setSavedSettings] = useState<ClinicSettings>(() => ({
    ...initialSettings,
    templateId: normalizeTemplateId(initialSettings.templateId),
    showMotifs: initialSettings.showMotifs !== false,
  }));
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [pdfTextTab, setPdfTextTab] = useState<"welcome" | "legal">("welcome");
  const [pdfFormat, setPdfFormat] = useState<"booklet" | "summary">("booklet");
  const [pdfPreviewPage, setPdfPreviewPage] = useState<number>(1);
  const [pdfZoom, setPdfZoom] = useState<number>(62);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const printAllRef = useRef<HTMLDivElement>(null);

  const isDirty = !isDeepEqual(settings, savedSettings);
  const currentPalette = PALETTE_CONFIGS[settings.palette] || PALETTE_CONFIGS.navy;

  const handleFieldChange = <K extends keyof ClinicSettings>(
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

  const livePdfData = useMemo<PdfPlanData>(() => {
    const loc = settings.locale || "tr";
    const isEn = loc === "en";
    const isAr = loc === "ar";
    const isRu = loc === "ru";
    const items =
      loc === "ar"
        ? SAMPLE_TREATMENT_ITEMS_AR
        : loc === "ru"
          ? SAMPLE_TREATMENT_ITEMS_RU
          : loc === "en"
            ? SAMPLE_TREATMENT_ITEMS_EN
            : SAMPLE_TREATMENT_ITEMS;
    const grandTotal = items.reduce((sum, item) => sum + item.amount, 0);
    const dateLocale =
      loc === "en"
        ? "en-US"
        : loc === "ar"
          ? "ar-SA"
          : loc === "ru"
            ? "ru-RU"
            : "tr-TR";

    return {
      templateId: (settings.templateId as TemplateId) || "klinik-minimal",
      palette: settings.palette,
      paletteKey: settings.palette,
      clinicName:
        settings.name ||
        (isAr
          ? "عيادة الأسنان الحديثة"
          : isRu
            ? "Современная Стоматологическая Клиника"
            : isEn
              ? "Modern Dental Clinic"
              : "Modern Diş Kliniği"),
      slogan:
        settings.slogan ||
        (isAr
          ? "التميز في رعاية الأسنان"
          : isRu
            ? "Совершенство в стоматологии"
            : isEn
              ? "Excellence in Dental Care"
              : "Gülüşünüz Bizim Tutkumuz"),
      phone: settings.phone || "+90 212 555 0100",
      email: settings.email || userEmail || "info@klinik.com",
      website: settings.website || "www.treatment-plus.com",
      address:
        settings.address ||
        (isAr
          ? "نيشانتاشي، إسطنبول"
          : isRu
            ? "Нишанташи, Стамбул"
            : isEn
              ? "Nisantasi, Istanbul"
              : "Nişantaşı, İstanbul"),
      logoUrl: getMediaUrl(settings.logoKey) || undefined,
      coverUrl: getMediaUrl(settings.coverKey),
      aboutImageUrl: getMediaUrl(settings.aboutKey),
      coordinatorPhotoUrl: getMediaUrl(settings.coordinatorKey),
      patientPhotoUrl: getMediaUrl(settings.smileResultKey),
      labImageUrl: getMediaUrl(settings.lab?.imageKey),
      hotelImageUrl: getMediaUrl(settings.hotel?.imageKey),
      awardImageUrl: getMediaUrl(settings.awards?.badgeKeys?.[0]),
      doctorName: settings.doctor?.name || "Dr. Dt. Selin Arslan",
      doctorTitle:
        settings.signerTitle ||
        settings.doctor?.title ||
        (isAr
          ? "كبير جراحي الفم والأسنان"
          : isRu
            ? "Главный хирург-стоматолог"
            : isEn
              ? "Chief Oral Surgeon"
              : "Klinik Direktörü"),
      doctorSubtitle: settings.doctor?.subtitle,
      doctorBio: settings.doctor?.bio,
      doctorPhotoUrl: getMediaUrl(settings.doctor?.photoKey),
      doctorStats: settings.doctor?.stats,
      aboutText: settings.aboutText,
      highlights: settings.highlights,
      labStats: settings.lab?.stats,
      hotelDetails: settings.hotel
        ? {
            name: settings.hotel.name,
            text: settings.hotel.text,
            imageKey: settings.hotel.imageKey,
          }
        : undefined,
      patientName: isAr
        ? "أحمد محمد"
        : isRu
          ? "Иван Петров"
          : isEn
            ? "John Doe"
            : "Ali Yılmaz",
      patientId: "#P-2026-089",
      planNo: "TP-2026-0842",
      dateStr: new Date().toLocaleDateString(dateLocale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      locale: settings.locale === "en" ? "en" : "tr",
      currency: settings.currency,
      welcomeText: settings.welcomeBody || "",
      welcomeBody: settings.welcomeBody || "",
      kvkkText: settings.legal || "",
      legalText: settings.legal || "",
      showMotifs: settings.showMotifs !== false,
      format: pdfFormat,
      activePage: pdfFormat === "booklet" ? pdfPreviewPage : undefined,
      items,
      grandTotal,
      shareUrl: "/p/demo-preview",
      simulationUrl: "/viz/demo-preview",
    };
  }, [settings, pdfFormat, pdfPreviewPage, userEmail]);

  const handleExportSamplePdf = async () => {
    if (!printAllRef.current) return;
    try {
      setIsExportingPdf(true);
      await exportPlanElementToPdf(
        printAllRef.current,
        `${settings.name || "Klinik"}-Tedavi-Plani-Ornek.pdf`,
        settings.locale
      );
    } catch (err) {
      console.error("PDF indirme hatası:", err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">Klinik Varsayılanları</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            Şablon
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isPending ? (
            <div className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100/80 px-3 text-xs font-semibold text-slate-500">
              <Loader2 className="size-3.5 animate-spin" />
              <span>Kaydediliyor…</span>
            </div>
          ) : status ? (
            <div
              className={`inline-flex h-9 max-w-[260px] items-center gap-1.5 truncate rounded-xl px-3 text-xs font-semibold ${
                status.type === "success"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200/80"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="size-3.5 shrink-0" />
              ) : (
                <AlertCircle className="size-3.5 shrink-0" />
              )}
              <span className="truncate">{status.message}</span>
            </div>
          ) : null}
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-[2.25rem] border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] lg:min-h-0">
        <div className="tp-panel-enter flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto px-6 py-6 sm:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
            {/* Üst satır: Sol (Dil + Para birimi), Sağ (Yazılar) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className={SOFT_CARD}>
                  <div className="mb-3 flex items-center gap-2">
                    <Globe className="size-4 text-[#0b1f4d]" />
                    <h2 className="text-sm font-bold text-[#0b1f4d]">Dil</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05] sm:grid-cols-4">
                    {(
                      [
                        { code: "tr", label: "Türkçe" },
                        { code: "en", label: "English" },
                        { code: "ar", label: "Arabic" },
                        { code: "ru", label: "Russia" },
                      ] as { code: Locale; label: string }[]
                    ).map((loc) => (
                      <button
                        key={loc.code}
                        type="button"
                        onClick={() => handleFieldChange("locale", loc.code)}
                        className={`tp-tab rounded-xl px-2 py-2.5 text-sm font-semibold transition ${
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
                  <div className="mb-3 flex items-center gap-2">
                    <Coins className="size-4 text-[#0b1f4d]" />
                    <h2 className="text-sm font-bold text-[#0b1f4d]">Para birimi</h2>
                  </div>
                  <div className="flex rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05]">
                    {(["TRY", "EUR", "USD"] as Currency[]).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => handleFieldChange("currency", cur)}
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
              </div>

              <div className="flex flex-col lg:col-span-7">
                <div className={`${SOFT_CARD} flex flex-1 flex-col`}>
                  <div className="mb-3 flex items-center gap-2">
                    <FileText className="size-4 text-[#0b1f4d]" />
                    <h2 className="text-sm font-bold text-[#0b1f4d]">Yazılar</h2>
                  </div>
                  <div className="flex rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05]">
                    {(
                      [
                        { id: "welcome" as const, label: "Karşılama", icon: FileText },
                        { id: "legal" as const, label: "Yasal", icon: FileCheck2 },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPdfTextTab(t.id)}
                        className={`tp-tab flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold ${
                          pdfTextTab === t.id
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
                    {pdfTextTab === "welcome"
                      ? "Hasta karşılama metni"
                      : "Yasal uyarı metni"}
                  </label>
                  <textarea
                    rows={6}
                    value={
                      pdfTextTab === "welcome" ? settings.welcomeBody : settings.legal
                    }
                    onChange={(e) =>
                      handleFieldChange(
                        pdfTextTab === "welcome" ? "welcomeBody" : "legal",
                        e.target.value
                      )
                    }
                    placeholder={
                      pdfTextTab === "welcome"
                        ? "Hasta karşılama metni"
                        : "Yasal uyarı metni"
                    }
                    className={`${FIELD_CLS} min-h-[140px] flex-1 resize-y`}
                  />
                </div>
              </div>
            </div>

            {/* Alt bölüm: Şablon Tasarımı */}
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-4 flex items-center gap-2">
                <Layers className="size-4 text-[#0b1f4d]" />
                <h2 className="text-sm font-bold text-[#0b1f4d]">Şablon Tasarımı</h2>
              </div>
              <div className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            {/* Birleşik ve Sade Önizleme Araç Çubuğu */}
            <div className="rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Format Seçici */}
                <div className="inline-flex items-center rounded-xl bg-slate-100 p-0.5 text-xs font-semibold text-slate-500">
                  <button
                    type="button"
                    onClick={() => setPdfFormat("booklet")}
                    className={`tp-tab rounded-lg px-3 py-1.5 transition ${
                      pdfFormat === "booklet"
                        ? "bg-[#0b1f4d] text-white"
                        : "hover:text-[#0b1f4d]"
                    }`}
                  >
                    22 Sayfa
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfFormat("summary")}
                    className={`tp-tab rounded-lg px-3 py-1.5 transition ${
                      pdfFormat === "summary"
                        ? "bg-[#0b1f4d] text-white"
                        : "hover:text-[#0b1f4d]"
                    }`}
                  >
                    1 Sayfa Özet
                  </button>
                </div>

                {/* Yakınlaştırma & PDF İndir */}
                <div className="flex items-center gap-2">
                  <div className="hidden sm:inline-flex items-center gap-0.5 rounded-xl bg-slate-100 p-0.5 text-xs font-semibold text-slate-600">
                    <button
                      type="button"
                      disabled={pdfZoom <= ZOOM_LEVELS[0]}
                      onClick={() => {
                        const idx = ZOOM_LEVELS.indexOf(pdfZoom as (typeof ZOOM_LEVELS)[number]);
                        const prev = idx > 0 ? ZOOM_LEVELS[idx - 1] : undefined;
                        if (prev !== undefined) setPdfZoom(prev);
                      }}
                      className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-white hover:text-[#0b1f4d] disabled:opacity-35"
                      title="Uzaklaştır"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-10 text-center text-[11px] font-bold tabular-nums text-slate-700">
                      %{pdfZoom}
                    </span>
                    <button
                      type="button"
                      disabled={pdfZoom >= ZOOM_LEVELS[3]}
                      onClick={() => {
                        const idx = ZOOM_LEVELS.indexOf(pdfZoom as (typeof ZOOM_LEVELS)[number]);
                        const next = idx >= 0 ? ZOOM_LEVELS[idx + 1] : undefined;
                        if (next !== undefined) setPdfZoom(next);
                      }}
                      className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-white hover:text-[#0b1f4d] disabled:opacity-35"
                      title="Yakınlaştır"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportSamplePdf}
                    disabled={isExportingPdf}
                    className="tp-btn tp-btn-primary inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#0b1f4d] px-3 text-xs font-semibold text-white shadow-sm shadow-[#0b1f4d]/20 hover:bg-[#08173d] transition active:scale-95 disabled:opacity-60"
                    title="Mevcut tasarım ve verilerle vektörel PDF çıktısını indir"
                  >
                    {isExportingPdf ? (
                      <Loader2 className="size-3.5 animate-spin text-white" />
                    ) : (
                      <Download className="size-3.5 text-white" />
                    )}
                    <span>Örnek PDF</span>
                  </button>
                </div>
              </div>

              {/* Kitapçık Modunda Açılır Penceresiz Sayfa Gezgini */}
              {pdfFormat === "booklet" && (
                <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pdfPreviewPage <= 1}
                      onClick={() => setPdfPreviewPage((p) => Math.max(1, p - 1))}
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-[#0b1f4d] disabled:cursor-not-allowed disabled:opacity-35"
                      title="Önceki sayfa"
                    >
                      <ChevronLeft className="size-4" />
                    </button>

                    <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {PAGE_TITLES.map((title, idx) => {
                        const pageNum = idx + 1;
                        const active = pdfPreviewPage === pageNum;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setPdfPreviewPage(pageNum)}
                            title={`${pageNum}. ${title}`}
                            className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg px-1.5 text-[11px] font-semibold tabular-nums transition ${
                              active
                                ? "bg-[#0b1f4d] text-white shadow-xs"
                                : "text-slate-500 hover:bg-slate-100 hover:text-[#0b1f4d]"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={pdfPreviewPage >= PAGE_TITLES.length}
                      onClick={() =>
                        setPdfPreviewPage((p) => Math.min(PAGE_TITLES.length, p + 1))
                      }
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-[#0b1f4d] disabled:cursor-not-allowed disabled:opacity-35"
                      title="Sonraki sayfa"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between px-0.5 text-[11px] text-slate-400">
                    <span className="truncate font-medium text-slate-600">
                      {PAGE_TITLES[pdfPreviewPage - 1]}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      Sayfa {pdfPreviewPage} / {PAGE_TITLES.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 6 Şablon Seçici & Dekoratif Yan Motifler */}
            <div className={SOFT_CARD}>
              <div className="mb-2.5 flex items-center justify-between">
                <span className={`${LABEL_CLS} inline-flex items-center gap-1.5`}>
                  <Layers className="size-3.5" /> Şablon Tasarımı (6 Tema)
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  {TEMPLATE_META.find((t) => t.id === (settings.templateId || "klinik-minimal"))?.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {TEMPLATE_META.map((tmpl) => {
                  const isSelected = (settings.templateId || "klinik-minimal") === tmpl.id;

                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleFieldChange("templateId", tmpl.id as TemplateId)}
                      className={`group relative flex flex-col justify-between rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-[#0b1f4d] bg-white shadow-md ring-2 ring-[#0b1f4d]/20"
                          : "border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      {/* Üst Kısım: Mini Wireframe & Rozet */}
                      <div className="flex items-start justify-between gap-1.5">
                        <div
                          className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border overflow-hidden relative shadow-2xs transition-colors"
                          style={{
                            backgroundColor: isSelected ? currentPalette.bgSoft : "#f8fafc",
                            borderColor: isSelected ? currentPalette.primaryHex : "#e2e8f0",
                          }}
                        >
                          {/* Şablona Özel Mini Tel Çerçeve Çizimi */}
                          <div className="relative size-full flex flex-col overflow-hidden">
                            {/* MODERN (Altıgen & Altın Çizgi) */}
                            {tmpl.id === "modern-geometric" && (
                              <div className="size-full flex flex-col bg-[#F8FAFC] relative overflow-hidden">
                                <div className="h-3 w-full bg-[#1E293B] border-b border-[#E5A93C]" />
                                <div className="absolute right-1 top-3.5 size-4 rotate-45 rounded-2xs bg-[#1E293B] border border-[#E5A93C]" />
                                <div className="flex-1 p-1.5 space-y-1">
                                  <div className="h-1 w-2/3 bg-[#1E293B] rounded-2xs" />
                                  <div className="h-1 w-1/2 bg-[#E5A93C]/70 rounded-2xs" />
                                </div>
                                <div className="h-1.5 w-full bg-[#1E293B]" />
                              </div>
                            )}
                            {/* NATURE (Botanik Yaprak, Pembe Çiçek & Çift Çerçeve) */}
                            {tmpl.id === "botanical-serenity" && (
                              <div className="size-full bg-[#FAFBF7] p-1 flex flex-col justify-between border border-[#588157]/60 relative">
                                <div className="flex justify-between items-center">
                                  <div className="size-2 rounded-full bg-[#588157]" />
                                  <div className="size-2 rounded-full bg-[#F4ACB7]" />
                                </div>
                                <div className="space-y-0.5 px-0.5">
                                  <div className="h-1 w-2/3 bg-[#3A5A40]/70 rounded-2xs mx-auto" />
                                  <div className="h-1 w-1/2 bg-[#B5945B]/50 rounded-2xs mx-auto" />
                                </div>
                                <div className="flex justify-between items-center">
                                  <div className="size-1.5 rounded-full bg-[#F4ACB7]" />
                                  <div className="size-2 rounded-full bg-[#3A5A40]" />
                                </div>
                              </div>
                            )}
                            {/* SOFT (Pastel Dalgalar & Bulut) */}
                            {tmpl.id === "liquid-art" && (
                              <div className="size-full bg-[#FBF7F4] flex flex-col justify-between relative overflow-hidden">
                                <div className="h-3 w-full bg-gradient-to-r from-[#EBD5D3] via-[#DDBFC0] to-[#D3DFE0]" />
                                <div className="flex-1 p-1 flex flex-col justify-center space-y-0.5">
                                  <div className="h-1 w-3/4 bg-[#B5838D]/60 rounded-2xs" />
                                  <div className="h-1 w-1/2 bg-[#9DB4B8]/80 rounded-2xs" />
                                </div>
                                <div className="h-2.5 w-full bg-gradient-to-r from-[#D3DFE0] via-[#EBD5D3] to-[#DDBFC0]" />
                              </div>
                            )}
                            {/* PREMİUM (Siyah & Altın V-Kalkan + Krem İç) */}
                            {tmpl.id === "noir-gold" && (
                              <div className="size-full bg-[#F5EFE0] border border-[#D4AF37] flex flex-col justify-between relative overflow-hidden">
                                <div className="h-4 w-full bg-[#141414] border-b-2 border-[#D4AF37] flex items-center justify-center [clip-path:polygon(0_0,100%_0,100%_70%,50%_100%,0_70%)]">
                                  <div className="h-0.5 w-5 bg-[#D4AF37]" />
                                </div>
                                <div className="flex-1 px-1.5 py-0.5 space-y-0.5 flex flex-col justify-center">
                                  <div className="h-1 w-3/4 bg-[#18181B]/80 rounded-2xs" />
                                  <div className="h-1 w-1/2 bg-[#D4AF37] rounded-2xs" />
                                </div>
                                <div className="h-1.5 w-full bg-[#141414] border-t border-[#D4AF37]" />
                              </div>
                            )}
                            {/* TEKNO (Siber Lacivert & Neon Cyan Mikroçip) */}
                            {tmpl.id === "royal-gold" && (
                              <div className="size-full bg-[#051020] p-1 border border-[#00E5FF]/50 flex flex-col items-center justify-center relative overflow-hidden">
                                <div className="w-full h-0.5 bg-[#00E5FF]/40 absolute top-1.5" />
                                <div className="size-5 rounded-xs border border-[#00E5FF] bg-[#081E3A] flex items-center justify-center shadow-[0_0_6px_#00E5FF]">
                                  <div className="size-2 bg-[#00E5FF]/60 rounded-2xs" />
                                </div>
                                <div className="w-full h-0.5 bg-[#00E5FF]/40 absolute bottom-1.5" />
                              </div>
                            )}
                            {/* KLASİK (Orijinal Wise Dental) */}
                            {tmpl.id === "klinik-minimal" && (
                              <div className="relative size-full flex flex-col bg-white">
                                <div className="h-4 w-full flex flex-col items-center justify-center bg-[#0b2938] [clip-path:polygon(0_0,100%_0,100%_65%,0_100%)]">
                                  <div className="h-0.5 w-6 bg-[#E5B94E] rounded-2xs" />
                                </div>
                                <div className="flex-1 p-1 space-y-0.5 flex flex-col justify-around">
                                  <div className="h-1 w-3/4 bg-slate-300 rounded-2xs" />
                                  <div className="h-1 w-1/2 bg-slate-200 rounded-2xs" />
                                </div>
                                <div className="h-2 w-full bg-[#0b2938] [clip-path:polygon(0_70%,100%_0,100%_100%,0_100%)]" />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase ${
                              isSelected
                                ? "bg-[#0b1f4d] text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {tmpl.badge}
                          </span>
                          {isSelected && (
                            <div className="flex size-4 items-center justify-center rounded-full bg-[#0b1f4d] text-white">
                              <Check className="size-2.5" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Alt Kısım: Başlık & Açıklama */}
                      <div className="mt-2.5">
                        <h4
                          className={`text-xs ${
                            isSelected ? "font-bold text-[#0b1f4d]" : "font-semibold text-slate-800"
                          }`}
                        >
                          {tmpl.name}
                        </h4>
                        <p className="mt-0.5 text-[10px] text-slate-500 leading-tight">
                          {tmpl.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dekoratif Yan Motifler Toggle */}
              <div className="mt-3.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 flex items-center justify-between">
                <div className="flex items-start gap-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-800">
                      Dekoratif Yan Motifleri Göster
                    </span>
                    <p className="text-[10.5px] text-slate-500 leading-tight">
                      Çiçek, yaprak, balon veya geometrik filigran gibi tematik SVG motiflerini gösterir.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleFieldChange("showMotifs", !(settings.showMotifs !== false))}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    settings.showMotifs !== false ? "bg-[#0b1f4d]" : "bg-slate-300"
                  }`}
                  aria-pressed={settings.showMotifs !== false}
                >
                  <span
                    className={`pointer-events-none inline-block size-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      settings.showMotifs !== false ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Canlı Önizleme (Sağ Kolon) */}
          <div className="md:col-span-6 md:sticky md:top-2">
            {/* A4 Çalışma Masası (Viewport Container) */}
            <div className="relative rounded-[1.75rem] border border-slate-200/90 bg-slate-100/90 p-4 sm:p-6 overflow-hidden flex flex-col items-center justify-start shadow-inner">
              <div
                className="transition-all duration-200 ease-out flex justify-center w-full"
                style={{
                  height: `calc(297mm * ${pdfZoom / 100} + 16px)`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    transform: `scale(${pdfZoom / 100})`,
                    transformOrigin: "top center",
                    width: "210mm",
                    minHeight: "297mm",
                  }}
                  className="shadow-2xl ring-1 ring-black/5"
                >
                  <div ref={previewRef} className="bg-white">
                    <A4Document data={livePdfData} />
                  </div>
                </div>
              </div>

              {/* Gizli Tüm Sayfalar (Yazdırma & İndirme İçin) */}
              <div style={{ display: "none" }}>
                <div ref={printAllRef}>
                  <A4Document
                    data={{ ...livePdfData, activePage: undefined, format: "booklet" }}
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between w-full text-[10px] text-slate-400 font-medium px-2">
                <span>Vektörel Keskinlik • Türkçe UTF-8 Karakter & Para Birimi Destekli</span>
                <span className="font-mono">1:1 Canlı Eşleşme</span>
              </div>
            </div>
          </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
