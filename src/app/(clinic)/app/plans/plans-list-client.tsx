"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  FilePlus,
  FileText,
  Filter,
  Pencil,
  Phone,
  PlusCircle,
  Search,
  X,
} from "lucide-react";

import type { Patient, Plan } from "@/modules/plan/domain/plan";
import { formatMoney, money } from "@/shared/money";
import { CreatePlanModal } from "./create-plan-modal";
import { PlanShareModal } from "./plan-share-modal";

interface Props {
  workspaceId: string;
  initialPlans: Plan[];
  initialPatients: Patient[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "H";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

function formatPlanDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  }).format(d);
}

export function PlansListClient({
  workspaceId,
  initialPlans,
  initialPatients,
}: Props) {
  const router = useRouter();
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
      <section className="relative flex flex-1 flex-col overflow-hidden rounded-[2.25rem] border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] lg:min-h-0">
        {/* Header */}
        <div className="relative flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:py-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-400">Klinik</p>
            <h1 className="truncate text-3xl font-bold tracking-tight text-[#0b1f4d] lg:text-[1.75rem]">
              Tedavi Planları
            </h1>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="tp-btn tp-btn-primary inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-xl bg-[#0b1f4d] px-6 text-base font-semibold text-white shadow-lg shadow-[#0b1f4d]/25"
          >
            <PlusCircle className="size-5" strokeWidth={1.8} />
            Yeni Plan
          </button>
        </div>

        <div className="relative h-px bg-slate-100" />

        {/* Soft metrics — icon led, frameless */}
        <div className="grid grid-cols-3 gap-2 px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50/80 px-4 py-3">
            <FileText className="size-5 text-[#0b1f4d]" strokeWidth={1.8} />
            <div>
              <p className="text-xl font-bold tabular-nums text-[#0b1f4d]">
                {plans.length}
              </p>
              <p className="text-xs font-medium text-slate-400">Toplam</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/70 px-4 py-3">
            <CheckCircle2 className="size-5 text-emerald-600" strokeWidth={1.8} />
            <div>
              <p className="text-xl font-bold tabular-nums text-emerald-700">
                {readyCount}
              </p>
              <p className="text-xs font-medium text-emerald-600/70">Hazır</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-amber-50/70 px-4 py-3">
            <Clock className="size-5 text-amber-500" strokeWidth={1.8} />
            <div>
              <p className="text-xl font-bold tabular-nums text-amber-700">
                {draftCount}
              </p>
              <p className="text-xs font-medium text-amber-600/70">Taslak</p>
            </div>
          </div>
        </div>

        <div className="relative h-px bg-slate-100" />

        {/* Search + filter */}
        <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:px-8">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Plan ara"
              placeholder="Hasta veya plan ara…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 w-full rounded-2xl bg-slate-50 pl-10 pr-9 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20"
            />
            {searchTerm ? (
              <button
                type="button"
                aria-label="Temizle"
                onClick={() => setSearchTerm("")}
                className="tp-icon-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="size-4 text-slate-300" strokeWidth={1.8} />
            {(
              [
                { id: "all" as const, label: "Tümü", count: plans.length },
                { id: "ready" as const, label: "Hazır", count: readyCount },
                { id: "draft" as const, label: "Taslak", count: draftCount },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`tp-tab inline-flex h-11 items-center gap-1.5 rounded-2xl px-3.5 text-sm font-semibold ${
                    active
                      ? "bg-[#0b1f4d] text-white"
                      : "bg-slate-50 text-slate-500 hover:text-[#0b1f4d]"
                  }`}
                >
                  {opt.label}
                  <span className="tabular-nums opacity-70">{opt.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Soft plan cards */}
        <div className="tp-stagger flex min-h-0 flex-1 flex-col gap-2.5 overflow-x-clip overflow-y-auto px-6 pb-6 sm:px-8">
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
                  Yeni Plan
                </button>
              ) : null}
            </div>
          ) : (
            filteredPlans.map((p) => {
              const m = money(p.totalsGrand, p.currency);
              const isReady = p.status?.toLowerCase() !== "draft";
              const patientName = p.patient?.name || "İsimsiz Hasta";
              const date = formatPlanDate(p.updatedAt || p.createdAt);

              return (
                <div
                  key={p.id}
                  className="tp-card group flex min-w-0 items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.32)] ring-1 ring-slate-900/[0.04] sm:gap-4"
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      isReady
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
                    <p className="truncate text-base font-semibold text-[#0b1f4d]">
                      {p.title || "Tedavi Planı"}
                    </p>
                    <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-sm text-slate-400">
                      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-[#0b1f4d]">
                        {getInitials(patientName)}
                      </span>
                      <span className="truncate">{patientName}</span>
                      {p.patient?.contact ? (
                        <>
                          <span className="text-slate-300">·</span>
                          <Phone className="size-3 shrink-0" />
                          <span className="truncate">{p.patient.contact}</span>
                        </>
                      ) : null}
                      {date ? (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="shrink-0">{date}</span>
                        </>
                      ) : null}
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
                        className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d]"
                      >
                        <FileText className="size-4" strokeWidth={1.9} />
                      </button>
                    ) : null}
                    <Link
                      href={`/app/plans/${p.id}`}
                      aria-label={isReady ? "Görüntüle" : "Düzenle"}
                      title={isReady ? "Görüntüle" : "Düzenle"}
                      className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d]"
                    >
                      {isReady ? (
                        <Eye className="size-4" strokeWidth={1.9} />
                      ) : (
                        <Pencil className="size-4" strokeWidth={1.9} />
                      )}
                    </Link>
                    <ChevronRight className="size-5 text-slate-300 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-[#0b1f4d]" />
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
        />
      ) : null}
    </div>
  );
}
