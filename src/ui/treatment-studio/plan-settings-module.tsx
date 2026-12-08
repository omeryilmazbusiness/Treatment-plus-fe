"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Coins,
  Globe,
  Layers,
  Lock,
  Search,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";

import type { ClinicDoctor, Locale } from "@/modules/clinic/domain/clinic";
import { TEMPLATE_META, type TemplateId } from "@/ui/pdf-templates";
import { STUDIO_UI_DICT } from "@/ui/i18n/dictionaries/studio-ui";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { normalizeTurkishText } from "./types";

const LOCALE_OPTIONS: { code: Locale; label: string }[] = [
  { code: "tr", label: "Türkçe" },
  { code: "en", label: "English" },
  { code: "ar", label: "Arabic" },
  { code: "ru", label: "Русский" },
];

const CURRENCY_OPTIONS: { code: "TRY" | "EUR" | "USD"; label: string }[] = [
  { code: "TRY", label: "₺ TRY" },
  { code: "EUR", label: "€ EUR" },
  { code: "USD", label: "$ USD" },
];

function getMediaUrl(key?: string | null): string | null {
  if (!key || !key.trim()) return null;
  const trimmed = key.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const cleanKey = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
  return `/api/media/${cleanKey}`;
}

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
        open ? "ring-[#0b1f4d]/15 bg-white shadow-xs" : "ring-slate-900/[0.05] hover:ring-slate-900/[0.1]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition"
      >
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
            open ? "bg-[#0b1f4d] text-white" : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.05]"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-[#0b1f4d]">
          {title}
        </span>
        <span className="max-w-[120px] shrink-0 truncate rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-900/[0.06] sm:max-w-none">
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

export interface PlanSettingsModuleProps {
  doctors: ClinicDoctor[];
  selectedDoctors: ClinicDoctor[];
  onDoctorsChange: (doctors: ClinicDoctor[]) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  templateId: TemplateId;
  onTemplateIdChange: (templateId: TemplateId) => void;
  currency: "TRY" | "EUR" | "USD";
  onCurrencyChange: (currency: "TRY" | "EUR" | "USD") => void;
  isLocked?: boolean;
}

