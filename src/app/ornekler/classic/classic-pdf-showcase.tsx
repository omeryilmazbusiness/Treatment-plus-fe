"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Globe, UserPlus } from "lucide-react";

import { Mark } from "@/ui/mark";
import { A4Document, getSamplePdfData } from "@/ui/pdf-templates";

const A4_WIDTH_PX = 794; // 210mm at 96dpi

export function ClassicPdfShowcase() {
  const mainRef = useRef<HTMLElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [docHeight, setDocHeight] = useState<number | null>(null);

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

  useEffect(() => {
    const mainEl = mainRef.current;
    const docEl = docRef.current;
    if (!mainEl || !docEl) return;

    const updateScale = () => {
      const style = window.getComputedStyle(mainEl);
      const padX =
        (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0);
      const available = Math.max(240, mainEl.clientWidth - padX);
      const nextScale = available < A4_WIDTH_PX ? available / A4_WIDTH_PX : 1;
      setScale(nextScale);
      setDocHeight(docEl.scrollHeight || null);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(mainEl);
    ro.observe(docEl);
    return () => ro.disconnect();
  }, []);

  const isScaled = scale < 0.999;

  return (
    <div className="min-h-dvh bg-slate-200/70 font-sans text-slate-900">
      {/* Üst Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <Mark className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
              <div className="min-w-0">
                <span className="block truncate text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
                  Treatment+ · Communication Paket
                </span>
                <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                  Canlı PDF Tedavi Planı Şablonu Önizlemesi
                </span>
              </div>
            </Link>
          </div>

          <div className="flex w-full items-center gap-1.5 sm:w-auto sm:gap-2.5">
            <Link
              href="/#packages"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 sm:px-3 sm:py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Paketlere Dön</span>
            </Link>
            <Link
              href="/ornekler/ultimate"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/80 sm:flex-none sm:px-3.5 sm:py-2"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">Web Örneği</span>
              <span className="hidden sm:inline">Professional (Web Sitesi) Örneği</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <Link
              href="/register"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-600 sm:px-4 sm:py-2"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Kayıt Ol</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Doğrudan dikey kaydırılabilir tam PDF önizlemesi */}
      <main
        ref={mainRef}
        className="relative z-0 isolate mx-auto flex w-full justify-center overflow-x-hidden px-3 py-4 sm:px-6 sm:py-8"
      >
        <div
          style={
            isScaled
              ? {
                  width: Math.ceil(A4_WIDTH_PX * scale),
                  height: docHeight ? Math.ceil(docHeight * scale) : undefined,
                }
              : undefined
          }
          className="relative shrink-0 overflow-hidden"
        >
          <div
            ref={docRef}
            style={
              isScaled
                ? {
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                  }
                : undefined
            }
            className="w-[210mm] shrink-0 [&_.a4-booklet-container>*]:shadow-2xl [&_.a4-booklet-container>*]:ring-1 [&_.a4-booklet-container>*]:ring-black/10"
          >
            <A4Document data={pdfData} />
          </div>
        </div>
      </main>
    </div>
  );
}
