"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";

import { Mark } from "@/ui/mark";

export default function AppError({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[AppError]", error);
    }
  }, [error]);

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
          Treatment Plus
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#172647] sm:text-[26px]">
          Bir şeyler ters gitti
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Sayfa görüntülenirken beklenmeyen bir sorun oluştu. Tekrar deneyerek
          veya ana sayfaya dönerek devam edebilirsiniz.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#172647] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#223663] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Home className="size-4" aria-hidden="true" />
            Ana Sayfa
          </Link>
        </div>

        {error.digest ? (
          <p className="mt-6 font-mono text-[11px] text-slate-400">
            Referans: {error.digest}
          </p>
        ) : null}
      </section>
    </main>
  );
}
