"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck2,
  FileDown,
  Layers,
  Loader2,
  Unlock,
  Menu,
  Minus,
  Plus,
  Receipt,
  Redo2,
  Save,
  Share2,
  Sparkles,
  Stethoscope,
  Table,
  Undo2,
  User,
  X,
} from "lucide-react";

import type {
  AnimationTimelineStage,
  ClinicBrandInfo,
  PatientInfo,
  PlanDiscount,
  StudioPlanItem,
  StudioVisit,
  ToothCondition,
} from "./types";
import type { Treatment } from "@/modules/catalog/domain/catalog";
import type {
  ClinicDoctor,
  ClinicSettings,
  Locale as ClinicLocale,
  Palette as ClinicPalette,
} from "@/modules/clinic/domain/clinic";
import {
  normalizeTemplateId,
  type TemplateId,
} from "@/ui/pdf-templates";
import { DiagnosisModule } from "./diagnosis-module";
import { TreatmentsModule } from "./treatments-module";
import { SimulationModule, DEFAULT_ANIMATION_STAGES } from "./simulation-module";
import { PlanSettingsModule } from "./plan-settings-module";
import { OverviewModule } from "./overview-module";
import { AiSummaryModule } from "./ai-summary-module";

export type StudioTab = "diagnosis" | "treatments" | "animation" | "ai_summary" | "overview";
const VALID_TABS: StudioTab[] = ["diagnosis", "treatments", "animation", "ai_summary", "overview"];

const STUDIO_STEPS: {
  id: StudioTab;
  title: string;
  icon: typeof Stethoscope;
  continueTo?: string;
}[] = [
    { id: "diagnosis", title: "Teşhis", icon: Stethoscope, continueTo: "Continue to Tedavi Planı" },
    { id: "treatments", title: "Tedavi", icon: Layers, continueTo: "Continue to 3D Simülasyon" },
    { id: "animation", title: "3D", icon: Sparkles, continueTo: "Continue to Akıllı Özet" },
    { id: "ai_summary", title: "Özet", icon: Bot, continueTo: "Continue to Hasta Sunumu" },
    { id: "overview", title: "Sunum", icon: Eye },
  ];

function ContinueToBar({
  label,
  enabled,
  hint,
  onClick,
}: {
  label: string;
  enabled: boolean;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <div className="mt-5 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
      {!enabled && hint ? (
        <p className="flex items-center gap-2 text-sm font-medium text-slate-400 sm:mr-auto">
          <AlertCircle className="size-4 shrink-0" strokeWidth={1.9} />
          {hint}
        </p>
      ) : null}
      <button
        type="button"
        disabled={!enabled}
        onClick={onClick}
        className={`tp-btn inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold ${enabled
          ? "tp-btn-primary bg-[#0b1f4d] text-white shadow-lg shadow-[#0b1f4d]/25"
          : "cursor-not-allowed bg-slate-100 text-slate-400"
          }`}
      >
        {label}
        <ArrowRight className="size-4" strokeWidth={2.2} />
      </button>
    </div>
  );
}

