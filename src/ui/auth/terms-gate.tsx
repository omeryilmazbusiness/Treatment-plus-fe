"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, FileText, Loader2, LogOut, ShieldAlert } from "lucide-react";

import { logoutClinicAction } from "@/app/login/actions";
import {
  acceptCurrentTermsAction,
  type TermsDocument,
} from "@/app/terms/actions";
import { isLocale } from "@/shared/locale";
import { AUTH_DICT } from "@/ui/i18n/dictionaries/auth";
import { useUiLocale } from "@/ui/i18n/locale-provider";

export interface TermsGateModalProps {
  readonly terms: TermsDocument;
}

export function TermsGateModal({ terms }: TermsGateModalProps) {
  const router = useRouter();
  const { locale } = useUiLocale();
  const dict = AUTH_DICT[locale].termsGate;
  const common = AUTH_DICT[locale].common;
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (accepted) return null;

  const handleAccept = () => {
    if (!checked) {
      setError(dict.errorUnchecked);
      return;
    }
    setError(null);
    startTransition(async () => {
      const targetLocale = isLocale(terms.locale) ? terms.locale : locale;
      const res = await acceptCurrentTermsAction(terms.version, targetLocale);
      if (!res.success) {
        setError(res.error ?? dict.errorGeneric);
        return;
      }
      setAccepted(true);
      router.refresh();
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-2.5 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-gate-title"
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-3xl">
        {/* Header */}
        <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#172647] text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                {dict.badgePrefix} {terms.version}
              </span>
              <h2
                id="terms-gate-title"
                className="mt-1 text-base font-bold text-slate-900 sm:text-lg"
              >
                {terms.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {dict.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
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

        {/* Footer */}
        <div className="space-y-3 border-t border-slate-100 bg-slate-50/80 px-4 py-3.5 sm:px-6 sm:py-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => {
                setChecked(e.target.checked);
                if (error) setError(null);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-[#172647] focus:ring-blue-600"
            />
            <span className="leading-relaxed">
              {dict.checkboxPrefix}
              <strong>{terms.title}</strong> ({terms.version}) {dict.checkboxSuffix}
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
            <form action={logoutClinicAction} className="w-full sm:w-auto">
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:w-auto"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{common.logout}</span>
              </button>
            </form>

            <button
              type="button"
              disabled={!checked || isPending}
              onClick={handleAccept}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#172647] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{dict.submitting}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{dict.submit}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
