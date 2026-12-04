"use client";

import type { LucideIcon } from "lucide-react";
import { Check, Loader2, Save } from "lucide-react";
import type { ReactNode } from "react";

import { PageHeaderPortal } from "../header-context-slot";

export type SteppedItem<T extends string> = {
  id: T;
  label: string;
  icon: LucideIcon;
};

export const FIELD_CLS =
  "mt-1.5 w-full rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20";

export const LABEL_CLS = "block text-xs font-semibold text-slate-500";

export const SOFT_CARD =
  "rounded-[1.75rem] bg-slate-50/70 p-5 ring-1 ring-slate-900/[0.04] sm:p-6";

type SteppedPageProps<T extends string> = {
  eyebrow: string;
  title: string;
  steps: SteppedItem<T>[];
  active: T;
  onStepChange: (id: T) => void;
  saveLabel?: string;
  onSave?: () => void;
  canSave?: boolean;
  saving?: boolean;
  status?: { type: "success" | "error"; message: string } | null;
  headerExtra?: ReactNode;
  children: ReactNode;
};

export function SteppedPage<T extends string>({
  eyebrow,
  title,
  steps,
  active,
  onStepChange,
  saveLabel = "Kaydet",
  onSave,
  canSave = false,
  saving = false,
  status,
  headerExtra,
  children,
}: SteppedPageProps<T>) {
  const stepIndex = Math.max(0, steps.findIndex((s) => s.id === active));

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{eyebrow}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {saving && !onSave ? (
            <div className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100/80 px-3 text-xs font-semibold text-slate-500">
              <Loader2 className="size-3.5 animate-spin" />
              <span>Kaydediliyor…</span>
            </div>
          ) : status ? (
            <div
              className={`inline-flex h-9 max-w-[160px] items-center gap-1.5 truncate rounded-xl px-3 text-xs font-semibold sm:max-w-[260px] ${
                status.type === "success"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200/80"
              }`}
            >
              <span className="truncate">{status.message}</span>
            </div>
          ) : null}
          {headerExtra}
          {onSave ? (
            <button
              type="button"
              onClick={onSave}
              disabled={!canSave || saving}
              aria-label={saveLabel}
              title={saveLabel}
              className={`tp-btn inline-flex size-10 items-center justify-center rounded-xl text-xs font-semibold sm:h-10 sm:w-auto sm:gap-2 sm:px-5 sm:text-sm ${!canSave || saving
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : "tp-btn-primary bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/25"
                }`}
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              <span className="hidden sm:inline">{saveLabel}</span>
            </button>
          ) : null}
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">

        <div className="relative px-4 pt-3 sm:px-8 sm:pt-4">
          <div className="mb-3 h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0b1f4d] transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
          <div
            role="tablist"
            aria-label="Adımlar"
            className="no-scrollbar flex gap-1 overflow-x-auto pb-1"
          >
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = active === step.id;
              const done = i < stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onStepChange(step.id)}
                  className={`tp-tab group inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-semibold sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-sm ${isActive
                    ? "bg-[#0b1f4d] text-white shadow-[0_10px_28px_-14px_rgba(11,31,77,0.45)]"
                    : done
                      ? "bg-slate-50 text-[#0b1f4d] ring-1 ring-slate-900/[0.04]"
                      : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                    }`}
                >
                  <span
                    className={`hidden size-7 items-center justify-center rounded-xl text-xs font-bold tabular-nums sm:flex ${isActive
                      ? "bg-white/15 text-white"
                      : done
                        ? "bg-[#0b1f4d]/10 text-[#0b1f4d]"
                        : "bg-slate-100 text-slate-400"
                      }`}
                  >
                    {done && !isActive ? (
                      <Check className="size-3.5" strokeWidth={2.6} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <Icon className="size-4 opacity-80" strokeWidth={1.9} />
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative mt-3 h-px bg-slate-100" />

        <div
          key={active}
          className="tp-panel-enter flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto px-4 py-4 sm:px-8 sm:py-6 lg:py-5"
        >
          {children}
        </div>
      </section>
    </div>
  );
}
