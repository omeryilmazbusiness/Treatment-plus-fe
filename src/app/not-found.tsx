import Link from "next/link";
import { Home } from "lucide-react";

import { Mark } from "@/ui/mark";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f6f8fc] px-4 py-12 font-landing text-[#1d1d1f]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(79,111,220,0.12),transparent_70%)]"
      />
      <section className="relative w-full max-w-md rounded-[2rem] bg-white/95 p-8 text-center shadow-[0_24px_60px_-24px_rgba(23,38,71,0.18)] ring-1 ring-slate-200/80 backdrop-blur sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl shadow-sm">
          <Mark framed className="size-14" />
        </div>

        <p className="mt-6 text-[11px] font-semibold tracking-[0.18em] text-blue-600 uppercase">
          404 · Sayfa Bulunamadı
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#172647] sm:text-[26px]">
          Aradığınız sayfa burada değil
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Bağlantı değişmiş veya süresi dolmuş olabilir. Ana sayfaya dönerek
          devam edebilirsiniz.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#172647] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#223663] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Home className="size-4" aria-hidden="true" />
            Ana Sayfaya Dön
          </Link>
        </div>
      </section>
    </main>
  );
}