export interface TreatmentStudioProps {
  initialPatient?: PatientInfo;
  initialClinic?: ClinicBrandInfo;
  initialConditions?: Record<string, ToothCondition>;
  initialGeneralDiagnoses?: string[];
  initialXrayUrl?: string;
  onUploadXray?: (file: File) => Promise<{ url: string; error?: string }>;
  onDeleteXray?: () => Promise<{ error?: string } | void>;
  initialItems?: StudioPlanItem[];
  initialVisits?: StudioVisit[];
  initialCurrency?: "EUR" | "USD" | "TRY";
  initialLocale?: ClinicLocale;
  initialPalette?: ClinicPalette;
  initialTemplateId?: TemplateId;
  initialDoctor?: ClinicDoctor;
  initialDoctors?: ClinicDoctor[];
  availableDoctors?: ClinicDoctor[];
  onLocaleChange?: (locale: ClinicLocale) => void;
  onPaletteChange?: (palette: ClinicPalette) => void;
  onTemplateIdChange?: (templateId: TemplateId) => void;
  onCurrencyChange?: (currency: "EUR" | "USD" | "TRY") => void;
  onDoctorChange?: (doctor: ClinicDoctor) => void;
  onDoctorsChange?: (doctors: ClinicDoctor[]) => void;
  planId?: string;
  planTitle?: string;
  onPlanTitleChange?: (title: string) => void;
  planStatus?: string;
  isLocked?: boolean;
  onUnlockPlan?: () => Promise<boolean> | boolean;
  onLockReady?: () => Promise<void> | void;
  onSave?: (data: {
    conditions: Record<string, ToothCondition>;
    items: StudioPlanItem[];
    visits: StudioVisit[];
    discounts?: PlanDiscount[];
    generalDiagnoses?: string[];
    xrayUrl?: string;
    locale?: ClinicLocale;
    palette?: ClinicPalette;
    templateId?: TemplateId;
    currency?: "EUR" | "USD" | "TRY";
    doctor?: ClinicDoctor;
    doctors?: ClinicDoctor[];
  }) => Promise<void> | void;
  isSaving?: boolean;
  onItemsChange?: (items: StudioPlanItem[]) => void;
  onVisitsChange?: (visits: StudioVisit[]) => void;
  onConditionsChange?: (conditions: Record<string, ToothCondition>) => void;
  initialDiscounts?: PlanDiscount[];
  onDiscountsChange?: (discounts: PlanDiscount[]) => void;
  initialTab?: StudioTab;
  backHref?: string;
  embedded?: boolean;
  viewMode?: "studio" | "table";
  onViewModeChange?: (mode: "studio" | "table") => void;
  treatmentsCatalog?: Treatment[];
  priceMap?: Map<string, number>;
  clinicSettings?: ClinicSettings;
}

