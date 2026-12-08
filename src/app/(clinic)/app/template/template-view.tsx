"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import {
  Check,
  ChevronDown,
  Coins,
  Eye,
  FileCheck2,
  FileText,
  Globe,
  Layers,
  X,
} from "lucide-react";

import type { ClinicSettings, Locale } from "@/modules/clinic/domain/clinic";
import type { Currency } from "@/shared/money";
import {
  A4Document,
  SAMPLE_TREATMENT_ITEMS,
  SAMPLE_TREATMENT_ITEMS_AR,
  SAMPLE_TREATMENT_ITEMS_EN,
  SAMPLE_TREATMENT_ITEMS_RU,
  TEMPLATE_META,
  type PdfPlanData,
  type TemplateId,
} from "@/ui/pdf-templates";

import { CURRENCY_SYMBOLS, getMediaUrl } from "../_ui/clinic-shared";
import { FIELD_CLS, LABEL_CLS, SOFT_CARD } from "../_ui/stepped-page";

const LOCALE_OPTIONS: { code: Locale; label: string }[] = [
  { code: "tr", label: "Türkçe" },
  { code: "en", label: "English" },
  { code: "ar", label: "Arabic" },
  { code: "ru", label: "Русский" },
];

function CollapsibleSetting({
  open,
  icon: Icon,
  title,
  valueLabel,
  onToggle,
  children,
}: {
  open: boolean;
  icon: typeof Globe;
  title: string;
  valueLabel: string;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl bg-slate-50/70 ring-1 transition ${
        open
          ? "bg-white ring-[#0b1f4d]/15 shadow-xs"
          : "ring-slate-900/[0.05] hover:ring-slate-900/[0.1]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition"
      >
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
            open
              ? "bg-[#0b1f4d] text-white"
              : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.05]"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-[#0b1f4d]">
          {title}
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-900/[0.06]">
          {valueLabel}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-slate-400 transition duration-200 ${
            open ? "rotate-180 text-[#0b1f4d]" : ""
          }`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100 px-4 pb-4 pt-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface TemplatePanelProps {
  settings: ClinicSettings;
  onFieldChange: <K extends keyof ClinicSettings>(
    field: K,
    val: ClinicSettings[K]
  ) => void;
  userEmail?: string;
}

const TEMPLATE_UI_COPY: Record<
  Locale,
  {
    docLanguage: string;
    currency: string;
    theme: string;
    previewPdf: string;
    textsTitle: string;
    welcomeTab: string;
    legalTab: string;
    welcomeLabel: string;
    legalLabel: string;
    previewTitle: string;
  }
> = {
  tr: {
    docLanguage: "Belge Dili",
    currency: "Para Birimi",
    theme: "Tema",
    previewPdf: "Örnek PDF'i Gör",
    textsTitle: "Yazılar",
    welcomeTab: "Karşılama",
    legalTab: "Yasal",
    welcomeLabel: "Hasta karşılama metni",
    legalLabel: "Yasal uyarı metni",
    previewTitle: "Örnek PDF Önizlemesi",
  },
  en: {
    docLanguage: "Document Language",
    currency: "Currency",
    theme: "Theme",
    previewPdf: "Preview Sample PDF",
    textsTitle: "Texts",
    welcomeTab: "Welcome",
    legalTab: "Legal",
    welcomeLabel: "Patient welcome message",
    legalLabel: "Legal notice text",
    previewTitle: "Sample PDF Preview",
  },
  ru: {
    docLanguage: "Язык документа",
    currency: "Валюта",
    theme: "Тема",
    previewPdf: "Посмотреть образец PDF",
    textsTitle: "Тексты",
    welcomeTab: "Приветствие",
    legalTab: "Юридический",
    welcomeLabel: "Приветственное письмо пациенту",
    legalLabel: "Юридическое уведомление",
    previewTitle: "Предпросмотр образца PDF",
  },
  ar: {
    docLanguage: "لغة المستند",
    currency: "العملة",
    theme: "السمة",
    previewPdf: "معاينة نموذج PDF",
    textsTitle: "النصوص",
    welcomeTab: "الترحيب",
    legalTab: "قانوني",
    welcomeLabel: "رسالة الترحيب بالمريض",
    legalLabel: "النص القانوني",
    previewTitle: "معاينة نموذج PDF",
  },
};

export function TemplatePanel({
  settings,
  onFieldChange,
  userEmail = "",
}: TemplatePanelProps) {
  const { locale: uiLocale } = useUiLocale();
  const tc = TEMPLATE_UI_COPY[uiLocale] ?? TEMPLATE_UI_COPY.tr;
  const [pdfTextTab, setPdfTextTab] = useState<"welcome" | "legal">("welcome");
  const [openSection, setOpenSection] = useState<
    "locale" | "currency" | "theme" | null
  >(null);
  const [samplePdfOpen, setSamplePdfOpen] = useState(false);

  const toggleSection = (key: "locale" | "currency" | "theme") => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  useEffect(() => {
    if (!samplePdfOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSamplePdfOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [samplePdfOpen]);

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
      format: "booklet",
      items,
      grandTotal,
      shareUrl: "/p/demo-preview",
      simulationUrl: "/viz/demo-preview",
    };
  }, [settings, userEmail]);

  const activeLocaleLabel =
    LOCALE_OPTIONS.find((l) => l.code === settings.locale)?.label ??
    (settings.locale || "tr").toUpperCase();
  const activeCurrencyLabel = `${CURRENCY_SYMBOLS[settings.currency] || ""} ${settings.currency}`;
  const activeTemplateName =
    TEMPLATE_META.find(
      (t) => t.id === (settings.templateId || "klinik-minimal")
    )?.name ?? "KLASİK";

  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Sol sütun: Dil, Para Birimi, Tema (açılır-kapanır paneller) + Örnek PDF'i Gör */}
        <div className="space-y-3 lg:col-span-5">
          {/* 1. Belge Dili */}
          <CollapsibleSetting
            open={openSection === "locale"}
            icon={Globe}
            title={tc.docLanguage}
            valueLabel={activeLocaleLabel}
            onToggle={() => toggleSection("locale")}
          >
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05] sm:grid-cols-4">
              {LOCALE_OPTIONS.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => onFieldChange("locale", loc.code)}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    settings.locale === loc.code
                      ? "bg-[#0b1f4d] text-white shadow-xs"
                      : "text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </CollapsibleSetting>

          {/* 2. Para Birimi */}
          <CollapsibleSetting
            open={openSection === "currency"}
            icon={Coins}
            title={tc.currency}
            valueLabel={activeCurrencyLabel}
            onToggle={() => toggleSection("currency")}
          >
            <div className="flex gap-1.5 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05]">
              {(["TRY", "EUR", "USD"] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => onFieldChange("currency", cur)}
                  className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-semibold transition ${
                    settings.currency === cur
                      ? "bg-[#0b1f4d] text-white shadow-xs"
                      : "text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  {CURRENCY_SYMBOLS[cur]} {cur}
                </button>
              ))}
            </div>
          </CollapsibleSetting>

          {/* 3. Tema */}
          <CollapsibleSetting
            open={openSection === "theme"}
            icon={Layers}
            title={tc.theme}
            valueLabel={activeTemplateName}
            onToggle={() => toggleSection("theme")}
          >
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {TEMPLATE_META.map((tmpl) => {
                const isSelected =
                  (settings.templateId || "klinik-minimal") === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() =>
                      onFieldChange("templateId", tmpl.id as TemplateId)
                    }
                    className={`group relative flex cursor-pointer flex-col rounded-2xl border p-2 text-left transition ${
                      isSelected
                        ? "border-[#0b1f4d] bg-white shadow-sm ring-2 ring-[#0b1f4d]/20"
                        : "border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div
                      className={`relative flex h-16 w-full items-center justify-center overflow-hidden rounded-xl border shadow-2xs ${
                        isSelected ? "border-[#0b1f4d]" : "border-slate-200"
                      }`}
                    >
                      <div className="relative flex size-full flex-col overflow-hidden">
                        {tmpl.id === "modern-geometric" && (
                          <div className="relative flex size-full flex-col overflow-hidden bg-[#F8FAFC]">
                            <div className="h-3.5 w-full border-b border-[#E5A93C] bg-[#1E293B]" />
                            <div className="absolute right-1.5 top-4 size-4 rotate-45 rounded-2xs border border-[#E5A93C] bg-[#1E293B]" />
                            <div className="flex-1 space-y-1 p-1.5">
                              <div className="h-1.5 w-2/3 rounded-2xs bg-[#1E293B]" />
                              <div className="h-1 w-1/2 rounded-2xs bg-[#E5A93C]/70" />
                            </div>
                            <div className="h-1.5 w-full bg-[#1E293B]" />
                          </div>
                        )}
                        {tmpl.id === "botanical-serenity" && (
                          <div className="relative flex size-full flex-col justify-between border border-[#588157]/60 bg-[#FAFBF7] p-1.5">
                            <div className="flex items-center justify-between">
                              <div className="size-2.5 rounded-full bg-[#588157]" />
                              <div className="size-2.5 rounded-full bg-[#F4ACB7]" />
                            </div>
                            <div className="space-y-1">
                              <div className="mx-auto h-1.5 w-2/3 rounded-2xs bg-[#3A5A40]/70" />
                              <div className="mx-auto h-1 w-1/2 rounded-2xs bg-[#B5945B]/50" />
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="size-2 rounded-full bg-[#F4ACB7]" />
                              <div className="size-2.5 rounded-full bg-[#3A5A40]" />
                            </div>
                          </div>
                        )}
                        {tmpl.id === "liquid-art" && (
                          <div className="relative flex size-full flex-col justify-between overflow-hidden bg-[#FBF7F4]">
                            <div className="h-4 w-full bg-gradient-to-r from-[#EBD5D3] via-[#DDBFC0] to-[#D3DFE0]" />
                            <div className="flex flex-1 flex-col justify-center space-y-1 p-1.5">
                              <div className="h-1.5 w-3/4 rounded-2xs bg-[#B5838D]/60" />
                              <div className="h-1 w-1/2 rounded-2xs bg-[#9DB4B8]/80" />
                            </div>
                            <div className="h-3 w-full bg-gradient-to-r from-[#D3DFE0] via-[#EBD5D3] to-[#DDBFC0]" />
                          </div>
                        )}
                        {tmpl.id === "noir-gold" && (
                          <div className="relative flex size-full flex-col justify-between overflow-hidden border border-[#D4AF37] bg-[#F5EFE0]">
                            <div className="flex h-4.5 w-full items-center justify-center border-b border-[#D4AF37] bg-[#141414] [clip-path:polygon(0_0,100%_0,100%_70%,50%_100%,0_70%)]">
                              <div className="h-0.5 w-6 bg-[#D4AF37]" />
                            </div>
                            <div className="flex flex-1 flex-col justify-center space-y-1 px-1.5">
                              <div className="h-1.5 w-3/4 rounded-2xs bg-[#18181B]/80" />
                              <div className="h-1 w-1/2 rounded-2xs bg-[#D4AF37]" />
                            </div>
                            <div className="h-1.5 w-full border-t border-[#D4AF37] bg-[#141414]" />
                          </div>
                        )}
                        {tmpl.id === "royal-gold" && (
                          <div className="relative flex size-full flex-col items-center justify-center overflow-hidden border border-[#00E5FF]/50 bg-[#051020] p-1.5">
                            <div className="absolute top-1.5 h-0.5 w-full bg-[#00E5FF]/40" />
                            <div className="flex size-6 items-center justify-center rounded-xs border border-[#00E5FF] bg-[#081E3A] shadow-[0_0_8px_#00E5FF]">
                              <div className="size-2.5 rounded-2xs bg-[#00E5FF]/60" />
                            </div>
                            <div className="absolute bottom-1.5 h-0.5 w-full bg-[#00E5FF]/40" />
                          </div>
                        )}
                        {tmpl.id === "klinik-minimal" && (
                          <div className="relative flex size-full flex-col bg-white">
                            <div className="flex h-4.5 w-full flex-col items-center justify-center bg-[#0b2938] [clip-path:polygon(0_0,100%_0,100%_65%,0_100%)]">
                              <div className="h-0.5 w-7 rounded-2xs bg-[#E5B94E]" />
                            </div>
                            <div className="flex flex-1 flex-col justify-around space-y-1 p-1.5">
                              <div className="h-1.5 w-3/4 rounded-2xs bg-slate-300" />
                              <div className="h-1 w-1/2 rounded-2xs bg-slate-200" />
                            </div>
                            <div className="h-2.5 w-full bg-[#0b2938] [clip-path:polygon(0_70%,100%_0,100%_100%,0_100%)]" />
                          </div>
                        )}
                      </div>

                      {isSelected ? (
                        <span className="absolute right-1.5 top-1.5 flex size-4.5 items-center justify-center rounded-full bg-[#0b1f4d] text-white shadow-xs ring-2 ring-white">
                          <Check className="size-2.5" strokeWidth={2.8} />
                        </span>
                      ) : null}
                    </div>

                    <h4
                      className={`mt-2 truncate text-center text-xs ${
                        isSelected
                          ? "font-bold text-[#0b1f4d]"
                          : "font-semibold text-slate-700"
                      }`}
                    >
                      {tmpl.name}
                    </h4>
                  </button>
                );
              })}
            </div>
          </CollapsibleSetting>

          <button
            type="button"
            onClick={() => setSamplePdfOpen(true)}
            className="tp-btn inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0b1f4d] text-sm font-semibold text-white shadow-md shadow-[#0b1f4d]/20 transition hover:bg-[#08173d]"
          >
            <Eye className="size-4" />
            <span>{tc.previewPdf}</span>
          </button>
        </div>

        {/* Sağ sütun: Yazılar */}
        <div className="flex flex-col lg:col-span-7">
          <div className={`${SOFT_CARD} flex flex-1 flex-col`}>
            <div className="mb-3 flex items-center gap-2">
              <FileText className="size-4 text-[#0b1f4d]" />
              <h2 className="text-sm font-bold text-[#0b1f4d]">{tc.textsTitle}</h2>
            </div>
            <div className="flex rounded-2xl bg-white p-1 ring-1 ring-slate-900/[0.05]">
              {(
                [
                  { id: "welcome" as const, label: tc.welcomeTab, icon: FileText },
                  { id: "legal" as const, label: tc.legalTab, icon: FileCheck2 },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPdfTextTab(t.id)}
                  className={`tp-tab flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold ${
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
              {pdfTextTab === "welcome" ? tc.welcomeLabel : tc.legalLabel}
            </label>
            <textarea
              rows={8}
              value={
                pdfTextTab === "welcome" ? settings.welcomeBody : settings.legal
              }
              onChange={(e) =>
                onFieldChange(
                  pdfTextTab === "welcome" ? "welcomeBody" : "legal",
                  e.target.value
                )
              }
              placeholder={
                pdfTextTab === "welcome" ? tc.welcomeLabel : tc.legalLabel
              }
              className={`${FIELD_CLS} min-h-[200px] flex-1 resize-y`}
            />
          </div>
        </div>
      </div>

      {/* Örnek PDF Önizleme Penceresi (body portal — tam ekran, üst çubuk çakışması yok) */}
      {samplePdfOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[100] flex flex-col bg-slate-200">
              <div className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d] text-white">
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0b1f4d]">
                      {tc.previewTitle}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {activeTemplateName} · {activeLocaleLabel} · {activeCurrencyLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSamplePdfOpen(false)}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-[#0b1f4d]"
                  aria-label="Kapat"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="relative z-0 isolate flex-1 overflow-auto px-2 py-4 sm:px-6 sm:py-8">
                <div className="mx-auto w-[210mm] md:max-w-full [&_.a4-booklet-container>*]:shadow-2xl [&_.a4-booklet-container>*]:ring-1 [&_.a4-booklet-container>*]:ring-black/10">
                  <A4Document data={livePdfData} />
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
