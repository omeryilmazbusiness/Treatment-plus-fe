import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, UserPlus } from "lucide-react";

import { PatientPresentationClient } from "@/app/(patient)/p/[token]/patient-presentation-client";
import { Mark } from "@/ui/mark";
import { SAMPLE_ULTIMATE_PLAN } from "./sample-ultimate-data";

export const metadata: Metadata = {
  title: "Örnek Tedavi Planı · Profesyonel Sunum",
  description:
    "Treatment+ profesyonel tedavi sunumu örneği: 3D tedavi filmi, seans planı ve fiyatlandırmayla hastaya özel web sayfası.",
  alternates: { canonical: "/ornekler/ultimate" },
};

export default function UltimateShowcasePage() {
  return (
    <div className="min-h-dvh bg-slate-50 font-sans">
      {/* Örnek Modu Üst Çubuğu */}
      <header className="relative z-40 border-b border-slate-200/90 bg-slate-950/95 text-white backdrop-blur-md md:sticky md:top-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark framed className="h-8 w-8 ring-1 ring-white/15" />
            <div>
              <span className="block text-sm font-bold tracking-tight text-white">
                Treatment+ · Professional Paket
              </span>
              <span className="block text-[11px] font-medium text-sky-300">
                Canlı Hastaya Özel Web Sitesi Örneği
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-2.5">
            <Link
              href="/#packages"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Paketlere Dön</span>
            </Link>
            <Link
              href="/ornekler/classic"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-3.5"
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="sm:hidden">PDF Örneği</span>
              <span className="hidden sm:inline">Communication (PDF Şablonu)</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Kayıt Ol</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Sistemdeki Gerçek Hasta Sunum Web Sitesi */}
      <PatientPresentationClient data={SAMPLE_ULTIMATE_PLAN} token="" />
    </div>
  );
}