export function TreatmentStudio({
  initialPatient,
  initialClinic,
  initialConditions,
  initialGeneralDiagnoses,
  initialXrayUrl,
  onUploadXray,
  onDeleteXray,
  initialItems,
  initialVisits,
  initialDiscounts,
  onDiscountsChange: onDiscountsChangeProp,
  initialCurrency = "EUR",
  initialLocale = "tr",
  initialPalette,
  initialTemplateId,
  initialDoctor,
  initialDoctors,
  availableDoctors,
  onLocaleChange: onLocaleChangeProp,
  onPaletteChange: onPaletteChangeProp,
  onTemplateIdChange: onTemplateIdChangeProp,
  onCurrencyChange: onCurrencyChangeProp,
  onDoctorChange: onDoctorChangeProp,
  onDoctorsChange: onDoctorsChangeProp,
  planId,
  planTitle,
  onPlanTitleChange,
  planStatus,
  isLocked: isLockedProp,
  onUnlockPlan,
  onLockReady,
  onSave,
  onItemsChange: onItemsChangeProp,
  onVisitsChange: onVisitsChangeProp,
  onConditionsChange: onConditionsChangeProp,
  isSaving = false,
  backHref = "/app/plans",
  embedded = false,
  viewMode = "studio",
  onViewModeChange,
  treatmentsCatalog,
  priceMap,
  initialTab,
  clinicSettings,
}: TreatmentStudioProps) {
  // Navigation & Tabs with URL and Storage Persistence
  const [activeTab, setActiveTabState] = useState<StudioTab>(initialTab || "diagnosis");
  const [unlockedIndex, setUnlockedIndex] = useState(() => {
    const start = initialTab && VALID_TABS.includes(initialTab) ? VALID_TABS.indexOf(initialTab) : 0;
    return Math.max(0, start);
  });

  const persistTab = React.useCallback(
    (tab: StudioTab, unlockIdx: number) => {
      if (typeof window === "undefined") return;
      try {
        if (planId) {
          localStorage.setItem(`tp_plan_${planId}_tab`, tab);
          localStorage.setItem(`tp_plan_${planId}_unlock`, String(unlockIdx));
        } else {
          sessionStorage.setItem("tp_studio_active_tab", tab);
        }
        const url = new URL(window.location.href);
        url.searchParams.set("tab", tab);
        window.history.replaceState(window.history.state, "", url.toString());
      } catch {
        // ignore storage error
      }
    },
    [planId]
  );

  const setActiveTab = React.useCallback(
    (tab: StudioTab) => {
      const idx = VALID_TABS.indexOf(tab);
      if (idx < 0 || idx > unlockedIndex) return;
      setActiveTabState(tab);
      persistTab(tab, unlockedIndex);
    },
    [persistTab, unlockedIndex]
  );

  const goContinue = React.useCallback(
    (from: StudioTab) => {
      const idx = VALID_TABS.indexOf(from);
      const next = VALID_TABS[idx + 1];
      if (!next) return;
      const nextIdx = idx + 1;
      setUnlockedIndex((prev) => Math.max(prev, nextIdx));
      setActiveTabState(next);
      persistTab(next, nextIdx);
    },
    [persistTab]
  );

  // Restore activeTab on mount / page refresh
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const urlTab = new URLSearchParams(window.location.search).get("tab") as StudioTab;
      const unlockRaw = planId
        ? localStorage.getItem(`tp_plan_${planId}_unlock`)
        : null;
      const unlockIdx = unlockRaw ? Number(unlockRaw) : 0;

      if (urlTab && VALID_TABS.includes(urlTab)) {
        const idx = VALID_TABS.indexOf(urlTab);
        setUnlockedIndex(Math.max(idx, Number.isFinite(unlockIdx) ? unlockIdx : 0));
        setActiveTabState(urlTab);
        return;
      }
      const storageKey = planId ? `tp_plan_${planId}_tab` : "tp_studio_active_tab";
      const storedTab = (
        planId ? localStorage.getItem(storageKey) : sessionStorage.getItem(storageKey)
      ) as StudioTab;
      if (storedTab && VALID_TABS.includes(storedTab)) {
        const idx = VALID_TABS.indexOf(storedTab);
        setUnlockedIndex(Math.max(idx, Number.isFinite(unlockIdx) ? unlockIdx : 0));
        setActiveTabState(storedTab);
        const url = new URL(window.location.href);
        url.searchParams.set("tab", storedTab);
        window.history.replaceState(window.history.state, "", url.toString());
      }
    } catch {
      // ignore
    }
  }, [planId]);

  // Support browser back/forward buttons
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const urlTab = new URLSearchParams(window.location.search).get("tab") as StudioTab;
      if (urlTab && VALID_TABS.includes(urlTab)) {
        setActiveTabState(urlTab);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Plan Title state
  const [currentTitle, setCurrentTitle] = useState(planTitle || "Tedavi Planı");
  useEffect(() => {
    if (planTitle !== undefined) {
      setCurrentTitle(planTitle);
    }
  }, [planTitle]);

  // Plan lock & status state
  const [localStatus, setLocalStatus] = useState<string | undefined>(planStatus);
  const [showUnlockConfirm, setShowUnlockConfirm] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  useEffect(() => {
    if (planStatus !== undefined) setLocalStatus(planStatus);
  }, [planStatus, isLockedProp]);

  const isPlanLocked = Boolean(
    isLockedProp ??
    ((localStatus || planStatus) && (localStatus || planStatus)?.toLowerCase() !== "draft")
  );

  const handleConfirmUnlock = async () => {
    if (!onUnlockPlan || isUnlocking) return;
    setIsUnlocking(true);
    try {
      const ok = await onUnlockPlan();
      if (ok) {
        setLocalStatus("draft");
        setShowUnlockConfirm(false);
      }
    } finally {
      setIsUnlocking(false);
    }
  };

  // Ready/locked plans: all steps reachable for review
  useEffect(() => {
    if (isPlanLocked) {
      setUnlockedIndex(VALID_TABS.length - 1);
    }
  }, [isPlanLocked]);

  // Locale, Palette, Currency & Plan-specific Doctor
  const [locale, setLocale] = useState<ClinicLocale>(initialLocale);
  const [currency, setCurrency] = useState<"EUR" | "USD" | "TRY">(initialCurrency);
  const [palette] = useState<ClinicPalette>(
    initialPalette || clinicSettings?.palette || "navy"
  );
  const [templateId, setTemplateIdState] = useState<TemplateId>(() =>
    normalizeTemplateId(initialTemplateId || clinicSettings?.templateId)
  );
  const [selectedDoctors, setSelectedDoctors] = useState<ClinicDoctor[]>(() => {
    if (initialDoctors && initialDoctors.length > 0) return initialDoctors;
    if (initialDoctor?.name?.trim()) return [initialDoctor];
    if (clinicSettings?.doctor?.name?.trim()) return [clinicSettings.doctor];
    return [];
  });
  const selectedDoctor = selectedDoctors[0];

  const handleTemplateIdChange = (next: TemplateId) => {
    setTemplateIdState(next);
    onTemplateIdChangeProp?.(next);
  };

  const doctorsList = useMemo<ClinicDoctor[]>(() => {
    if (availableDoctors && availableDoctors.length > 0) return availableDoctors;
    const fromTeam = (clinicSettings?.team ?? []).filter((d) => d.name.trim().length > 0);
    if (fromTeam.length > 0) return fromTeam;
    if (clinicSettings?.doctor?.name?.trim()) return [clinicSettings.doctor];
    return [];
  }, [availableDoctors, clinicSettings]);

  const handleLocaleChange = (next: ClinicLocale) => {
    setLocale(next);
    onLocaleChangeProp?.(next);
  };
  const handleCurrencyChange = (next: "EUR" | "USD" | "TRY") => {
    setCurrency(next);
    onCurrencyChangeProp?.(next);
  };
  const handleDoctorsChange = (next: ClinicDoctor[]) => {
    setSelectedDoctors(next);
    onDoctorsChangeProp?.(next);
    if (next[0]) {
      onDoctorChangeProp?.(next[0]);
    }
  };

  const selectedDoctorNames = useMemo(
    () =>
      selectedDoctors
        .map((d) => d.name.trim())
        .filter(Boolean)
        .join(", "),
    [selectedDoctors]
  );

  // Clinic settings scoped to this specific document
  const effectiveClinicSettings = useMemo<ClinicSettings | undefined>(() => {
    if (!clinicSettings) return undefined;
    return {
      ...clinicSettings,
      locale,
      palette,
      currency,
      templateId,
      ...(selectedDoctor?.name?.trim()
        ? {
            doctor: selectedDoctor,
            signerName: selectedDoctorNames || selectedDoctor.name,
            signerTitle: selectedDoctor.title || clinicSettings.signerTitle,
          }
        : {}),
    };
  }, [clinicSettings, locale, palette, currency, templateId, selectedDoctor, selectedDoctorNames]);

  // Patient Info
  const [patient, setPatient] = useState<PatientInfo>(
    initialPatient || {
      id: "patient-101",
      name: "Ömer Yılmaz",
      dob: "1988-06-15",
      phone: "+90 (532) 123 4567",
      email: "omer@example.com",
    }
  );

  // Clinic Brand Info (reflects document-specific doctor)
  const [baseClinic] = useState<ClinicBrandInfo>(
    initialClinic || {
      name: "Treatment+ Dental Clinic",
      doctorName: "",
      phone: "+90 (212) 555 0199",
      whatsapp: "+90 532 555 0199",
      address: "Levent, İstanbul",
      stats: {
        satisfactionRate: "99.4%",
        yearsExperience: "15+ Yıl",
        happySmiles: "12,000+",
      },
    }
  );
  const clinic = useMemo<ClinicBrandInfo>(
    () => ({
      ...baseClinic,
      doctorName: selectedDoctorNames || baseClinic.doctorName,
    }),
    [baseClinic, selectedDoctorNames]
  );

  // Conditions (Module 1)
  const [conditions, setConditions] = useState<Record<string, ToothCondition>>(
    initialConditions || (embedded ? {} : {
      "16": "filled",
      "14": "caries",
      "24": "caries",
      "26": "missing",
      "36": "missing",
      "46": "root_canal",
    })
  );
  const [generalDiagnoses, setGeneralDiagnoses] = useState<string[]>(
    initialGeneralDiagnoses || []
  );
  const [xrayUrl, setXrayUrl] = useState<string | undefined>(initialXrayUrl);
  useEffect(() => {
    setXrayUrl(initialXrayUrl);
  }, [initialXrayUrl]);

  // Visits & Plan Items (Module 2)
  const [visits, setVisits] = useState<StudioVisit[]>(
    initialVisits && initialVisits.length > 0
      ? initialVisits
      : [
        {
          id: "v-1",
          orderNum: 1,
          title: "1. Seans: Muayene & Tedavi",
          phaseLabel: "1. Aşama",
          chartTeeth: [],
        },
      ]
  );

  const [items, setItems] = useState<StudioPlanItem[]>(
    initialItems !== undefined
      ? initialItems
      : embedded
        ? []
        : [
          {
            id: "it-allon4-up",
            treatmentType: "implant",
            treatmentName: "All-on-4 (Nobel Biocare) Üst Çene Paketi",
            teeth: ["12", "14", "22", "24"],
            quantity: 1,
            unitPrice: 5999,
            isPackage: true,
            visitId: "v-1",
          },
          {
            id: "it-allon4-low",
            treatmentType: "implant",
            treatmentName: "All-on-4 (Nobel Biocare) Alt Çene Paketi",
            teeth: ["32", "34", "42", "44"],
            quantity: 1,
            unitPrice: 5999,
            isPackage: true,
            visitId: "v-1",
          },
        ]
  );

  // Discounts state
  const [discounts, setDiscounts] = useState<PlanDiscount[]>(
    initialDiscounts && initialDiscounts.length > 0 ? initialDiscounts : []
  );

  const handleDiscountsChange = (newDiscounts: PlanDiscount[]) => {
    setDiscounts(newDiscounts);
    onDiscountsChangeProp?.(newDiscounts);
  };

  // Modals & Panels
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Serializer for detecting unsaved changes
  const serializeState = (
    c: Record<string, ToothCondition>,
    it: StudioPlanItem[],
    v: StudioVisit[],
    t?: string,
    d?: PlanDiscount[]
  ) =>
    JSON.stringify({
      t: (t ?? currentTitle ?? "").trim(),
      c,
      it: it.map((x) => ({
        treatmentId: x.treatmentId,
        name: x.treatmentName,
        teeth: [...(x.teeth || [])].sort(),
        qty: x.quantity || 1,
        price: x.unitPrice || 0,
        vId: x.visitId,
        pkg: Boolean(x.isPackage),
      })),
      v: v.map((x) => ({
        id: x.id,
        title: x.title,
        phase: x.phaseLabel || "",
        teeth: [...(x.chartTeeth || [])].sort(),
        hNote: x.healingNote || "",
      })),
      d: (d || discounts || []).map((x) => ({
        l: x.label,
        a: x.amount,
      })),
      loc: locale,
      pal: palette,
      tmpl: templateId,
      cur: currency,
      docs: selectedDoctors.map((x) => x.name).join("|"),
    });

  // Baseline snapshot of saved state (server state)
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<string>(() =>
    serializeState(conditions, items, visits, currentTitle, discounts)
  );

  // Current state snapshot
  const currentSnapshot = useMemo(
    () => serializeState(conditions, items, visits, currentTitle, discounts),
    [conditions, items, visits, currentTitle, discounts, locale, palette, templateId, currency, selectedDoctors]
  );

  // Dirty check: Are there any unsaved modifications?
  const hasUnsavedChanges = currentSnapshot !== lastSavedSnapshot;

  // Only reset baseline snapshot if planId changes to a different plan
  const initialPlanIdRef = React.useRef(planId);
  useEffect(() => {
    if (planId && planId !== initialPlanIdRef.current) {
      initialPlanIdRef.current = planId;
      if (initialConditions) setConditions(initialConditions);
      if (initialItems) setItems(initialItems);
      if (initialVisits) setVisits(initialVisits);
      if (initialDiscounts) setDiscounts(initialDiscounts);
      setLastSavedSnapshot(
        serializeState(
          initialConditions || {},
          initialItems || [],
          initialVisits || [],
          planTitle,
          initialDiscounts || []
        )
      );
    }
  }, [planId, initialConditions, initialItems, initialVisits, initialDiscounts, planTitle]);

  // Synchronize internal state when props update ONLY if there are no pending unsaved changes
  useEffect(() => {
    if (initialConditions !== undefined && !hasUnsavedChanges) {
      setConditions(initialConditions);
    }
  }, [initialConditions, hasUnsavedChanges]);

  useEffect(() => {
    if (initialVisits !== undefined && initialVisits.length > 0 && !hasUnsavedChanges) {
      setVisits(initialVisits);
    }
  }, [initialVisits, hasUnsavedChanges]);

  useEffect(() => {
    if (initialItems !== undefined && !hasUnsavedChanges) {
      setItems(initialItems);
    }
  }, [initialItems, hasUnsavedChanges]);

  // Warn user if navigating away or refreshing with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const [isLocalSaving, setIsLocalSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const isSavingActive = isSaving || isLocalSaving;

  useEffect(() => {
    setSaveError(null);
  }, [currentSnapshot]);

  // Keep latest onSave callback in a ref so parent re-renders never cancel the auto-save debounce
  const onSaveRef = React.useRef(onSave);
  useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  const handleSave = React.useCallback(async () => {
    const saveFn = onSaveRef.current;
    if (isPlanLocked || !saveFn) return;
    setIsLocalSaving(true);
    setSaveError(null);
    try {
      const snap = currentSnapshot;
      await saveFn({
        conditions,
        items,
        visits,
        discounts,
        xrayUrl,
        locale,
        palette,
        templateId,
        currency,
        doctor: selectedDoctor,
        doctors: selectedDoctors,
      });
      setLastSavedSnapshot(snap);
      setSaveSuccessMsg(true);
      setTimeout(() => setSaveSuccessMsg(false), 2000);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Plan kaydedilemedi";
      setSaveError(msg);
    } finally {
      setIsLocalSaving(false);
    }
  }, [
    isPlanLocked,
    currentSnapshot,
    conditions,
    items,
    visits,
    discounts,
    xrayUrl,
    locale,
    palette,
    templateId,
    currency,
    selectedDoctor,
    selectedDoctors,
  ]);

  // Keep handleSave accessible to tab switches
  const handleSaveRef = React.useRef(handleSave);
  useEffect(() => {
    handleSaveRef.current = handleSave;
  }, [handleSave]);

  // Debounced Auto-save (1200ms)
  useEffect(() => {
    if (isPlanLocked || !hasUnsavedChanges || isSavingActive || saveError) return;

    const timer = setTimeout(() => {
      handleSave();
    }, 1200);

    return () => clearTimeout(timer);
  }, [hasUnsavedChanges, isPlanLocked, isSavingActive, saveError, handleSave]);

  const handleStudioLockAndReady = async () => {
    if (onSaveRef.current) {
      await onSaveRef.current({
        conditions,
        items,
        visits,
        discounts,
        xrayUrl,
        locale,
        palette,
        templateId,
        currency,
        doctor: selectedDoctor,
        doctors: selectedDoctors,
      });
      setLastSavedSnapshot(currentSnapshot);
    }
    if (onLockReady) {
      await onLockReady();
    }
    setLocalStatus("ready");
  };

  const handleItemsChange = (newItems: StudioPlanItem[]) => {
    setItems(newItems);
    onItemsChangeProp?.(newItems);
  };
  const handleVisitsChange = (newVisits: StudioVisit[]) => {
    setVisits(newVisits);
    onVisitsChangeProp?.(newVisits);
  };
  const handleConditionsChange = (newConditions: Record<string, ToothCondition>) => {
    setConditions(newConditions);
    onConditionsChangeProp?.(newConditions);
  };

  const handleSwitchToTable = async () => {
    // 1. Immediately push all current studio state to parent callbacks
    onItemsChangeProp?.(items);
    onVisitsChangeProp?.(visits);
    onConditionsChangeProp?.(conditions);
    onDiscountsChangeProp?.(discounts);
    if (onPlanTitleChange) onPlanTitleChange(currentTitle);

    // 2. If there are unsaved modifications, save immediately
    if (hasUnsavedChanges && !isPlanLocked && onSave) {
      setIsLocalSaving(true);
      try {
        await onSave({ conditions, items, visits, discounts, xrayUrl });
        setLastSavedSnapshot(currentSnapshot);
      } catch (err) {
        console.error("Error auto-saving before switching to table:", err);
      } finally {
        setIsLocalSaving(false);
      }
    }

    // 3. Switch view mode to table
    if (onViewModeChange) {
      onViewModeChange("table");
    }
  };

  const currSymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";
  const activeStepIndex = Math.max(0, VALID_TABS.indexOf(activeTab));
  const diagnosisReady = true;
  const treatmentsReady = items.length > 0;
  const animationReady = true;
  const summaryReady = true;

  const [headerMount, setHeaderMount] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHeaderMount(document.getElementById("tp-header-context"));
  }, []);

  const headerMeta =
    headerMount &&
    createPortal(
      <>
        {/* Sol: Geri Dön + Klasik Tablo Geçiş Butonu + Hasta & Başlık Rozeti */}
        <div className="flex min-w-0 items-center gap-2.5 flex-wrap">
          {backHref ? (
            <Link
              href={backHref}
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs mr-0.5"
              title="Tedavi Planlarına Dön"
            >
              <ArrowLeft className="size-4" />
            </Link>
          ) : null}

          {onViewModeChange ? (
            <button
              type="button"
              onClick={handleSwitchToTable}
              className="group flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold px-3.5 py-2 text-xs border border-slate-800 shadow-xs hover:shadow-md transition-all duration-150 cursor-pointer active:scale-95"
              title="Klasik Tablo Görünümüne Geç"
              aria-label="Klasik Tablo Görünümüne Geç"
            >
              <Table className="size-3.5 text-blue-400" />
              <span>Klasik Tablo Görünümüne Geç</span>
              <ArrowRight className="size-3.5 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ) : null}

          {/* Hasta & Plan Başlığı Rozeti */}
          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-700 shadow-2xs">
            <User className="size-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-semibold text-slate-900">{patient.name}</span>
            <span className="h-3.5 w-px shrink-0 bg-slate-200" />
            {onPlanTitleChange && !isPlanLocked ? (
              <input
                type="text"
                disabled={isPlanLocked}
                value={currentTitle}
                onChange={(e) => {
                  setCurrentTitle(e.target.value);
                  onPlanTitleChange(e.target.value);
                }}
                placeholder="Plan Başlığı"
                className="bg-transparent font-medium text-slate-700 hover:text-slate-900 focus:text-slate-900 focus:outline-none w-32 sm:w-44 transition placeholder:text-slate-400"
                title="Plan Başlığını Düzenle"
              />
            ) : (
              <span className="truncate font-medium text-slate-700">
                {currentTitle || "Plan"}
              </span>
            )}
          </div>
        </div>

        {/* Sağ: İstatistik & Durum Rozeti */}
        <div className="flex shrink-0 items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs">
            <span>{visits.length} Seans</span>
            <span className="text-slate-300">•</span>
            <span>{items.length} Kalem</span>
          </div>

          {isPlanLocked ? (
            onUnlockPlan ? (
              <button
                type="button"
                onClick={() => setShowUnlockConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-2xs transition cursor-pointer"
                title="Planı düzenlemeye aç"
                aria-label="Kilidi Aç"
              >
                <Unlock className="size-3.5 text-amber-700" />
                <span>Kilidi Aç (Düzenle)</span>
              </button>
            ) : null
          ) : saveError ? (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-2xs transition cursor-pointer"
              title={`Kayıt hatası: ${saveError}. Tekrar denemek için tıklayın.`}
              aria-label="Tekrar Dene"
            >
              <AlertCircle className="size-3.5 text-rose-600" />
              <span>Tekrar Dene</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs">
              {isSavingActive ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-cyan-600" />
                  <span>Kaydediliyor...</span>
                </>
              ) : hasUnsavedChanges ? (
                <>
                  <span className="size-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  <span>Otomatik Kaydedildi</span>
                </>
              )}
            </span>
          )}
        </div>
      </>,
      headerMount
    );

  return (
    <div className="w-full font-sans text-slate-900 flex flex-col space-y-4">
      {headerMeta}

      {/* Soft step rail — gated, icon-led */}
      <div className="rounded-[1.5rem] bg-white p-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04]">
        <div className="mb-2.5 h-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0b1f4d] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: `${((activeStepIndex + 1) / STUDIO_STEPS.length) * 100}%`,
            }}
          />
        </div>
        <div
          role="tablist"
          aria-label="Tedavi planı adımları"
          className="flex gap-1.5 overflow-x-auto scrollbar-none"
        >
          {STUDIO_STEPS.map((tab, i) => {
            const isActive = activeTab === tab.id;
            const done = i < activeStepIndex;
            const locked = i > unlockedIndex;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-disabled={locked}
                disabled={locked}
                onClick={() => setActiveTab(tab.id)}
                className={`tp-tab group inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold sm:text-sm ${isActive
                  ? "bg-[#0b1f4d] text-white shadow-[0_10px_28px_-14px_rgba(11,31,77,0.45)]"
                  : locked
                    ? "cursor-not-allowed text-slate-300"
                    : done
                      ? "bg-slate-50 text-[#0b1f4d]"
                      : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                  }`}
              >
                {done && !isActive ? (
                  <Check className="size-4 shrink-0" strokeWidth={2.4} />
                ) : (
                  <Icon className="size-4 shrink-0 opacity-90" strokeWidth={1.9} />
                )}
                <span className="truncate">{tab.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main workspace */}
      <div className="w-full">
        {/* Module 1: Teşhis (Diagnosis) */}
        {activeTab === "diagnosis" && (
          <>
            <DiagnosisModule
              conditions={conditions}
              onConditionsChange={handleConditionsChange}
              xrayUrl={xrayUrl}
              onXrayChange={setXrayUrl}
              onUploadXray={onUploadXray}
              onDeleteXray={onDeleteXray}
              patientName={patient.name}
              isLocked={isPlanLocked}
            />
            <ContinueToBar
              label="Continue to Tedavi Planı"
              enabled={diagnosisReady}
              onClick={() => goContinue("diagnosis")}
            />
          </>
        )}

        {/* Module 2: Tedavi Planlama (Treatments) */}
        {activeTab === "treatments" && (
          <>
            <TreatmentsModule
              conditions={conditions}
              items={items}
              visits={visits}
              currency={currency}
              onItemsChange={handleItemsChange}
              onVisitsChange={handleVisitsChange}
              isLocked={isPlanLocked}
              onUnlockPlan={async () => {
                if (onUnlockPlan) {
                  const ok = await onUnlockPlan();
                  if (ok) setLocalStatus("draft");
                  return ok;
                }
                return false;
              }}
              treatmentsCatalog={treatmentsCatalog}
              priceMap={priceMap}
              discounts={discounts}
              onDiscountsChange={handleDiscountsChange}
              onLockReady={handleStudioLockAndReady}
            />
            <ContinueToBar
              label="Continue to 3D Simülasyon"
              enabled={treatmentsReady}
              hint="En az bir tedavi ekleyin"
              onClick={() => goContinue("treatments")}
            />
          </>
        )}

        {/* Module 3: 3D — mount only once unlocked so WebGL inits with real size */}
        {unlockedIndex >= 2 ? (
          <div className={activeTab === "animation" ? "block" : "hidden"}>
            <SimulationModule
              planItems={items}
              visits={visits}
              conditions={conditions}
              treatmentsCatalog={treatmentsCatalog}
              isActive={activeTab === "animation"}
            />
            {activeTab === "animation" ? (
              <ContinueToBar
                label="Continue to Akıllı Özet"
                enabled={animationReady}
                onClick={() => goContinue("animation")}
              />
            ) : null}
          </div>
        ) : null}

        {/* Özet Tab: Sol (Belgeye Özel Ayarlar & Plan Süreci) + Sağ (AI Analizi) */}
        {activeTab === "ai_summary" && (
          <>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
              <div className="xl:col-span-5">
                <PlanSettingsModule
                  doctors={doctorsList}
                  selectedDoctors={selectedDoctors}
                  onDoctorsChange={handleDoctorsChange}
                  locale={locale}
                  onLocaleChange={handleLocaleChange}
                  templateId={templateId}
                  onTemplateIdChange={handleTemplateIdChange}
                  currency={currency}
                  onCurrencyChange={handleCurrencyChange}
                  isLocked={isPlanLocked}
                />
              </div>
              <div className="xl:col-span-7">
                <AiSummaryModule
                  patient={patient}
                  clinic={clinic}
                  items={items}
                  conditions={conditions}
                  generalDiagnoses={generalDiagnoses}
                  visits={visits}
                  currency={currency}
                  onNavigateToOverview={() => goContinue("ai_summary")}
                />
              </div>
            </div>
            <ContinueToBar
              label="Continue to Hasta Sunumu"
              enabled={summaryReady}
              onClick={() => goContinue("ai_summary")}
            />
          </>
        )}

        {/* Module 4: Hasta Sunumu (Overview / Patient Microsite) */}
        {activeTab === "overview" && (
          <OverviewModule
            patient={patient}
            clinic={clinic}
            items={items}
            visits={visits}
            conditions={conditions}
            discounts={discounts}
            generalDiagnoses={generalDiagnoses}
            xrayUrl={xrayUrl}
            currency={currency}
            planId={planId}
            planTitle={currentTitle}
            planStatus={localStatus || planStatus}
            isLocked={isPlanLocked}
            onLockReady={handleStudioLockAndReady}
            onPatientDobChange={(dob) => setPatient({ ...patient, dob })}
            clinicSettings={effectiveClinicSettings}
            selectedDoctors={selectedDoctors}
          />
        )}
      </div>

      {/* Kilidi Aç Onay Modalı */}
      {showUnlockConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => !isUnlocking && setShowUnlockConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unlock-confirm-title"
            className="tp-modal-enter w-full max-w-xs rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
              <Unlock className="size-5" />
            </div>
            <h4
              id="unlock-confirm-title"
              className="mt-3.5 text-sm font-bold text-slate-900"
            >
              Emin misiniz?
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Planın kilidini açtığınızda plan tekrar düzenlenebilir taslak durumuna geçecektir.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={isUnlocking}
                onClick={() => setShowUnlockConfirm(false)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={isUnlocking}
                onClick={handleConfirmUnlock}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-600 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50"
              >
                {isUnlocking ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Unlock className="size-3.5" />
                )}
                <span>Kilidi Aç</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
