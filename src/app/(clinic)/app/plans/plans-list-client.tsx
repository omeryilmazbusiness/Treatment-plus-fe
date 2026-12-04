"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  FilePlus,
  FileText,
  Filter,
  Pencil,
  Phone,
  PlusCircle,
  Search,
  X,
} from "lucide-react";

import type { ClinicDoctor } from "@/modules/clinic/domain/clinic";
import type { Patient, Plan } from "@/modules/plan/domain/plan";
import { formatMoney, money } from "@/shared/money";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { localeToIntl, useUiLocale } from "@/ui/i18n/locale-provider";
import { PageHeaderPortal } from "../header-context-slot";
import { CreatePlanModal } from "./create-plan-modal";
import { PlanShareModal } from "./plan-share-modal";

interface Props {
  workspaceId: string;
  initialPlans: Plan[];
  initialPatients: Patient[];
  doctors?: ClinicDoctor[];
  currency?: "TRY" | "EUR" | "USD";
  allowsWebPresentation?: boolean;
}

function formatPlanDate(iso?: string, intlLocale = "tr-TR"): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function formatPlanDateNumeric(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  }).format(d);
}

export function PlansListClient({
  workspaceId,
  initialPlans,
  initialPatients,
  doctors = [],
  currency = "TRY",
  allowsWebPresentation = false,
}: Props) {
  const router = useRouter();
  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const intlLocale = localeToIntl(locale);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [showModal, setShowModal] = useState(false);
  const [sharePlan, setSharePlan] = useState<Plan | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "ready" | "draft">(
    "all"
  );

  const plans = initialPlans;

  useEffect(() => {
    setPatients(initialPatients);
  }, [initialPatients]);

  useEffect(() => {
    router.refresh();
  }, [router]);

  const readyCount = useMemo(
    () => plans.filter((p) => p.status?.toLowerCase() !== "draft").length,
    [plans]
  );
  const draftCount = useMemo(
    () => plans.filter((p) => p.status?.toLowerCase() === "draft").length,
    [plans]
  );

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (statusFilter === "ready" && p.status?.toLowerCase() === "draft") {
        return false;
      }
      if (statusFilter === "draft" && p.status?.toLowerCase() !== "draft") {
        return false;
      }
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      const pName = p.patient?.name?.toLowerCase() || "";
      const pTitle = p.title?.toLowerCase() || "";
      const pContact = p.patient?.contact?.toLowerCase() || "";
      return pName.includes(q) || pTitle.includes(q) || pContact.includes(q);
    });
  }, [plans, statusFilter, searchTerm]);

  const openCreate = () => setShowModal(true);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{dict.nav.clinic}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {dict.plans.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreate}
          aria-label={dict.dashboard.newPlan}
          title={dict.dashboard.newPlan}
          className="tp-btn tp-btn-primary inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0b1f4d] text-xs font-semibold text-white shadow-lg shadow-[#0b1f4d]/25 sm:h-11 sm:w-auto sm:gap-2 sm:px-5 sm:text-sm"
        >
          <PlusCircle className="size-5 sm:size-4" strokeWidth={1.9} />
          <span className="hidden sm:inline">{dict.dashboard.newPlan}</span>
        </button>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">

        {/* Soft metrics — icon led, frameless */}
        <div className="grid grid-cols-3 gap-2 px-4 py-3 sm:px-8 sm:py-4">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            aria-pressed={statusFilter === "all"}
            className={`flex cursor-pointer flex-col items-start gap-1 rounded-2xl bg-slate-50/80 px-3 py-2.5 text-left transition sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3 ${
              statusFilter === "all" ? "ring-2 ring-[#0b1f4d] sm:ring-0" : ""
            }`}
          >
            <div className="flex items-center gap-1.5 sm:contents">
              <FileText className="size-4 shrink-0 text-[#0b1f4d] sm:size-5" strokeWidth={1.8} />
              <p className="text-base font-bold leading-tight tabular-nums text-[#0b1f4d] sm:hidden">
                {plans.length}
              </p>
            </div>
            <div className="min-w-0">
              <p className="hidden text-xl font-bold tabular-nums text-[#0b1f4d] sm:block">
                {plans.length}
              </p>
              <p className="text-[11px] font-medium text-slate-400 sm:text-xs">{dict.common.all}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("ready")}
            aria-pressed={statusFilter === "ready"}
            className={`flex cursor-pointer flex-col items-start gap-1 rounded-2xl bg-emerald-50/70 px-3 py-2.5 text-left transition sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3 ${
              statusFilter === "ready" ? "ring-2 ring-emerald-500 sm:ring-0" : ""
            }`}
          >
            <div className="flex items-center gap-1.5 sm:contents">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600 sm:size-5" strokeWidth={1.8} />
              <p className="text-base font-bold leading-tight tabular-nums text-emerald-700 sm:hidden">
                {readyCount}
              </p>
            </div>
            <div className="min-w-0">
              <p className="hidden text-xl font-bold tabular-nums text-emerald-700 sm:block">
                {readyCount}
              </p>
              <p className="text-[11px] font-medium text-emerald-600/70 sm:text-xs">{dict.plans.status.ready}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("draft")}
            aria-pressed={statusFilter === "draft"}
            className={`flex cursor-pointer flex-col items-start gap-1 rounded-2xl bg-amber-50/70 px-3 py-2.5 text-left transition sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3 ${
              statusFilter === "draft" ? "ring-2 ring-amber-500 sm:ring-0" : ""
            }`}
          >
            <div className="flex items-center gap-1.5 sm:contents">
              <Clock className="size-4 shrink-0 text-amber-500 sm:size-5" strokeWidth={1.8} />
              <p className="text-base font-bold leading-tight tabular-nums text-amber-700 sm:hidden">
                {draftCount}
              </p>
            </div>
            <div className="min-w-0">
              <p className="hidden text-xl font-bold tabular-nums text-amber-700 sm:block">
                {draftCount}
              </p>
              <p className="text-[11px] font-medium text-amber-600/70 sm:text-xs">{dict.plans.status.draft}</p>
            </div>
          </button>
        </div>

        <div className="relative h-px bg-slate-100" />

        {/* Search + filter */}
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-8 sm:py-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label={dict.plans.searchPlaceholder}
              placeholder={dict.plans.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`h-11 w-full rounded-2xl bg-slate-50 ps-9 text-xs text-[#0b1f4d] placeholder:text-slate-500 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20 sm:ps-10 sm:pe-9 sm:text-sm sm:placeholder:text-slate-400 ${
                searchTerm ? "pe-8" : "pe-3"
              }`}
            />
            {searchTerm ? (
              <button
                type="button"
                aria-label={dict.common.close}
                onClick={() => setSearchTerm("")}
                className="tp-icon-btn absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="hidden items-center gap-1.5 sm:flex">
            <Filter className="size-4 text-slate-300" strokeWidth={1.8} />
            {(
              [
                { id: "all" as const, label: dict.common.all },
                { id: "ready" as const, label: dict.plans.status.ready },
                { id: "draft" as const, label: dict.plans.status.draft },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`tp-tab inline-flex h-10 flex-1 items-center justify-center rounded-2xl px-3 text-xs font-semibold sm:h-11 sm:flex-none sm:px-4 sm:text-sm ${active
                    ? "bg-[#0b1f4d] text-white"
                    : "bg-slate-50 text-slate-500 hover:text-[#0b1f4d]"
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Soft plan cards */}
        <div className="tp-stagger flex min-h-0 flex-1 flex-col gap-2.5 overflow-x-clip overflow-y-auto px-4 pb-6 sm:px-8">
          {filteredPlans.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16">
              {searchTerm || statusFilter !== "all" ? (
                <Search className="size-12 text-slate-200" strokeWidth={1.4} />
              ) : (
                <FilePlus className="size-12 text-slate-200" strokeWidth={1.4} />
              )}
              {!searchTerm && statusFilter === "all" ? (
                <button
                  type="button"
                  onClick={openCreate}
                  className="tp-btn tp-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-5 py-2.5 text-base font-semibold text-white shadow-md shadow-[#0b1f4d]/25"
                >
                  <PlusCircle className="size-4" strokeWidth={2.2} />
                  {dict.dashboard.newPlan}
                </button>
              ) : null}
            </div>
          ) : (
            filteredPlans.map((p) => {
              const m = money(p.totalsGrand, p.currency);
              const isReady = p.status?.toLowerCase() !== "draft";
              const patientName = p.patient?.name || "—";
              const date = formatPlanDate(p.updatedAt || p.createdAt, intlLocale);
              const numericDate = formatPlanDateNumeric(p.updatedAt || p.createdAt);

              return (
                <div
                  key={p.id}
                  className="tp-card group flex min-w-0 items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.32)] ring-1 ring-slate-900/[0.04] sm:gap-4 sm:px-4 sm:py-3.5"
                >
                  <span
                    className={`hidden size-11 shrink-0 items-center justify-center rounded-xl sm:flex ${isReady
                      ? "bg-emerald-50 text-emerald-500"
                      : "bg-amber-50 text-amber-500"
                      }`}
                  >
                    {isReady ? (
                      <FileText className="size-5" strokeWidth={1.9} />
                    ) : (
                      <Pencil className="size-5" strokeWidth={1.9} />
                    )}
                  </span>

                  <Link href={`/app/plans/${p.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#0b1f4d] sm:text-base">
                      {p.title || "Tedavi Planı"}
                    </p>
                    <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-xs text-slate-400 sm:text-sm">
                      <span className="truncate">{patientName}</span>
                      {p.patient?.contact ? (
                        <span className="hidden items-center gap-1.5 sm:inline-flex">
                          <span className="text-slate-300">·</span>
                          <Phone className="size-3 shrink-0" />
                          <span className="truncate">{p.patient.contact}</span>
                        </span>
                      ) : null}
                      {date ? (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="shrink-0 tabular-nums sm:hidden">{numericDate}</span>
                          <span className="hidden shrink-0 sm:inline">{date}</span>
                        </>
                      ) : null}
                    </p>
                    <p className="mt-1 text-xs font-bold tabular-nums text-[#0b1f4d] sm:hidden">
                      {formatMoney(m).replace(/[,.]00(?=\D*$)/, "")}
                    </p>
                  </Link>

                  <span className="hidden shrink-0 text-lg font-semibold tabular-nums text-[#0b1f4d] sm:block">
                    {formatMoney(m)}
                  </span>

                  <div className="flex shrink-0 items-center gap-1">
                    {isReady ? (
                      <button
                        type="button"
                        onClick={() => setSharePlan(p)}
                        aria-label="Paylaş"
                        title="Paylaş"
                        className="tp-icon-btn flex size-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d] sm:size-9"
                      >
                        <FileText className="size-4" strokeWidth={1.9} />
                      </button>
                    ) : (
                      <Link
                        href={`/app/plans/${p.id}`}
                        aria-label="Düzenle"
                        title="Düzenle"
                        className="tp-icon-btn flex size-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d] sm:size-9"
                      >
                        <Pencil className="size-4" strokeWidth={1.9} />
                      </Link>
                    )}
                    <Link
                      href={`/app/plans/${p.id}`}
                      aria-label="Belgeyi aç"
                      title="Belgeyi aç"
                      className="tp-icon-btn hidden size-9 items-center justify-center rounded-xl text-slate-300 hover:bg-slate-50 hover:text-[#0b1f4d] sm:flex"
                    >
                      <ChevronRight className="size-5 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-[#0b1f4d]" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <CreatePlanModal
        open={showModal}
        onClose={() => setShowModal(false)}
        workspaceId={workspaceId}
        patients={patients}
        doctors={doctors}
        currency={currency}
        onPatientCreated={(patient) =>
          setPatients((prev) =>
            prev.some((p) => p.id === patient.id) ? prev : [patient, ...prev]
          )
        }
      />

      {sharePlan ? (
        <PlanShareModal
          isOpen={Boolean(sharePlan)}
          onClose={() => setSharePlan(null)}
          planId={sharePlan.id}
          planTitle={sharePlan.title}
          patientName={sharePlan.patient?.name || "Kayıtlı Hasta"}
          patientContact={sharePlan.patient?.contact}
          isReady={sharePlan.status !== "draft"}
          allowsWebPresentation={allowsWebPresentation}
        />
      ) : null}
    </div>
  );
}
