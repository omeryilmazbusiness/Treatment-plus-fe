"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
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
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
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
import { STUDIO_DICT } from "@/ui/i18n/dictionaries/studio";
import { STUDIO_UI_DICT } from "@/ui/i18n/dictionaries/studio-ui";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { DiagnosisModule } from "./diagnosis-module";
import { TreatmentsModule } from "./treatments-module";
import { SessionsModule } from "./sessions-module";
import { SimulationModule, DEFAULT_ANIMATION_STAGES } from "./simulation-module";
import { PlanSettingsModule } from "./plan-settings-module";
import { OverviewModule } from "./overview-module";

export type StudioTab = "diagnosis" | "treatments" | "sessions" | "animation" | "ai_summary" | "overview";
const VALID_TABS: StudioTab[] = ["diagnosis", "treatments", "sessions", "animation", "ai_summary", "overview"];

const STUDIO_STEPS: {
  id: StudioTab;
  title: string;
  icon: typeof Stethoscope;
  continueTo?: string;
}[] = [
    { id: "diagnosis", title: "Teşhis", icon: Stethoscope, continueTo: "Continue to Tedavi Planı" },
    { id: "treatments", title: "Tedavi", icon: Layers, continueTo: "Continue to Seanslar" },
    { id: "sessions", title: "Seanslar", icon: CalendarDays, continueTo: "Continue to 3D Simülasyon" },
    { id: "animation", title: "3D", icon: Sparkles, continueTo: "Continue to Belge Ayarları" },
    { id: "ai_summary", title: "Belge Ayarları", icon: SlidersHorizontal, continueTo: "Continue to Hasta Sunumu" },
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
  pdfQuotaChargedAt?: string;
  freeEditsUsed?: number;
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
  treatmentsCatalog?: Treatment[];
  priceMap?: Map<string, number>;
  clinicSettings?: ClinicSettings;
  allowsWebPresentation?: boolean;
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
  pdfQuotaChargedAt,
  freeEditsUsed = 0,
  onUnlockPlan,
  onLockReady,
  onSave,
  onItemsChange: onItemsChangeProp,
  onVisitsChange: onVisitsChangeProp,
  onConditionsChange: onConditionsChangeProp,
  isSaving = false,
  backHref = "/app/plans",
  embedded = false,
  treatmentsCatalog,
  priceMap,
  initialTab,
  clinicSettings,
  allowsWebPresentation = false,
}: TreatmentStudioProps) {
  const { locale: uiLocale } = useUiLocale();
  const studioDict = STUDIO_DICT[uiLocale];
  // Navigation & Tabs with URL and Storage Persistence
  const [activeTab, setActiveTabState] = useState<StudioTab>(initialTab || "diagnosis");
  const [unlockedIndex, setUnlockedIndex] = useState(() => {
    const initiallyLocked = Boolean(
      isLockedProp ?? (planStatus && planStatus.toLowerCase() !== "draft")
    );
    if (initiallyLocked) return VALID_TABS.length - 1;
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
      const nextUnlocked = Math.max(unlockedIndex, idx + 1);
      setUnlockedIndex(nextUnlocked);
      setActiveTabState(next);
      persistTab(next, nextUnlocked);
    },
    [persistTab, unlockedIndex]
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
        setUnlockedIndex((prev) => Math.max(prev, idx, Number.isFinite(unlockIdx) ? unlockIdx : 0));
        setActiveTabState(urlTab);
        return;
      }
      const storageKey = planId ? `tp_plan_${planId}_tab` : "tp_studio_active_tab";
      const storedTab = (
        planId ? localStorage.getItem(storageKey) : sessionStorage.getItem(storageKey)
      ) as StudioTab;
      if (storedTab && VALID_TABS.includes(storedTab)) {
        const idx = VALID_TABS.indexOf(storedTab);
        setUnlockedIndex((prev) => Math.max(prev, idx, Number.isFinite(unlockIdx) ? unlockIdx : 0));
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
  const [unlockNowMs, setUnlockNowMs] = useState(0);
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
        date: x.visitDate || "",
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

  const currSymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";
  const activeStepIndex = Math.max(0, VALID_TABS.indexOf(activeTab));
  const diagnosisReady = true;
  const treatmentsReady = items.length > 0;
  const sessionsReady = items.length > 0;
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
        {/* Sol: Geri Dön + Hasta & Başlık Rozeti */}
        <div className="flex min-w-0 items-center gap-2.5 flex-wrap">
          {backHref ? (
            <Link
              href={backHref}
              className="mr-0.5 hidden size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-2xs transition hover:border-slate-300 hover:text-slate-900 sm:flex"
              title="Tedavi Planlarına Dön"
            >
              <ArrowLeft className="size-4" />
            </Link>
          ) : null}

          {/* Hasta & Plan Başlığı Rozeti */}
          <div className="flex max-w-full min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-700 shadow-2xs sm:gap-2 sm:px-3">
            <User className="size-3.5 shrink-0 text-slate-400" />
            <span className="max-w-[110px] truncate font-semibold text-slate-900 sm:max-w-none">{patient.name}</span>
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
                className="w-24 min-w-0 bg-transparent font-medium text-slate-700 hover:text-slate-900 focus:text-slate-900 focus:outline-none sm:w-44 transition placeholder:text-slate-400"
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
        <div
          className={`shrink-0 flex-wrap items-center gap-2 ${
            (isPlanLocked && onUnlockPlan) || saveError ? "flex" : "hidden sm:flex"
          }`}
        >
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs">
            <span>{STUDIO_UI_DICT[uiLocale].header.visitsCount(visits.length)}</span>
            <span className="text-slate-300">•</span>
            <span>{STUDIO_UI_DICT[uiLocale].header.itemsCount(items.length)}</span>
          </div>

          {isPlanLocked ? (
            onUnlockPlan ? (
              <button
                type="button"
                onClick={() => {
                  setUnlockNowMs(Date.now());
                  setShowUnlockConfirm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-2xs transition cursor-pointer"
                title={STUDIO_UI_DICT[uiLocale].header.unlockToEdit}
                aria-label={STUDIO_UI_DICT[uiLocale].header.unlockToEdit}
              >
                <Unlock className="size-3.5 text-amber-700" />
                <span>{STUDIO_UI_DICT[uiLocale].header.unlockToEdit}</span>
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
            <span className="hidden items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs sm:inline-flex">
              {isSavingActive ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-cyan-600" />
                  <span>{STUDIO_UI_DICT[uiLocale].header.saving}</span>
                </>
              ) : hasUnsavedChanges ? (
                <>
                  <span className="size-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>{STUDIO_UI_DICT[uiLocale].header.saving}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  <span>{STUDIO_UI_DICT[uiLocale].header.saved}</span>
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

      {/* Soft step rail — gated in draft mode, free tab bar when locked */}
      <div className="rounded-[1.5rem] bg-white p-2 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] md:p-3">
        {!isPlanLocked ? (
          <div className="mb-2.5 h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0b1f4d] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${((Math.max(activeStepIndex, unlockedIndex) + 1) / STUDIO_STEPS.length) * 100}%`,
              }}
            />
          </div>
        ) : null}
        <div
          role="tablist"
          aria-label="Tedavi planı adımları"
          className="no-scrollbar flex gap-1.5 overflow-x-auto"
        >
          {STUDIO_STEPS.map((tab, i) => {
            const isActive = activeTab === tab.id;
            const locked = !isPlanLocked && i > unlockedIndex;
            const done = !isPlanLocked && i < unlockedIndex;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-disabled={locked}
                aria-label={tab.title}
                title={tab.title}
                disabled={locked}
                onClick={() => setActiveTab(tab.id)}
                className={`tp-tab group inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-2 py-2.5 text-xs font-semibold sm:text-sm md:px-3 ${isActive
                  ? "bg-[#0b1f4d] text-white shadow-[0_10px_28px_-14px_rgba(11,31,77,0.45)]"
                  : locked
                    ? "cursor-not-allowed text-slate-300"
                    : done
                      ? "bg-slate-50 text-[#0b1f4d] hover:bg-slate-100"
                      : "bg-slate-50/80 text-slate-700 hover:bg-slate-100 hover:text-[#0b1f4d]"
                  }`}
              >
                {done && !isActive ? (
                  <Check className="size-4 shrink-0" strokeWidth={2.4} />
                ) : (
                  <Icon className="size-4 shrink-0 opacity-90" strokeWidth={1.9} />
                )}
                <span className="hidden truncate md:inline">{studioDict.steps[tab.id]}</span>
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
              label={studioDict.continueTo.diagnosis}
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
              label={studioDict.continueTo.treatments}
              enabled={treatmentsReady}
              hint="En az bir tedavi ekleyin"
              onClick={() => goContinue("treatments")}
            />
          </>
        )}

        {/* Module 3: Seanslar & Fiyatlandırma (Sessions & Dates) */}
        {activeTab === "sessions" && (
          <>
            <SessionsModule
              visits={visits}
              items={items}
              discounts={discounts}
              currency={currency}
              treatmentsCatalog={treatmentsCatalog}
              priceMap={priceMap}
              isLocked={isPlanLocked}
              onVisitsChange={handleVisitsChange}
              onItemsChange={handleItemsChange}
              onDiscountsChange={handleDiscountsChange}
            />
            <ContinueToBar
              label={studioDict.continueTo.sessions}
              enabled={sessionsReady}
              hint="En az bir tedavi ekleyin"
              onClick={() => goContinue("sessions")}
            />
          </>
        )}

        {/* Module 4: 3D — mount only once unlocked so WebGL inits with real size */}
        {unlockedIndex >= VALID_TABS.indexOf("animation") ? (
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
                label={studioDict.continueTo.animation}
                enabled={animationReady}
                onClick={() => goContinue("animation")}
              />
            ) : null}
          </div>
        ) : null}

        {/* Belge Ayarları Tab */}
        {activeTab === "ai_summary" && (
          <>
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
            <ContinueToBar
              label={studioDict.continueTo.ai_summary}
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
            pdfQuotaChargedAt={pdfQuotaChargedAt}
            freeEditsUsed={freeEditsUsed}
            onLockReady={handleStudioLockAndReady}
            onPatientDobChange={(dob) => setPatient({ ...patient, dob })}
            clinicSettings={effectiveClinicSettings}
            selectedDoctors={selectedDoctors}
            allowsWebPresentation={allowsWebPresentation}
          />
        )}
      </div>

      {/* Kilidi Aç Onay Modalı */}
      {showUnlockConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-md transition-all duration-300"
          onClick={() => !isUnlocking && setShowUnlockConfirm(false)}
        >
          {(() => {
            const MAX_EDITS = 3;
            const WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
            const hasBeenCharged = Boolean(pdfQuotaChargedAt);
            const remEdits = Math.max(0, MAX_EDITS - (freeEditsUsed || 0));
            const chargedMs = pdfQuotaChargedAt ? Date.parse(pdfQuotaChargedAt) : NaN;
            const remMs =
              hasBeenCharged && Number.isFinite(chargedMs)
                ? Math.max(0, chargedMs + WINDOW_MS - unlockNowMs)
                : 0;
            const editsExhausted = hasBeenCharged && remEdits <= 0;
            const timeExhausted = hasBeenCharged && remMs <= 0;
            const needsCredit = hasBeenCharged && (editsExhausted || timeExhausted);
            const expiredReason =
              editsExhausted && timeExhausted
                ? "3 düzenleme hakkı ve 3 günlük süre doldu"
                : editsExhausted
                  ? "3 düzenleme hakkı doldu"
                  : "3 günlük süre doldu";

            let timeStr = "Süre doldu";
            if (remMs > 0) {
              const totalMins = Math.ceil(remMs / 60000);
              const days = Math.floor(totalMins / (60 * 24));
              const hours = Math.floor((totalMins % (60 * 24)) / 60);
              const mins = totalMins % 60;
              if (days > 0) {
                timeStr = hours > 0 ? `${days} gün ${hours} saat` : `${days} gün`;
              } else if (hours > 0) {
                timeStr = `${hours} saat`;
              } else {
                timeStr = `${Math.max(1, mins)} dk`;
              }
            }

            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="unlock-confirm-title"
                className="tp-modal-enter max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-2xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 hidden size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/60 sm:flex">
                  <Unlock className="size-5" />
                </div>

                <h4
                  id="unlock-confirm-title"
                  className="text-base font-bold text-slate-900"
                >
                  Planın Kilidini Açmak İstiyor musunuz?
                </h4>

                {/* Genel Kredi & Düzenleme Kuralı */}
                <div className="mt-3.5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-xs text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    <span>
                      Belge başına <strong>1 kredi</strong> kullanılır; PDF ve Web sunumu tek krediye dahildir.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-[#0b1f4d]" />
                    <span>
                      Kilitledikten sonra <strong>3 kez veya 3 gün</strong> içinde ücretsiz düzenleme yapabilirsiniz; hangisi önce dolarsa sonraki kilitlemede <strong>1 kredi daha</strong> düşer.
                    </span>
                  </div>
                </div>

                {/* Bu Belge İçin Kalan Hak / Kredi Bilgisi */}
                {hasBeenCharged ? (
                  !needsCredit ? (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs leading-relaxed text-emerald-950">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-bold">Ücretsiz düzenleme hakkınız devam ediyor</p>
                        <p className="mt-0.5 text-[11px] text-emerald-900/90">
                          Kalan hak: <strong>{remEdits} / {MAX_EDITS} düzenleme</strong> · Kalan süre: <strong>{timeStr}</strong>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200/80 bg-rose-50/80 p-3 text-xs leading-relaxed text-rose-950">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Ücretsiz haklarınız doldu — yeniden kilitlemede 1 kredi düşer</p>
                        <p className="mt-0.5 text-[11px] text-rose-900/90">
                          Bu belge için <strong>{expiredReason}</strong>. Planı düzenleyip tekrar onayladığınızda <strong>1 kredi daha</strong> kullanılır ve yeni <strong>3 hak / 3 gün</strong> süresi başlar.
                        </p>
                      </div>
                    </div>
                  )
                ) : null}

                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isUnlocking}
                    onClick={() => setShowUnlockConfirm(false)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 sm:py-2"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    disabled={isUnlocking}
                    onClick={handleConfirmUnlock}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50 sm:py-2"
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
            );
          })()}
        </div>
      )}
    </div>
  );
}
