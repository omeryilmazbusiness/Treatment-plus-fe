"use client";

import { AlertCircle, X } from "lucide-react";
import { useEffect } from "react";

type Props = {
  open: boolean;
  title?: string;
  message: string;
  onClose: () => void;
};

/** Basit uyarı modalı — dosya boyutu vb. önceden uyarı için. */
export function AlertPopup({
  open,
  title = "Uyarı",
  message,
  onClose,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Kapat"
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-popup-title"
        aria-describedby="alert-popup-desc"
        className="relative z-10 w-full max-w-sm rounded-[1.5rem] bg-white p-5 shadow-[0_24px_64px_-24px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/10"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <AlertCircle className="size-5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2
              id="alert-popup-title"
              className="text-[15px] font-bold tracking-tight text-[#0b1f4d]"
            >
              {title}
            </h2>
            <p
              id="alert-popup-desc"
              className="mt-1.5 text-sm leading-relaxed text-slate-600"
            >
              {message}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Kapat"
          >
            <X className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="tp-btn mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#0b1f4d] text-sm font-semibold text-white"
        >
          Anladım
        </button>
      </div>
    </div>
  );
}
