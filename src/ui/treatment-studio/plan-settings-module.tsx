"use client";
/* eslint-disable @next/next/no-img-element */

import React from "react";
import {
  Check,
  Coins,
  Globe,
  Layers,
  Lock,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";

import type { ClinicDoctor, Locale } from "@/modules/clinic/domain/clinic";
import { TEMPLATE_META, type TemplateId } from "@/ui/pdf-templates";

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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "H";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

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

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d] text-white shadow-xs">
          <SlidersHorizontal className="size-4" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#0b1f4d]">Belge Ayarları</h2>
          <p className="text-xs text-slate-400">
            Yalnızca bu planın PDF ve web sunumuna yansır
          </p>
        </div>
      </div>

      {isLocked ? (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
          <Lock className="size-3.5 shrink-0" />
          <span>Belge kilitli; düzenlemek için kilidi açın.</span>
        </div>
      ) : null}

      {/* 1. Sorumlu Hekimler */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5">
            <UserCheck className="size-3.5 text-[#0b1f4d]" />
            <span>Sorumlu Hekimler</span>
          </div>
          {selectedDoctors.length > 0 ? (
            <span className="rounded-full bg-[#0b1f4d]/8 px-2 py-0.5 text-[10px] font-bold text-[#0b1f4d]">
              {selectedDoctors.length} seçili
            </span>
          ) : null}
        </div>
        {doctors.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-400">
            Kayıtlı hekim bulunmuyor.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {doctors.map((doc, idx) => {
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
                  className={`inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    active
                      ? "bg-[#0b1f4d] text-white shadow-xs"
                      : "bg-slate-50 text-slate-700 ring-1 ring-slate-900/[0.06] hover:bg-slate-100"
                  }`}
                >
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full text-[9px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.06]"
                    }`}
                  >
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={doc.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      getInitials(doc.name)
                    )}
                  </span>
                  <span className="truncate">{doc.name}</span>
                  {active ? (
                    <Check className="size-3 shrink-0 text-sky-300" strokeWidth={2.6} />
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Belge Dili */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Globe className="size-3.5 text-[#0b1f4d]" />
          <span>Belge Dili</span>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05] sm:grid-cols-4">
          {LOCALE_OPTIONS.map((loc) => (
            <button
              key={loc.code}
              type="button"
              disabled={isLocked}
              onClick={() => onLocaleChange(loc.code)}
              className={`cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                locale === loc.code
                  ? "bg-[#0b1f4d] text-white shadow-xs"
                  : "text-slate-500 hover:text-[#0b1f4d]"
              }`}
            >
              {loc.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Para Birimi */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Coins className="size-3.5 text-[#0b1f4d]" />
          <span>Para Birimi</span>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-900/[0.05]">
          {CURRENCY_OPTIONS.map((cur) => (
            <button
              key={cur.code}
              type="button"
              disabled={isLocked}
              onClick={() => onCurrencyChange(cur.code)}
              className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                currency === cur.code
                  ? "bg-[#0b1f4d] text-white shadow-xs"
                  : "text-slate-500 hover:text-[#0b1f4d]"
              }`}
            >
              {cur.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Tema (Şablon Tasarımı kartları — satırda 3 tema) */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Layers className="size-3.5 text-[#0b1f4d]" />
          <span>Tema</span>
        </div>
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
      </div>
    </aside>
  );
}
