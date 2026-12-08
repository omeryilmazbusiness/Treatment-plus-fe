"use client";

import React, { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Check,
  ChevronRight,
  FileText,
  Filter,
  Mail,
  MapPin,
  Phone,
  Plus,
  PencilLine,
  PlusCircle,
  Search,
  Pencil,
  Stethoscope,
  User,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { createPatientAction } from "@/app/(clinic)/app/plans/actions";
import { CreatePlanModal } from "@/app/(clinic)/app/plans/create-plan-modal";
import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import { doctorDisplayName } from "@/modules/clinic/domain/doctor";
import { buildSetupOverview, needsSetup } from "@/modules/clinic/domain/setup";
import type { Patient, Plan } from "@/modules/plan/domain/plan";
import type { Subscription, UpgradeOffer } from "@/modules/subscription/domain/subscription";
import { formatMoney, money } from "@/shared/money";
import { CountrySelect } from "@/ui/country-select";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { localeToIntl, useUiLocale } from "@/ui/i18n/locale-provider";
import { PanelLanguageSwitcher } from "@/ui/i18n/panel-language-switcher";

import { PlansCard, SetupProgressChip } from "./dashboard-widgets";
import { PageHeaderPortal } from "./header-context-slot";

interface DashboardClientProps {
  initialSettings: ClinicSettings;
  initialPlans: Plan[];
  initialPatients: Patient[];
  userEmail: string;
  workspaceId: string;
  treatmentCount: number;
  subscription: Subscription | null;
  upgradeOffer: UpgradeOffer | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "H";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

function getGreeting(d: { goodMorning: string; goodAfternoon: string; goodEvening: string }): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return d.goodMorning;
  if (hour >= 12 && hour < 18) return d.goodAfternoon;
  return d.goodEvening;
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

function ActionButton({
  icon: Icon,
  label,
  onClick,
  primary,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`tp-btn inline-flex size-9 cursor-pointer items-center justify-center rounded-xl text-xs font-semibold sm:h-11 sm:w-auto sm:gap-2 sm:px-5 sm:text-sm ${
        primary
          ? "tp-btn-primary bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/25 hover:bg-[#132a5c]"
          : "bg-slate-100/80 text-[#0b1f4d] hover:bg-slate-100 sm:bg-transparent sm:hover:bg-slate-50"
      }`}
    >
      <Icon className="size-4 sm:size-5" strokeWidth={1.8} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function TabButton({
  active,
  icon: Icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: LucideIcon;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`tp-tab -mb-px inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 pb-3 text-sm font-semibold sm:gap-2.5 sm:pb-4 sm:text-base ${active
        ? "border-[#0b1f4d] text-[#0b1f4d]"
        : "border-transparent text-slate-400 hover:text-slate-700"
        }`}
    >
      <Icon className="size-5" strokeWidth={1.9} />
      <span className="hidden sm:inline">{label}</span>
      <span className={`text-sm font-bold tabular-nums ${active ? "text-[#0b1f4d]" : "text-slate-400"}`}>
        {count}
      </span>
    </button>
  );
}

function InfoItem({
  icon: Icon,
  value,
  maxWidth,
}: {
  icon: LucideIcon;
  value?: string;
  maxWidth?: string;
}) {
  if (!value?.trim()) return null;
  return (
    <div className={`flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-600 ${maxWidth ?? ""}`}>
      <Icon className="size-3.5 shrink-0 text-slate-400" strokeWidth={1.8} />
      <span className="truncate" title={value}>
        {value}
      </span>
    </div>
  );
}

export function DashboardClient({
  initialSettings,
  initialPlans,
  initialPatients,
  userEmail,
  workspaceId,
  treatmentCount,
  subscription,
  upgradeOffer,
}: DashboardClientProps) {
  const router = useRouter();
  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const dashExtra = PANEL_VIEWS_DICT[locale].dashboardExtra;
  const intlLocale = localeToIntl(locale);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);

  // Plans / drafts tabs
  const { readyPlans, draftPlans } = useMemo(() => {
    const byDate = (a: Plan, b: Plan) =>
      (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || "");
    const sorted = [...initialPlans].sort(byDate);
    return {
      readyPlans: sorted.filter((p) => p.status?.toLowerCase() !== "draft"),
      draftPlans: sorted.filter((p) => p.status?.toLowerCase() === "draft"),
    };
  }, [initialPlans]);
  const [tab, setTab] = useState<"plans" | "drafts" | "patients" | null>(null);
  const activeTab = tab ?? (readyPlans.length === 0 && draftPlans.length > 0 ? "drafts" : "plans");
  const tabPlans = activeTab === "drafts" ? draftPlans : readyPlans;

  // Planlar / Taslaklar ortak arama + soft filter
  type PlanFilter = "all" | "patient" | "date";
  const [planSearch, setPlanSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<PlanFilter>("all");
  const [planFilterOpen, setPlanFilterOpen] = useState(false);
  const planFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!planFilterOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!planFilterRef.current?.contains(e.target as Node)) setPlanFilterOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [planFilterOpen]);

  const visiblePlans = useMemo(() => {
    const q = planSearch.trim().toLowerCase();
    if (!q) return tabPlans;
    return tabPlans.filter((p) => {
      const patientName = (
        p.patient?.name ||
        patients.find((x) => x.id === p.patientId)?.name ||
        ""
      ).toLowerCase();
      const title = (p.title || "").toLowerCase();
      const dateRaw = (p.updatedAt || p.createdAt || "").toLowerCase();
      const dateFmt = formatPlanDate(p.updatedAt || p.createdAt, intlLocale).toLowerCase();
      if (planFilter === "patient") return patientName.includes(q);
      if (planFilter === "date") return dateRaw.includes(q) || dateFmt.includes(q);
      return patientName.includes(q) || title.includes(q) || dateRaw.includes(q) || dateFmt.includes(q);
    });
  }, [tabPlans, planSearch, planFilter, patients, intlLocale]);

  // Modals state
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState("");
  const [planModalPatientId, setPlanModalPatientId] = useState<string | undefined>();

  // Patient modal state
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientContact, setNewPatientContact] = useState("");
  const [newPatientCountry, setNewPatientCountry] = useState("");

  // Check for missing clinic fields
  const missingFields = useMemo(() => {
    const list: { key: string; label: string }[] = [];
    if (!initialSettings.name?.trim()) {
      list.push({ key: "name", label: "Klinik Adı" });
    }
    if (!initialSettings.phone?.trim()) {
      list.push({ key: "phone", label: "İletişim Telefonu" });
    }
    if (!initialSettings.address?.trim()) {
      list.push({ key: "address", label: "Açık Adres" });
    }
    if (!initialSettings.logoKey?.trim()) {
      list.push({ key: "logo", label: "Klinik Logosu" });
    }
    if (
      !initialSettings.slogan?.trim() &&
      !initialSettings.intro?.trim() &&
      !initialSettings.aboutText?.trim()
    ) {
      list.push({ key: "slogan", label: "Slogan & Tanıtım" });
    }
    return list;
  }, [initialSettings]);

  const hasMissingInfo = missingFields.length > 0;

  const doctorName = doctorDisplayName(initialSettings.doctor?.name);

  // Kurulum ilerlemesi: sihirbazın aynı kuralları (domain/setup.ts).
  const { setupDone, setupTotal, setupPercent } = useMemo(() => {
    const overview = buildSetupOverview(initialSettings, {
      treatmentCount,
      prefsConfirmed: !needsSetup(initialSettings, treatmentCount),
    });
    return {
      setupDone: overview.doneCount,
      setupTotal: overview.totalSteps,
      setupPercent: Math.round((overview.doneCount / overview.totalSteps) * 100),
    };
  }, [initialSettings, treatmentCount]);

  // Patient tab search state
  const [patientSearch, setPatientSearch] = useState("");

  const filteredPatients = useMemo(() => {
    if (!patientSearch.trim()) return patients;
    const q = patientSearch.toLowerCase().trim();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.contact && p.contact.toLowerCase().includes(q))
    );
  }, [patients, patientSearch]);

  // Quick Action: Start Plan for Specific Patient
  const handleStartPlanForPatient = (patientId: string) => {
    setPlanModalPatientId(patientId);
    setShowPlanModal(true);
  };

  const openPlanModal = (patientId?: string) => {
    setPlanModalPatientId(patientId);
    setShowPlanModal(true);
  };

  // Handle Create Quick Patient (Standalone modal)
  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");
    if (!newPatientName.trim()) {
      setModalError("Hasta adı ve soyadı zorunludur.");
      return;
    }

    startTransition(async () => {
      const res = await createPatientAction(
        newPatientName.trim(),
        newPatientContact.trim(),
        workspaceId,
        newPatientCountry.trim()
      );
      if (!res.success || !res.data) {
        setModalError(res.error || "Hasta kaydedilemedi.");
        return;
      }

      setPatients((prev) => [res.data!, ...prev]);
      setNewPatientName("");
      setNewPatientContact("");
      setNewPatientCountry("");
      setShowPatientModal(false);
      router.refresh();
    });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0 flex-1 sm:flex-initial">
          <p className="text-xs font-medium text-slate-400">
            {getGreeting(dict.dashboard)}
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {doctorName || initialSettings.name || dict.nav.overview}
          </h1>
        </div>

        {setupPercent < 100 ? (
          <div className="order-3 w-full sm:order-2 sm:ms-auto sm:w-auto">
            <SetupProgressChip
              percent={setupPercent}
              doneCount={setupDone}
              totalSteps={setupTotal}
            />
          </div>
        ) : null}

        <div className="order-2 flex shrink-0 items-center gap-1.5 sm:order-3 sm:gap-2">
          <PanelLanguageSwitcher />
          <ActionButton
            icon={UserPlus}
            label={dict.dashboard.newPatient}
            onClick={() => {
              setModalError("");
              setShowPatientModal(true);
            }}
          />
          <ActionButton
            icon={PlusCircle}
            label={dict.dashboard.newPlan}
            primary
            onClick={() => openPlanModal()}
          />
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">

        {/* ORTA: PLANLAR / TASLAKLAR / HASTALAR + LİMİT KARTI */}
        <div className="relative grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]">
          {/* Planlar, Taslaklar & Hastalar */}
          <div className="flex min-h-[360px] min-w-0 flex-col px-4 py-4 sm:px-8 sm:py-6 lg:col-span-8 lg:min-h-0 lg:overflow-x-clip lg:py-5">
            <div
              role="tablist"
              aria-label="Planlar ve Hastalar"
              className="no-scrollbar flex items-center justify-between gap-3 overflow-x-auto border-b border-slate-100 sm:gap-4"
            >
              <div className="flex shrink-0 items-center gap-4 sm:gap-8">
                <TabButton
                  active={activeTab === "plans"}
                  icon={FileText}
                  label={dict.dashboard.tabPlans}
                  count={readyPlans.length}
                  onClick={() => setTab("plans")}
                />
                <TabButton
                  active={activeTab === "drafts"}
                  icon={PencilLine}
                  label={dict.dashboard.filterDraft}
                  count={draftPlans.length}
                  onClick={() => setTab("drafts")}
                />
              </div>

              <TabButton
                active={activeTab === "patients"}
                icon={Users}
                label={dict.dashboard.tabPatients}
                count={patients.length}
                onClick={() => setTab("patients")}
              />
            </div>

            {activeTab === "patients" ? (
              <>
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 sm:left-3.5" />
                    <input
                      type="search"
                      aria-label={dict.dashboard.searchPlaceholder}
                      placeholder={dict.dashboard.searchPlaceholder}
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className={`h-11 w-full rounded-2xl bg-slate-50 pl-9 text-xs text-[#0b1f4d] placeholder:text-slate-500 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20 sm:pl-10 sm:pr-9 sm:text-sm sm:placeholder:text-slate-400 ${
                        patientSearch ? "pr-8" : "pr-3"
                      }`}
                    />
                    {patientSearch && (
                      <button
                        type="button"
                        aria-label="Aramayı temizle"
                        onClick={() => setPatientSearch("")}
                        className="tp-icon-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label="Hasta Ekle"
                    title="Hasta Ekle"
                    onClick={() => {
                      setModalError("");
                      setShowPatientModal(true);
                    }}
                    className="tp-icon-btn flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-slate-50 text-[#0b1f4d] ring-1 ring-slate-900/[0.05] transition hover:bg-[#0b1f4d] hover:text-white"
                  >
                    <UserPlus className="size-4" strokeWidth={2} />
                  </button>
                </div>

                <div
                  key="patients"
                  role="tabpanel"
                  className="tp-panel-enter tp-stagger flex flex-1 flex-col gap-2.5 overflow-x-clip p-0.5 pt-3.5 lg:min-h-0 lg:overflow-y-auto [scrollbar-gutter:stable]"
                >
                  {filteredPatients.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12">
                      {patientSearch.trim() ? (
                        <>
                          <Search className="size-12 text-slate-200" strokeWidth={1.4} />
                          <p className="text-sm font-medium text-slate-400">Sonuç bulunamadı</p>
                        </>
                      ) : (
                        <>
                          <Users className="size-12 text-slate-200" strokeWidth={1.4} />
                          <button
                            type="button"
                            onClick={() => {
                              setModalError("");
                              setShowPatientModal(true);
                            }}
                            className="tp-btn tp-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-5 py-2.5 text-base font-semibold text-white shadow-md shadow-[#0b1f4d]/25"
                          >
                            <UserPlus className="size-4" strokeWidth={2.2} />
                            Yeni Hasta
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    filteredPatients.map((pat) => (
                      <div
                        key={pat.id}
                        className="tp-card flex min-w-0 items-center justify-between gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.32)] ring-1 ring-slate-900/[0.04] sm:gap-4 sm:px-4 sm:py-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold tracking-wide text-[#0b1f4d] sm:flex">
                            {getInitials(pat.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0b1f4d] sm:text-base">
                              {pat.name}
                            </p>
                            {(pat.contact || pat.country) && (
                              <p className="mt-0.5 truncate text-xs text-slate-400 sm:text-sm">
                                {[pat.contact, pat.country].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStartPlanForPatient(pat.id)}
                          aria-label={`${pat.name} için tedavi planı başlat`}
                          title={`${pat.name} için tedavi planı başlat`}
                          className="tp-btn inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 text-xs font-semibold text-[#0b1f4d] hover:bg-[#0b1f4d] hover:text-white"
                        >
                          <Plus className="size-4" strokeWidth={2.2} />
                          <span className="hidden sm:inline">Plan Başlat</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 sm:left-3.5" />
                    <input
                      type="search"
                      aria-label={dashExtra.searchPlansPlaceholder}
                      placeholder={dashExtra.searchPlansPlaceholder}
                      value={planSearch}
                      onChange={(e) => setPlanSearch(e.target.value)}
                      className={`h-11 w-full rounded-2xl bg-slate-50 pl-9 text-xs text-[#0b1f4d] placeholder:text-slate-500 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20 sm:pl-10 sm:pr-9 sm:text-sm sm:placeholder:text-slate-400 ${
                        planSearch ? "pr-8" : "pr-3"
                      }`}
                    />
                    {planSearch && (
                      <button
                        type="button"
                        aria-label="Aramayı temizle"
                        onClick={() => setPlanSearch("")}
                        className="tp-icon-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </div>

                  <div ref={planFilterRef} className="relative shrink-0">
                    <button
                      type="button"
                      aria-label="Filtrele"
                      aria-expanded={planFilterOpen}
                      aria-haspopup="listbox"
                      data-testid="plan-filter"
                      onClick={() => setPlanFilterOpen((v) => !v)}
                      className={`tp-icon-btn flex size-11 items-center justify-center rounded-2xl ring-1 transition ${planFilter !== "all" || planFilterOpen
                        ? "bg-[#0b1f4d] text-white ring-[#0b1f4d]"
                        : "bg-slate-50 text-[#0b1f4d] ring-slate-900/[0.05] hover:bg-white"
                        }`}
                    >
                      <Filter className="size-4" strokeWidth={2} />
                    </button>
                    {planFilterOpen && (
                      <div
                        role="listbox"
                        aria-label="Arama filtresi"
                        data-testid="plan-filter-menu"
                        className="tp-panel-enter absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-2xl bg-white/95 p-1.5 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/[0.06] backdrop-blur-xl"
                      >
                        {(
                          [
                            { id: "all", label: "Tümü" },
                            { id: "patient", label: "Hastaya göre" },
                            { id: "date", label: "Tarihe göre" },
                          ] as const
                        ).map((opt) => {
                          const active = planFilter === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              data-testid={`plan-filter-${opt.id}`}
                              onClick={() => {
                                setPlanFilter(opt.id);
                                setPlanFilterOpen(false);
                              }}
                              className={`tp-tab flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${active
                                ? "bg-[#0b1f4d] text-white"
                                : "text-slate-600 hover:bg-slate-50 hover:text-[#0b1f4d]"
                                }`}
                            >
                              {opt.label}
                              {active && <Check className="size-4" strokeWidth={2.4} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  key={activeTab}
                  role="tabpanel"
                  className="tp-panel-enter tp-stagger flex flex-1 flex-col gap-2.5 overflow-x-clip p-0.5 pt-3.5 lg:min-h-0 lg:overflow-y-auto [scrollbar-gutter:stable]"
                >
                  {visiblePlans.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12">
                      {planSearch.trim() ? (
                        <>
                          <Search className="size-12 text-slate-200" strokeWidth={1.4} />
                          <p className="text-sm font-medium text-slate-400">
                            {locale === "ru"
                              ? "Ничего не найдено"
                              : locale === "en"
                                ? "No results found"
                                : locale === "ar"
                                  ? "لم يتم العثور على نتائج"
                                  : "Sonuç bulunamadı"}
                          </p>
                        </>
                      ) : activeTab === "plans" ? (
                        <FileText className="size-12 text-slate-200" strokeWidth={1.4} />
                      ) : (
                        <PencilLine className="size-12 text-slate-200" strokeWidth={1.4} />
                      )}
                      {!planSearch.trim() && (
                        <button
                          type="button"
                          onClick={() => openPlanModal()}
                          className="tp-btn tp-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-5 py-2.5 text-base font-semibold text-white shadow-md shadow-[#0b1f4d]/25"
                        >
                          <Plus className="size-4" strokeWidth={2.2} />
                          {dict.dashboard.newPlan}
                        </button>
                      )}
                    </div>
                  ) : (
                    visiblePlans.map((p) => {
                      const isDraft = p.status?.toLowerCase() === "draft";
                      const patientName =
                        p.patient?.name ||
                        patients.find((x) => x.id === p.patientId)?.name ||
                        "İsimsiz Hasta";
                      const date = formatPlanDate(p.updatedAt || p.createdAt, intlLocale);
                      const numericDate = formatPlanDateNumeric(p.updatedAt || p.createdAt);
                      return (
                        <Link
                          key={p.id}
                          href={`/app/plans/${p.id}`}
                          className="tp-card group flex min-w-0 items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.32)] ring-1 ring-slate-900/[0.04] sm:gap-4 sm:px-4 sm:py-3.5"
                        >
                          <span
                            className={`hidden size-11 shrink-0 items-center justify-center rounded-xl sm:flex ${isDraft ? "bg-amber-50 text-amber-500" : "bg-emerald-50 text-emerald-500"
                              }`}
                          >
                            {isDraft ? (
                              <PencilLine className="size-5" strokeWidth={1.9} />
                            ) : (
                              <FileText className="size-5" strokeWidth={1.9} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#0b1f4d] sm:text-base">
                              {p.title || "Tedavi Planı"}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-400 sm:text-sm">
                              {patientName}
                              {date && <span className="text-slate-300"> · </span>}
                              {date && (
                                <>
                                  <span className="tabular-nums sm:hidden">{numericDate}</span>
                                  <span className="hidden sm:inline">{date}</span>
                                </>
                              )}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-[#0b1f4d] sm:text-lg">
                            <span className="sm:hidden">
                              {formatMoney(money(p.totalsGrand, p.currency)).replace(/[,.]00(?=\D*$)/, "")}
                            </span>
                            <span className="hidden sm:inline">
                              {formatMoney(money(p.totalsGrand, p.currency))}
                            </span>
                          </span>
                          <ChevronRight className="hidden size-5 shrink-0 text-slate-300 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-[#0b1f4d] sm:block" />
                        </Link>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>

          {/* Limit Kartı */}
          <div className="flex min-w-0 flex-col border-t border-slate-100 p-4 sm:px-8 sm:py-6 lg:col-span-4 lg:min-h-0 lg:border-l lg:border-slate-100 lg:border-t-0 lg:p-5">
            <PlansCard subscription={subscription} upgradeOffer={upgradeOffer} />
          </div>
        </div>

        <div className="relative h-px bg-slate-100" />

        {/* ALT: KLİNİK */}
        <div className="relative flex flex-col gap-3 bg-slate-50/60 px-4 py-3.5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
            {/* Klinik Kimliği */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.06]">
                <Building2 className="size-4" strokeWidth={1.8} />
              </span>
              <h2 className="truncate text-sm font-bold text-[#0b1f4d]">
                {initialSettings.name || "Klinik"}
              </h2>
            </div>

            <span className="hidden h-4 w-px bg-slate-200/90 lg:block" aria-hidden />

            {/* İletişim & Hekim */}
            <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1.5">
              <InfoItem icon={Stethoscope} value={doctorName} maxWidth="max-w-[180px]" />
              <InfoItem icon={Phone} value={initialSettings.phone} />
              <InfoItem icon={Mail} value={initialSettings.email || userEmail} maxWidth="max-w-[220px]" />
              <InfoItem icon={MapPin} value={initialSettings.address} maxWidth="max-w-[240px]" />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start lg:self-auto">
            {hasMissingInfo && (
              <Link
                href="/app/clinic"
                title={`Eksik bilgiler: ${missingFields.map((f) => f.label).join(", ")}`}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/70 transition hover:bg-amber-100"
              >
                <AlertCircle className="size-3.5" strokeWidth={2} />
                <span>
                  {missingFields.length} {dashExtra.missingCount}
                </span>
              </Link>
            )}
            <Link
              href="/app/clinic"
              aria-label={dashExtra.edit}
              title={dashExtra.edit}
              className="tp-btn hidden h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-slate-600 ring-1 ring-slate-900/[0.06] hover:text-[#0b1f4d] hover:ring-slate-900/15 sm:inline-flex"
            >
              <Pencil className="size-3.5" strokeWidth={1.9} />
              <span>{dashExtra.edit}</span>
            </Link>
          </div>
        </div>
      </section>

      <CreatePlanModal
        open={showPlanModal}
        onClose={() => {
          setShowPlanModal(false);
          setPlanModalPatientId(undefined);
        }}
        workspaceId={workspaceId}
        patients={patients}
        doctors={
          (initialSettings.team ?? []).filter((d) => d.name.trim().length > 0).length > 0
            ? (initialSettings.team ?? []).filter((d) => d.name.trim().length > 0)
            : initialSettings.doctor?.name?.trim()
              ? [initialSettings.doctor]
              : []
        }
        initialPatientId={planModalPatientId}
        currency={initialSettings.currency || "TRY"}
        onPatientCreated={(patient) =>
          setPatients((prev) =>
            prev.some((p) => p.id === patient.id) ? prev : [patient, ...prev]
          )
        }
      />

      {/* YENİ HASTA EKLE MODALI */}
      {showPatientModal && typeof document !== "undefined"
        ? createPortal(
            <div className="tp-backdrop-enter fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-xl">
          <div className="tp-modal-enter max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-2xl shadow-slate-900/15 sm:p-7">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center text-[#0b1f4d]">
                  <UserPlus className="size-5" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-950">
                    {dict.dashboard.patientModalTitle}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPatientModal(false)}
                className="tp-icon-btn flex size-10 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 sm:size-8"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="mt-6 space-y-4">
              {modalError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-xs font-medium text-rose-800">
                  {modalError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  {dict.dashboard.patientNameLabel} *
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute start-3.5 top-3 size-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={dict.dashboard.patientNamePlaceholder}
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    required
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 ps-10 pe-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  {dict.dashboard.patientContactLabel}
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute start-3.5 top-3 size-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={dict.dashboard.patientContactPlaceholder}
                    value={newPatientContact}
                    onChange={(e) => setNewPatientContact(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 ps-10 pe-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  {dict.dashboard.patientCountryLabel}
                </label>
                <div className="mt-1.5">
                  <CountrySelect
                    value={newPatientCountry}
                    onChange={setNewPatientCountry}
                    placeholder={dict.dashboard.patientCountryLabel}
                  />
                </div>
              </div>

              <div className="mt-7 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPatientModal(false)}
                  className="tp-btn cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  {dict.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="tp-btn tp-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-br from-[#0b1f4d] to-[#132a5c] px-6 py-2.5 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
                >
                  <span>
                    {isPending ? dict.common.saving : dict.dashboard.createPatientCta}
                  </span>
                  <Check className="size-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>,
            document.body
          )
        : null}
    </div>
  );
}