export function PlanSettingsModule({
  doctors,
  selectedDoctors,
  onDoctorsChange,
  locale,
  onLocaleChange,
  templateId,
  onTemplateIdChange,
  currency,
  onCurrencyChange,
  isLocked = false,
}: PlanSettingsModuleProps) {
  const { locale: uiLocale } = useUiLocale();
  const docCopy = STUDIO_UI_DICT[uiLocale].document;
  const [openSection, setOpenSection] = useState<"locale" | "currency" | "theme" | null>(null);
  const [doctorQuery, setDoctorQuery] = useState("");

  const filteredDoctors = useMemo(() => {
    const q = normalizeTurkishText(doctorQuery).trim();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        normalizeTurkishText(d.name || "").includes(q) ||
        normalizeTurkishText(d.title || "").includes(q)
    );
  }, [doctors, doctorQuery]);

  const toggleSection = (key: "locale" | "currency" | "theme") => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const toggleDoctor = (doc: ClinicDoctor) => {
    const key = doc.name.trim().toLowerCase();
    const exists = selectedDoctors.some(
      (d) => d.name.trim().toLowerCase() === key
    );
    if (exists) {
      onDoctorsChange(
        selectedDoctors.filter((d) => d.name.trim().toLowerCase() !== key)
      );
    } else {
      onDoctorsChange([...selectedDoctors, doc]);
    }
  };

  const activeLocaleLabel =
    LOCALE_OPTIONS.find((l) => l.code === locale)?.label ?? locale.toUpperCase();
  const activeCurrencyLabel =
    CURRENCY_OPTIONS.find((c) => c.code === currency)?.label ?? currency;
  const activeTemplateName =
    TEMPLATE_META.find((t) => t.id === (templateId || "klinik-minimal"))?.name ??
    "KLASİK";

  return (
    <section className="mx-auto w-full max-w-[780px] overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)]">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sol sütun: Sorumlu Hekimler (Hekimler sayfasındaki gibi sütun liste + arama) */}
        <aside className="flex flex-col border-b border-slate-100 bg-slate-50/40 p-4 lg:border-b-0 lg:border-r lg:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 px-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {docCopy.responsibleDoctors(doctors.length)}
            </p>
            {selectedDoctors.length > 0 ? (
              <span className="rounded-full bg-[#0b1f4d]/8 px-2 py-0.5 text-[10px] font-bold text-[#0b1f4d]">
                {selectedDoctors.length} seçili
              </span>
            ) : null}
          </div>

          {doctors.length > 0 ? (
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={doctorQuery}
                onChange={(e) => setDoctorQuery(e.target.value)}
                placeholder="Hekim ara…"
                className="h-9 w-full rounded-xl bg-white pl-8 pr-8 text-xs text-[#0b1f4d] outline-hidden placeholder:text-slate-300 ring-1 ring-slate-900/[0.06] focus:ring-[#0b1f4d]/20"
              />
              {doctorQuery ? (
                <button
                  type="button"
                  onClick={() => setDoctorQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                  aria-label="Aramayı temizle"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
          ) : null}

          {doctors.length === 0 ? (
            <p className="rounded-2xl bg-white px-3.5 py-3 text-xs text-slate-400 ring-1 ring-slate-900/[0.05]">
              {docCopy.noDoctors}
            </p>
          ) : filteredDoctors.length === 0 ? (
            <p className="rounded-2xl bg-white px-3.5 py-3 text-center text-xs text-slate-400 ring-1 ring-slate-900/[0.05]">
              Eşleşen hekim bulunamadı.
            </p>
          ) : (
            <div className="tp-scrollbar flex max-h-[260px] flex-col gap-2 overflow-y-auto pr-1.5 lg:max-h-[380px]">
              {filteredDoctors.map((doc, idx) => {
                const isPrimary =
                  doctors[0]?.name.trim().toLowerCase() ===
                  doc.name.trim().toLowerCase();
                const active = selectedDoctors.some(
                  (d) =>
                    d.name.trim().toLowerCase() === doc.name.trim().toLowerCase()
                );
                const photoUrl = getMediaUrl(doc.photoKey);
                return (
                  <button
                    key={`${doc.name}-${idx}`}
                    type="button"
                    disabled={isLocked}
                    aria-pressed={active}
                    onClick={() => toggleDoctor(doc)}
                    className={`group flex w-full shrink-0 cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      active
                        ? "bg-[#0b1f4d] text-white shadow-[0_10px_24px_-14px_rgba(11,31,77,0.55)]"
                        : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.05] hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                        active
                          ? "bg-white/15 ring-1 ring-white/20"
                          : "bg-slate-100 ring-1 ring-slate-900/[0.05]"
                      }`}
                    >
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={doc.name || "Hekim"}
                          className="size-full object-cover"
                        />
                      ) : (
                        <UserCheck
                          className={`size-5 ${active ? "text-white/75" : "text-slate-400"}`}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold">
                          {doc.name.trim() || "Hekim"}
                        </span>
                        {isPrimary ? (
                          <span
                            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              active
                                ? "bg-white/15 text-white"
                                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70"
                            }`}
                          >
                            Ana
                          </span>
                        ) : null}
                      </div>
                      <p
                        className={`mt-0.5 truncate text-xs ${
                          active ? "text-white/70" : "text-slate-400"
                        }`}
                      >
                        {doc.title?.trim() || "Unvan girilmedi"}
                      </p>
                    </div>

                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full transition ${
                        active
                          ? "bg-white/20 text-sky-300"
                          : "border border-slate-200 bg-slate-50 text-transparent"
                      }`}
                    >
                      <Check className="size-3" strokeWidth={2.8} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Sağ sütun: Açılır-kapanır Belge Ayarları (Dil, Para Birimi, Tema) */}
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d] text-white shadow-xs">
              <SlidersHorizontal className="size-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#0b1f4d]">{docCopy.documentSettings}</h2>
              <p className="text-xs text-slate-400">
                {docCopy.documentSettingsHint}
              </p>
            </div>
          </div>

          {isLocked ? (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
              <Lock className="size-3.5 shrink-0" />
              <span>{docCopy.documentLockedHint}</span>
            </div>
          ) : null}

          <div className="space-y-2.5">
            {/* 1. Belge Dili */}
            <CollapsibleSetting
              open={openSection === "locale"}
              icon={Globe}
              title={docCopy.documentLanguage}
              valueLabel={activeLocaleLabel}
              onToggle={() => toggleSection("locale")}
            >
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05] sm:grid-cols-4">
                {LOCALE_OPTIONS.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onLocaleChange(loc.code)}
                    className={`cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      locale === loc.code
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
              title={docCopy.currency}
              valueLabel={activeCurrencyLabel}
              onToggle={() => toggleSection("currency")}
            >
              <div className="flex gap-1.5 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05]">
                {CURRENCY_OPTIONS.map((cur) => (
                  <button
                    key={cur.code}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onCurrencyChange(cur.code)}
                    className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currency === cur.code
                        ? "bg-[#0b1f4d] text-white shadow-xs"
                        : "text-slate-500 hover:text-[#0b1f4d]"
                    }`}
                  >
                    {cur.label}
                  </button>
                ))}
              </div>
            </CollapsibleSetting>

            {/* 3. Tema */}
            <CollapsibleSetting
              open={openSection === "theme"}
              icon={Layers}
              title={docCopy.theme}
              valueLabel={activeTemplateName}
              onToggle={() => toggleSection("theme")}
            >
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {TEMPLATE_META.map((tmpl) => {
                  const isSelected = (templateId || "klinik-minimal") === tmpl.id;
                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      disabled={isLocked}
                      onClick={() => onTemplateIdChange(tmpl.id as TemplateId)}
                      className={`group relative flex cursor-pointer flex-col rounded-2xl border p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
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
                          isSelected ? "font-bold text-[#0b1f4d]" : "font-semibold text-slate-700"
                        }`}
                      >
                        {tmpl.name}
                      </h4>
                    </button>
                  );
                })}
              </div>
            </CollapsibleSetting>
          </div>
        </div>
      </div>
    </section>
  );
}
