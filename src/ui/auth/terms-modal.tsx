"use client";

import React, { useEffect } from "react";
import { CheckCircle2, FileText, Loader2, ShieldAlert, X } from "lucide-react";

import type { TermsDocument } from "@/app/terms/actions";
import { AUTH_DICT } from "@/ui/i18n/dictionaries/auth";
import { useUiLocale } from "@/ui/i18n/locale-provider";

export interface TermsModalProps {
  readonly open: boolean;
  readonly terms: TermsDocument | null;
  readonly loading?: boolean;
  readonly onClose?: () => void;
  readonly onAccept?: () => void;
  readonly acceptLabel?: string;
}

export function TermsModal({
  open,
  terms,
  loading = false,
  onClose,
  onAccept,
  acceptLabel,
}: TermsModalProps) {
  const { locale } = useUiLocale();
  const dict = AUTH_DICT[locale].termsModal;
  const resolvedAcceptLabel = acceptLabel ?? dict.acceptLabel;
  useEffect(() => {
    if (!open || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-2.5 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl sm:max-h-[86vh] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#172647] text-white shadow-xs">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="terms-modal-title"
                className="text-base font-bold text-slate-900 sm:text-lg"
              >
                {terms?.title ?? dict.fallbackTitle}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {terms && (
                  <>
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                      {dict.versionPrefix} {terms.version}
                    </span>
                    <span>
                      {dict.effectivePrefix} {terms.effective_date}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.closeLabel}
              className="cursor-pointer rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700 sm:p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-xs font-medium">{dict.loading}</span>
            </div>
          ) : !terms ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {dict.loadError}
            </div>
          ) : (
            <>
              <p className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs font-medium text-slate-600">
                {terms.summary}
              </p>

              <div className="space-y-3.5">
                {terms.sections.map((section) => {
                  const isHighlighted =
                    section.id === "intellectual_property_anti_theft" ||
                    section.id === "legal_remedies";
                  return (
                    <section
                      key={section.id}
                      className={
                        isHighlighted
                          ? "rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4"
                          : "rounded-2xl border border-slate-100 bg-white p-4"
                      }
                    >
                      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        {isHighlighted && (
                          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                        )}
                        <span>{section.heading}</span>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                        {section.body}
                      </p>
                    </section>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-6 sm:py-4">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 sm:w-auto"
            >
              {dict.closeLabel}
            </button>
          )}
          {onAccept && terms && (
            <button
              type="button"
              onClick={onAccept}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#172647] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-blue-700 sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{resolvedAcceptLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
