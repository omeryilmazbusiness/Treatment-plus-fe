"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Globe, UserPlus } from "lucide-react";

import { Mark } from "@/ui/mark";
import { A4Document, getSamplePdfData } from "@/ui/pdf-templates";

export function ClassicPdfShowcase() {
  const pdfData = useMemo(
    () =>
      getSamplePdfData({
        locale: "tr",
        currency: "TRY",
        templateId: "modern-geometric",
        format: "booklet",
        showMotifs: true,
      }),
    []
  );

  return (
    <div className="min-h-dvh bg-slate-200/70 font-sans text-slate-900">
      {/* Üst Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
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

      {/* Doğrudan dikey kaydırılabilir tam PDF önizlemesi */}
      <main className="relative z-0 isolate mx-auto flex w-full justify-center overflow-x-auto px-4 py-8 sm:px-6">
        <div className="w-[210mm] shrink-0 [&_.a4-booklet-container>*]:shadow-2xl [&_.a4-booklet-container>*]:ring-1 [&_.a4-booklet-container>*]:ring-black/10">
          <A4Document data={pdfData} />
        </div>
      </main>
    </div>
  );
}
