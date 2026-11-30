"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Palette,
  UserPlus,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { Mark } from "@/ui/mark";
import {
  A4Document,
  getSamplePdfData,
  type TemplateId,
} from "@/ui/pdf-templates";

const TEMPLATE_OPTIONS: ReadonlyArray<{ id: TemplateId; label: string }> = [
  { id: "klinik-minimal", label: "Klinik Minimal" },
  { id: "modern-geometric", label: "Modern Geometrik" },
  { id: "botanical-serenity", label: "Botanik Huzur" },
  { id: "liquid-art", label: "Akışkan Sanat" },
  { id: "noir-gold", label: "Noir Gold" },
  { id: "royal-gold", label: "Royal Gold" },
];

export function ClassicPdfShowcase() {
  const [templateId, setTemplateId] = useState<TemplateId>("klinik-minimal");
  const [format, setFormat] = useState<"booklet" | "summary">("booklet");
  const [activePage, setActivePage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(72);

  const pdfData = useMemo(
    () =>
      getSamplePdfData({
        locale: "tr",
        currency: "TRY",
        templateId,
        format,
        activePage: format === "booklet" ? activePage : undefined,
        showMotifs: true,
      }),
    [templateId, format, activePage]
  );

  return (
    <div className="min-h-dvh bg-slate-100/80 font-sans text-slate-900">
      {/* Üst Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <Mark className="h-9 w-9" />
              <div>
                <span className="block text-sm font-bold tracking-tight text-slate-900">
                  Treatment+ · Communication Paket
                </span>
                <span className="block text-[11px] font-medium text-slate-500">
                  Canlı PDF Tedavi Planı Şablonu Önizlemesi
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/#packages"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Paketlere Dön</span>
            </Link>
            <Link
              href="/ornekler/ultimate"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/80"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Professional (Web Sitesi) Örneği</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Kayıt Ol</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {/* Kontrol Çubuğu */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Format Seçimi */}
            <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setFormat("booklet")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  format === "booklet"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>23 Sayfalık Kitapçık</span>
              </button>
              <button
                type="button"
                onClick={() => setFormat("summary")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  format === "summary"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>1 Sayfalık Özet</span>
              </button>
            </div>

            {/* Tema Seçimi */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Palette className="h-3.5 w-3.5" />
                Tema:
              </span>
              <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100 p-1">
                {TEMPLATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTemplateId(opt.id)}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      templateId === opt.id
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Yakınlaştırma */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(45, z - 10))}
                aria-label="Uzaklaştır"
                className="cursor-pointer rounded-lg p-1 text-slate-600 transition hover:bg-white hover:text-slate-900"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[3rem] text-center font-mono text-xs font-bold text-slate-700">
                %{zoom}
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(100, z + 10))}
                aria-label="Yakınlaştır"
                className="cursor-pointer rounded-lg p-1 text-slate-600 transition hover:bg-white hover:text-slate-900"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Sayfa Gezinme (Kitapçık Modu) */}
          {format === "booklet" && (
            <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={activePage <= 1}
                onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Önceki</span>
              </button>
              <span className="rounded-xl bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-white">
                Sayfa {activePage} / 23
              </span>
              <button
                type="button"
                disabled={activePage >= 23}
                onClick={() => setActivePage((p) => Math.min(23, p + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Sonraki</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Canlı A4 PDF Şablon Önizleme Alanı */}
        <div className="mt-6 flex flex-col items-center overflow-x-auto rounded-[2rem] border border-slate-200/90 bg-slate-200/70 p-4 shadow-inner sm:p-8">
          <div
            className="flex w-full justify-center transition-all duration-200 ease-out"
            style={{
              height: `calc(297mm * ${zoom / 100} + 24px)`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top center",
                width: "210mm",
                minHeight: "297mm",
              }}
              className="bg-white shadow-2xl ring-1 ring-black/10"
            >
              <A4Document data={pdfData} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
