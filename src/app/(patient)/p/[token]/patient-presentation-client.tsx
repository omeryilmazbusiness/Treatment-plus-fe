"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  HeartHandshake,
  Info,
  Layers,
  Loader2,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  X,
} from "lucide-react";

import type { UltimatePlanDTO } from "@/modules/share/domain/share";
import {
  acceptPublicPlanAction,
  recordPublicEventAction,
} from "@/app/(clinic)/app/plans/actions";
import {
  AnatomicalToothSvg,
  LOWER_TEETH_FDI,
  TOOTH_METADATA,
  UPPER_TEETH_FDI,
} from "@/ui/treatment-studio/anatomical-tooth-svg";
import { SimulationModule } from "@/ui/treatment-studio/simulation-module";
import type {
  StudioPlanItem,
  StudioVisit,
  ToothCondition,
} from "@/ui/treatment-studio/types";
import { resolveBookletConfig } from "@/ui/pdf-templates/booklet-pages";
import { resolvePdfDoctors } from "@/ui/pdf-templates/doctor-resolver";
import {
  ALL_FDI_TEETH,
  extractTeethFromItem,
  inferActionFromItem,
  resolvePatientDiagnosisMap,
  type PlannedToothAction,
} from "@/ui/pdf-templates/pages24/pdf-odontogram";
import { PDF_PALETTES } from "@/ui/pdf-templates/palettes";
import type {
  PaletteKey,
  PdfPlanData,
  TreatmentItem,
} from "@/ui/pdf-templates/types";

import {
  getPresentationCopy,
  getToothName,
  getToothStatusMap,
  localizeClinicSlogan,
  localizeVisitLabel,
  resolvePresentationLocale,
  resolveWebTheme,
  type ToothConditionKey,
} from "./presentation-copy";
import {
  AboutClinicAndStatsSection,
  ClinicExperienceShowcase,
  ClinicalDiagnosisSummary,
  ContactAndLegalFooter,
  TargetSmileSection,
  ThemeHeroMotif,
  TreatmentGuidesAndCareSection,
} from "./presentation-sections";
import {
  buildPresentationChapters,
  PresentationScrollExperience,
} from "./presentation-scroll-experience";

interface Props {
  data: UltimatePlanDTO;
  token: string;
}

function formatCurrency(
  amountKurus?: number,
  currency: string = "TRY",
  locale: string = "tr"
): string {
  const major = (amountKurus || 0) / 100;
  const symbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";
  const numLocale =
    locale === "en"
      ? "en-US"
      : locale === "ar"
        ? "ar-SA"
        : locale === "ru"
          ? "ru-RU"
          : "tr-TR";
  return (
    new Intl.NumberFormat(numLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major) +
    " " +
    symbol
  );
}

function formatVisitDate(raw?: string, locale: string = "tr"): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    if (!Number.isNaN(date.getTime())) {
      const dateLocale =
        locale === "en"
          ? "en-GB"
          : locale === "ar"
            ? "ar-SA"
            : locale === "ru"
              ? "ru-RU"
              : "tr-TR";
      return date.toLocaleDateString(dateLocale, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }
  return trimmed;
}

const LEGEND_KEYS: ToothConditionKey[] = [
  "intact",
  "missing",
  "caries",
  "filled",
  "root_canal",
  "crown",
  "bridge",
  "implant",
];

function applyActionsToCondition(
  actions: PlannedToothAction[],
  fallback: ToothCondition
): { condition: ToothCondition; isExtracted: boolean } {
  if (actions.includes("implant")) {
    return {
      condition: "implant",
      isExtracted: actions.includes("extraction"),
    };
  }
  if (actions.includes("bridge")) {
    return { condition: "bridge", isExtracted: false };
  }
  if (actions.includes("crown") || actions.includes("veneer")) {
    return { condition: "crown", isExtracted: false };
  }
  if (actions.includes("root_canal")) {
    return { condition: "root_canal", isExtracted: false };
  }
  if (actions.includes("filling")) {
    return { condition: "filled", isExtracted: false };
  }
  if (actions.includes("extraction")) {
    return { condition: "missing", isExtracted: true };
  }
  return {
    condition: fallback === "missing" ? "implant" : fallback,
    isExtracted: false,
  };
}

export function PatientPresentationClient({ data, token }: Props) {
  const plan = useMemo(
    () => data?.plan || ({} as UltimatePlanDTO["plan"]),
    [data?.plan]
  );
  const clinic = useMemo(
    () => data?.clinic || ({} as UltimatePlanDTO["clinic"]),
    [data?.clinic]
  );
  const initialAccepted = Boolean(data?.accepted);

  const locale = resolvePresentationLocale(plan?.locale, clinic?.locale);
  const copy = useMemo(() => getPresentationCopy(locale), [locale]);
  const statusMap = useMemo(() => getToothStatusMap(locale), [locale]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const prevLang = document.documentElement.lang;
    const prevDir = document.documentElement.dir;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    return () => {
      document.documentElement.lang = prevLang;
      document.documentElement.dir = prevDir;
    };
  }, [locale]);

  const paletteKeyRaw = (plan?.palette || clinic?.palette || "navy")
    .trim()
    .toLowerCase();
  const paletteKey: PaletteKey =
    paletteKeyRaw === "forest" ||
    paletteKeyRaw === "rose" ||
    paletteKeyRaw === "slate"
      ? paletteKeyRaw
      : "navy";
  const palette = PDF_PALETTES[paletteKey];
  const rawTemplateId =
    plan?.situation?.template_id || clinic?.template_id || "klinik-minimal";
  const webTheme = useMemo(
    () => resolveWebTheme(rawTemplateId, palette),
    [rawTemplateId, palette]
  );
  const brandPrimary = webTheme.primary;

  const visits = useMemo(
    () => (Array.isArray(plan?.visits) ? plan.visits : []),
    [plan]
  );

  const allItems = useMemo(() => {
    const list: Array<
      UltimatePlanDTO["plan"]["items"][number] & { visitTitle?: string }
    > = [];
    visits.forEach((v, vIdx) => {
      const parentVisitId = v?.id || `visit-${vIdx + 1}`;
      if (Array.isArray(v?.items)) {
        v.items.forEach((it) => {
          list.push({
            ...it,
            visit_id: it.visit_id || parentVisitId,
            visitTitle: localizeVisitLabel(v.title, vIdx, "visit", locale),
          });
        });
      }
    });
    if (list.length === 0 && Array.isArray(plan?.items)) {
      return plan.items;
    }
    return list;
  }, [visits, plan, locale]);

  // Build PdfPlanData bridge so we reuse the EXACT PDF algorithms (resolveBookletConfig & resolvePatientDiagnosisMap)
  const pdfEquivalentData = useMemo<PdfPlanData>(() => {
    const toTreatmentItem = (
      it: UltimatePlanDTO["plan"]["items"][number]
    ): TreatmentItem => ({
      name: it.treatment_name || "",
      treatmentName: it.treatment_name || "",
      toothNumber: it.tooth_number,
      teeth: it.teeth,
      description: it.description || "",
      quantity: it.quantity || 1,
      unitPrice: it.unit_price || 0,
      amount: (it.unit_price || 0) * (it.quantity || 1),
      isPackage: it.is_package,
    });

    return {
      clinicName: clinic?.name || "",
      currency: (plan?.currency as "TRY" | "EUR" | "USD") || "TRY",
      locale,
      palette: paletteKey,
      templateId: webTheme.templateId,
      showMotifs: Boolean(clinic?.show_motifs),
      labImageUrl: clinic?.lab?.image_key ? `/api/media/${clinic.lab.image_key}` : null,
      awardImageUrl: clinic?.awards?.badge_keys?.[0]
        ? `/api/media/${clinic.awards.badge_keys[0]}`
        : null,
      hotelImageUrl: clinic?.hotel?.image_key
        ? `/api/media/${clinic.hotel.image_key}`
        : null,
      diagnoses: (plan?.situation?.tooth_findings || []).map((tf) => ({
        toothNumber: tf.tooth,
        condition: tf.status,
        note: tf.note,
        status: (tf.status as PdfPlanData["diagnoses"] extends Array<infer U>
          ? U extends { status: infer S }
            ? S
            : never
          : never) || "intact",
      })),
      generalDiagnoses: plan?.situation?.general_diagnoses || plan?.diagnoses || [],
      items: allItems.map(toTreatmentItem),
      visits: visits.map((v) => ({
        id: v.id,
        title: v.title,
        phaseLabel: v.phase_label,
        visitDate: v.visit_date,
        chartTeeth: v.chart_teeth,
        items: (v.items || []).map(toTreatmentItem),
      })),
    };
  }, [clinic, plan, locale, paletteKey, webTheme.templateId, allItems, visits]);

  // Exact PDF booklet algorithm (treatment guides, All-on-4, Permanent Bridge)
  const bookletConfig = useMemo(
    () => resolveBookletConfig(pdfEquivalentData),
    [pdfEquivalentData]
  );

  // Exact PDF doctor resolution algorithm (enriches plan doctors from clinic team directory)
  const resolvedDoctors = useMemo(
    () =>
      resolvePdfDoctors({
        planDoctors: plan?.situation?.doctors,
        planDoctor: plan?.situation?.doctor,
        clinicTeam: clinic?.team,
        clinicDoctor: clinic?.doctor,
        resolveMediaUrl: (key) => (key ? `/api/media/${key}` : null),
      }),
    [plan, clinic]
  );

  const primaryDoctor = resolvedDoctors[0];
  const doctorStats = Array.isArray(primaryDoctor?.stats)
    ? primaryDoctor.stats
    : [];
  const reviews = Array.isArray(clinic?.reviews) ? clinic.reviews : [];
  const beforeAfterCases =
    Array.isArray(data?.before_after) && data.before_after.length > 0
      ? data.before_after
      : Array.isArray(clinic?.before_after)
        ? clinic.before_after
        : [];

  const cta = clinic?.cta || {
    whatsapp_number: "",
    whatsapp_message: "",
    phone_number: "",
    booking_url: "",
    enable_acceptance: true,
  };

  // Acceptance state
  const [accepted, setAccepted] = useState(initialAccepted);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [signatureInput, setSignatureInput] = useState(plan?.patient_name || "");
  const [acceptLoading, setAcceptLoading] = useState(false);
  const [acceptError, setAcceptError] = useState("");

  // 3D Viz Modal state
  const [show3DModal, setShow3DModal] = useState(false);

  // Interactive Dental Map State: "diagnosis" (Page 8) | "all" (Final) | visit.id (Pages 10/12)
  const [selectedVisitFilter, setSelectedVisitFilter] = useState<string>(
    visits.length > 0 ? "all" : "diagnosis"
  );
  const [selectedTooth, setSelectedTooth] = useState<string | null>(null);

  // Exact PDF Page 8 & 9 diagnosis map + item-to-tooth extraction (supports ranges like 16-26 & parentheses)
  const {
    diagMap,
    toothTreatmentsMap,
    toothFindingsMap,
    toothConditions,
    allTreatedTeeth,
  } = useMemo(() => {
    const resolvedDiag = resolvePatientDiagnosisMap(pdfEquivalentData);
    const tMap: Record<
      string,
      Array<{ treatmentName: string; visitTitle: string; quantity: number }>
    > = {};
    const fMap: Record<string, { status: string; note: string }> = {};
    const condMap: Record<string, ToothConditionKey> = {};
    const treatedSet = new Set<string>();

    // Populate base clinical diagnosis conditions from PDF diagnosis map
    for (const tooth of ALL_FDI_TEETH) {
      const entry = resolvedDiag[tooth];
      if (entry && entry.condition !== "intact") {
        condMap[tooth] = entry.condition;
        fMap[tooth] = {
          status: entry.label,
          note: entry.note || "",
        };
        treatedSet.add(tooth);
      }
    }

    // Collect treatments using exact PDF extractTeethFromItem (handles ranges & parentheses)
    const registerItems = (
      items: UltimatePlanDTO["plan"]["items"],
      visitTitle: string
    ) => {
      items.forEach((it) => {
        const extracted = extractTeethFromItem({
          name: it.treatment_name || "",
          treatmentName: it.treatment_name || "",
          toothNumber: it.tooth_number,
          teeth: it.teeth,
          amount: 0,
        });
        extracted.forEach((t) => {
          treatedSet.add(t);
          if (!tMap[t]) tMap[t] = [];
          tMap[t].push({
            treatmentName: it.treatment_name || "Tedavi",
            visitTitle,
            quantity: it.quantity || 1,
          });
        });
      });
    };

    if (visits.length > 0) {
      visits.forEach((v, vIdx) => {
        const vTitle = localizeVisitLabel(v.title, vIdx, "visit", locale);
        (v.chart_teeth || []).forEach((t) => {
          const clean = t.trim();
          if (clean) treatedSet.add(clean);
        });
        registerItems(v.items || [], vTitle);
      });
    } else if (Array.isArray(plan?.items)) {
      registerItems(plan.items, copy.planning);
    }

    return {
      diagMap: resolvedDiag,
      toothTreatmentsMap: tMap,
      toothFindingsMap: fMap,
      toothConditions: condMap,
      allTreatedTeeth: Array.from(treatedSet),
    };
  }, [pdfEquivalentData, visits, plan, locale, copy.planning]);

  // Exact PDF Visit Progression Algorithm (mirrors PdfVisitOdontogram for diagnosis / visit N / final state)
  const odontogramVisualMap = useMemo(() => {
    const result: Record<
      string,
      {
        condition: ToothCondition;
        isHighlighted: boolean;
        isExtracted: boolean;
      }
    > = {};

    const collectActions = (
      items: UltimatePlanDTO["plan"]["items"],
      chartTeeth?: string[]
    ) => {
      const actionsByTooth = new Map<string, PlannedToothAction[]>();
      const highlighted = new Set<string>(chartTeeth || []);
      for (const it of items) {
        const tItem: TreatmentItem = {
          name: it.treatment_name || "",
          treatmentName: it.treatment_name || "",
          toothNumber: it.tooth_number,
          teeth: it.teeth,
          amount: 0,
        };
        const teeth = extractTeethFromItem(tItem);
        const action = inferActionFromItem(tItem);
        for (const t of teeth) {
          highlighted.add(t);
          const list = actionsByTooth.get(t) || [];
          if (!list.includes(action)) list.push(action);
          actionsByTooth.set(t, list);
        }
      }
      return { actionsByTooth, highlighted };
    };

    if (selectedVisitFilter === "diagnosis") {
      for (const t of ALL_FDI_TEETH) {
        const base = (diagMap[t]?.condition || "intact") as ToothCondition;
        result[t] = {
          condition: base,
          isHighlighted: base !== "intact",
          isExtracted: base === "missing",
        };
      }
      return result;
    }

    const activeVisitIdx =
      selectedVisitFilter === "all"
        ? visits.length - 1
        : visits.findIndex((v) => v.id === selectedVisitFilter);

    // Accumulate prior visits' actions
    const priorActionsByTooth = new Map<string, PlannedToothAction[]>();
    if (selectedVisitFilter !== "all" && activeVisitIdx > 0) {
      for (let i = 0; i < activeVisitIdx; i++) {
        const v = visits[i];
        if (!v) continue;
        const { actionsByTooth } = collectActions(v.items || [], v.chart_teeth);
        actionsByTooth.forEach((acts, t) => {
          const existing = priorActionsByTooth.get(t) || [];
          acts.forEach((a) => {
            if (!existing.includes(a)) existing.push(a);
          });
          priorActionsByTooth.set(t, existing);
        });
      }
    }

    // Current scope items (single visit or all items)
    const activeItems =
      selectedVisitFilter === "all"
        ? allItems
        : visits[activeVisitIdx]?.items || [];
    const activeChartTeeth =
      selectedVisitFilter === "all"
        ? visits.flatMap((v) => v.chart_teeth || [])
        : visits[activeVisitIdx]?.chart_teeth || [];

    const { actionsByTooth, highlighted } = collectActions(
      activeItems,
      activeChartTeeth
    );

    for (const t of ALL_FDI_TEETH) {
      const base = (diagMap[t]?.condition || "intact") as ToothCondition;
      const curActions = actionsByTooth.get(t) || [];
      const priorActions = priorActionsByTooth.get(t) || [];

      if (curActions.length > 0) {
        const applied = applyActionsToCondition(curActions, base);
        result[t] = {
          condition: applied.condition,
          isHighlighted: true,
          isExtracted: applied.isExtracted,
        };
      } else if (highlighted.has(t)) {
        result[t] = {
          condition:
            base === "missing" ? "implant" : base === "caries" ? "filled" : base,
          isHighlighted: true,
          isExtracted: false,
        };
      } else if (priorActions.length > 0) {
        const applied = applyActionsToCondition(priorActions, base);
        result[t] = {
          condition: applied.condition,
          isHighlighted: false,
          isExtracted: false,
        };
      } else {
        result[t] = {
          condition: base,
          isHighlighted: false,
          isExtracted: false,
        };
      }
    }

    return result;
  }, [selectedVisitFilter, diagMap, visits, allItems]);

  // Condition counts for the active odontogram view (mirrors PDF Page 8 legend counts)
  const activeConditionCounts = useMemo(() => {
    const counts: Partial<Record<ToothConditionKey, number>> = {};
    for (const t of ALL_FDI_TEETH) {
      const c = (odontogramVisualMap[t]?.condition || "intact") as ToothConditionKey;
      counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  }, [odontogramVisualMap]);

  const generalDiagnoses = useMemo(() => {
    const fromSit = Array.isArray(plan?.situation?.general_diagnoses)
      ? plan.situation.general_diagnoses
      : [];
    const fromPlan = Array.isArray(plan?.diagnoses) ? plan.diagnoses : [];
    const merged = fromSit.length > 0 ? fromSit : fromPlan;
    return merged.map((d) => d.trim()).filter(Boolean);
  }, [plan]);

  useEffect(() => {
    if (!selectedTooth && allTreatedTeeth.length > 0) {
      setSelectedTooth(allTreatedTeeth[0] ?? null);
    }
  }, [allTreatedTeeth, selectedTooth]);

  useEffect(() => {
    let isPreview = false;
    let previewStyleEl: HTMLStyleElement | null = null;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      isPreview = params.get("preview") === "1";
      if (isPreview) {
        previewStyleEl = document.createElement("style");
        previewStyleEl.setAttribute("data-tp-preview-scrollbar", "hidden");
        previewStyleEl.textContent = `
          html, body {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
          }
          html::-webkit-scrollbar, body::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
        `;
        document.head.appendChild(previewStyleEl);
      }
      const hash = window.location.hash.toLowerCase();
      const shouldAutoOpen3D =
        params.get("viz") === "1" ||
        params.get("sim") === "1" ||
        params.get("3d") === "1" ||
        params.get("view") === "3d" ||
        hash === "#3d" ||
        hash === "#viz" ||
        hash === "#simulation";

      if (shouldAutoOpen3D) {
        setShow3DModal(true);
        if (token && !isPreview) {
          recordPublicEventAction(token, "viz_played", { source: "qr_direct" });
        }
      }
    }

    if (token && !isPreview) {
      recordPublicEventAction(token, "opened", {
        screen_width: typeof window !== "undefined" ? window.innerWidth : 0,
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "",
      });
    }

    return () => {
      previewStyleEl?.remove();
    };
  }, [token]);

  const handleTrackCTA = (ctaType: string) => {
    if (!token) return;
    recordPublicEventAction(token, "cta", { cta: ctaType });
  };

  const handleTrackPdfDownload = () => {
    if (!token) return;
    recordPublicEventAction(token, "pdf_downloaded", {});
  };

  const handleOpen3D = () => {
    if (token) {
      recordPublicEventAction(token, "viz_played", {});
    }
    setShow3DModal(true);
  };

  const handleAcceptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sig = signatureInput.trim();
    if (!sig || !token) return;
    setAcceptLoading(true);
    setAcceptError("");
    const res = await acceptPublicPlanAction(token, sig);
    setAcceptLoading(false);
    if (res.success) {
      setAccepted(true);
      setShowAcceptModal(false);
    } else {
      setAcceptError(res.error || copy.acceptErrorDefault);
    }
  };

  useEffect(() => {
    if (!show3DModal && !showAcceptModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (show3DModal) setShow3DModal(false);
        if (showAcceptModal && !acceptLoading) setShowAcceptModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [show3DModal, showAcceptModal, acceptLoading]);

  const mappedVisits = useMemo<StudioVisit[]>(() => {
    return visits.map((v, idx) => ({
      id: v.id || `visit-${idx + 1}`,
      orderNum: v.order_num ?? idx + 1,
      title: localizeVisitLabel(v.title, idx, "visit", locale),
      phaseLabel: localizeVisitLabel(v.phase_label, idx, "phase", locale),
      visitDate: v.visit_date || "",
      healingNote: v.healing_note || "",
      chartTeeth: Array.isArray(v.chart_teeth) ? v.chart_teeth : [],
    }));
  }, [visits, locale]);

  const mappedPlanItems = useMemo<StudioPlanItem[]>(() => {
    const firstVisitId = mappedVisits[0]?.id || "v-default";
    return allItems.map((it, idx) => {
      const teeth = extractTeethFromItem({
        name: it.treatment_name || "",
        treatmentName: it.treatment_name || "",
        toothNumber: it.tooth_number,
        teeth: it.teeth,
        amount: 0,
      });
      return {
        id: it.id || `item-${idx + 1}`,
        visitId: it.visit_id || firstVisitId,
        treatmentName: it.treatment_name || copy.treatmentFallback,
        treatmentType: "other",
        teeth,
        quantity: it.quantity || 1,
        unitPrice: it.unit_price || 0,
        animationCode: it.animation_code,
        description: it.description || "",
      };
    });
  }, [allItems, mappedVisits, copy.treatmentFallback]);

  const cleanPhone = (cta.phone_number || clinic?.phone || "").replace(
    /[^\d]/g,
    ""
  );
  const cleanWhatsApp = (cta.whatsapp_number || clinic?.phone || "").replace(
    /[^\d]/g,
    ""
  );

  const patientDisplayName = plan?.patient_name || copy.defaultPatientName;
  const clinicDisplayName = clinic?.name || "Treatment Plus";
  const localizedSlogan = localizeClinicSlogan(clinic?.slogan, locale);
  const planDateStr = plan?.created_at
    ? new Date(plan.created_at).toLocaleDateString(
        locale === "en"
          ? "en-GB"
          : locale === "ar"
            ? "ar-SA"
            : locale === "ru"
              ? "ru-RU"
              : "tr-TR",
        { day: "2-digit", month: "short", year: "numeric" }
      )
    : "";

  const waMessage = encodeURIComponent(
    cta.whatsapp_message ||
      copy.whatsappGreetingTemplate(clinicDisplayName, patientDisplayName)
  );
  const waUrl = cleanWhatsApp
    ? `https://wa.me/${cleanWhatsApp}?text=${waMessage}`
    : "";

  const hasWelcomeSection = Boolean(
    plan?.welcome_letter || clinic?.welcome_body || clinic?.coordinator_key
  );
  const hasClinicOrTeamSection = Boolean(
    clinic?.about_text ||
      clinic?.about_key ||
      (Array.isArray(clinic?.highlights) && clinic.highlights.length > 0) ||
      resolvedDoctors.length > 0
  );
  const hasSmileOrExperienceSection = Boolean(
    bookletConfig.treatmentGuides.length > 0 ||
      bookletConfig.showAllOn4 ||
      bookletConfig.showPermanentBridge ||
      clinic?.smile_result_key ||
      beforeAfterCases.length > 0 ||
      clinic?.lab?.title ||
      clinic?.lab?.image_key ||
      clinic?.awards?.text ||
      (clinic?.awards?.badge_keys && clinic.awards.badge_keys.length > 0) ||
      clinic?.hotel?.name ||
      clinic?.hotel?.text ||
      clinic?.hotel?.image_key
  );

  const presentationChapters = useMemo(
    () =>
      buildPresentationChapters(locale, {
        hasWelcome: hasWelcomeSection,
        hasClinicOrTeam: hasClinicOrTeamSection,
        hasSmileOrExperience: hasSmileOrExperienceSection,
      }),
    [
      locale,
      hasWelcomeSection,
      hasClinicOrTeamSection,
      hasSmileOrExperienceSection,
    ]
  );

  const formattedGrandTotal = formatCurrency(
    plan?.totals_grand,
    plan?.currency,
    locale
  );

  const renderAnatomicalArch = (
    teeth: readonly string[],
    jaw: "upper" | "lower"
  ) => {
    const isUpper = jaw === "upper";
    return (
      <div
        className="grid grid-cols-16 gap-0.5 sm:gap-1 items-center justify-items-center w-full"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(16, minmax(0, 1fr))",
        }}
      >
        {teeth.map((tooth, idx) => {
          const vis = odontogramVisualMap[tooth] || {
            condition: "intact" as ToothCondition,
            isHighlighted: false,
            isExtracted: false,
          };
          const cond = vis.condition;
          const isSelected = selectedTooth === tooth;
          const meta = TOOTH_METADATA[tooth];
          const prevTooth = idx > 0 ? teeth[idx - 1] : undefined;
          const nextTooth = idx < teeth.length - 1 ? teeth[idx + 1] : undefined;
          const prevCond = prevTooth
            ? odontogramVisualMap[prevTooth]?.condition
            : undefined;
          const nextCond = nextTooth
            ? odontogramVisualMap[nextTooth]?.condition
            : undefined;

          const connectLeft =
            cond === "bridge" &&
            (prevCond === "bridge" ||
              prevCond === "crown" ||
              prevCond === "implant");
          const connectRight =
            cond === "bridge" &&
            (nextCond === "bridge" ||
              nextCond === "crown" ||
              nextCond === "implant");

          const statusMeta = statusMap[cond as ToothConditionKey] || statusMap.intact;

          const numberBadge = (
            <span
              className={`inline-flex items-center justify-center text-[10px] font-mono leading-none transition ${
                isSelected
                  ? "font-extrabold"
                  : vis.isExtracted
                    ? "font-bold text-rose-700"
                    : vis.isHighlighted
                      ? "font-bold text-emerald-800"
                      : cond === "missing"
                        ? "font-medium text-slate-300 line-through"
                        : "font-medium text-slate-500"
              }`}
              style={isSelected ? { color: brandPrimary } : undefined}
            >
              {tooth}
            </span>
          );

          const toothGraphic = (
            <div className="h-[52px] sm:h-[58px] w-full max-w-[34px] flex items-center justify-center">
              <AnatomicalToothSvg
                fdi={`web-${selectedVisitFilter}-${tooth}`}
                jaw={jaw}
                type={meta?.type || "molar"}
                condition={cond}
                isSelected={isSelected}
                hasTreatments={false}
                connectLeft={connectLeft}
                connectRight={connectRight}
              />
            </div>
          );

          return (
            <button
              key={tooth}
              type="button"
              onClick={() => setSelectedTooth(tooth)}
              title={`${tooth} - ${getToothName(tooth, locale)} (${statusMeta.label})`}
              className={`flex flex-col items-center justify-center w-full rounded-xl py-1.5 px-0.5 transition cursor-pointer ${
                isSelected
                  ? "bg-white border-[1.5px] shadow-sm z-10"
                  : vis.isExtracted
                    ? "bg-rose-50/60 border border-rose-200/90 hover:bg-rose-50"
                    : vis.isHighlighted
                      ? "bg-emerald-50/50 border border-emerald-300/80 hover:bg-emerald-50"
                      : "border border-transparent hover:bg-white/80"
              }`}
              style={isSelected ? { borderColor: brandPrimary } : undefined}
            >
              {isUpper ? (
                <>
                  {toothGraphic}
                  <div className="mt-1">{numberBadge}</div>
                </>
              ) : (
                <>
                  <div className="mb-1">{numberBadge}</div>
                  {toothGraphic}
                </>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const publicPdfHref = token
    ? `/api/public/plans/${token}/pdf?locale=${encodeURIComponent(locale)}`
    : "/ornekler/classic";

  const swipeHintText =
    locale === "en"
      ? "Swipe sideways to explore all 32 teeth"
      : locale === "ar"
        ? "اسحب جانبيًا لاستكشاف جميع الأسنان"
        : locale === "ru"
          ? "Проведите вбок, чтобы увидеть все зубы"
          : "Tüm dişleri görmek için yana kaydırın";

  return (
    <div
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="relative min-h-screen overflow-x-clip bg-white text-neutral-950 antialiased selection:bg-neutral-950 selection:text-white pb-24 sm:pb-0 font-sans scroll-smooth"
    >
      {/* ── HEADER ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {clinic?.logo_key ? (
              <img
                src={`/api/media/${clinic.logo_key}`}
                alt={clinicDisplayName}
                className="h-7 w-auto max-w-[120px] shrink-0 object-contain"
              />
            ) : null}
            <span className="truncate text-[13px] font-medium tracking-tight text-neutral-900">
              {clinicDisplayName}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-5 text-[13px] text-neutral-500">
            {cleanPhone && (
              <a
                href={`tel:${cleanPhone}`}
                onClick={() => handleTrackCTA("phone_header")}
                className="hidden transition hover:text-neutral-900 sm:inline"
              >
                {copy.phoneLabel}
              </a>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => handleTrackCTA("whatsapp_header")}
                className="font-medium text-neutral-900 transition hover:opacity-70"
              >
                {copy.whatsappCta}
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className="pt-16 pb-14 sm:pt-28 sm:pb-24">
          <p
            className="text-[12px] font-medium uppercase tracking-[0.18em]"
            style={{ color: brandPrimary }}
          >
            {accepted ? copy.planAcceptedBadge : copy.personalizedBadge}
          </p>
          <h1 className="mt-6 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.03em] text-neutral-950 sm:text-[72px]">
            {copy.dearPrefix} {patientDisplayName}
          </h1>
          {plan?.title && (
            <p className="mt-5 max-w-2xl text-xl font-normal leading-snug text-neutral-500 sm:text-2xl">
              {plan.title}
            </p>
          )}

          <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-neutral-200 pt-8 sm:mt-20 sm:max-w-2xl">
            <div>
              <dt className="text-[12px] text-neutral-400">{copy.kpiVisits}</dt>
              <dd className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
                {visits.length}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-neutral-400">{copy.kpiProcedures}</dt>
              <dd className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
                {allItems.length}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-neutral-400">{copy.kpiTotal}</dt>
              <dd className="mt-1.5 whitespace-nowrap text-[17px] font-semibold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
                {formattedGrandTotal}
              </dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            {token && cta.enable_acceptance !== false && (
              <button
                type="button"
                disabled={accepted}
                onClick={() => setShowAcceptModal(true)}
                className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-neutral-950 px-8 text-[14px] font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-default disabled:bg-neutral-200 disabled:text-neutral-500"
              >
                {accepted ? copy.acceptedBtn : copy.acceptBtn}
              </button>
            )}
            <a
              href="#plan"
              className="inline-flex h-12 items-center justify-center rounded-full border border-neutral-300 px-8 text-[14px] font-medium text-neutral-900 transition hover:border-neutral-900"
            >
              {copy.procedureListTitle}
            </a>
          </div>
        </section>

        {/* ── WELCOME ─────────────────────────────────────────────── */}
        {(plan?.welcome_letter || clinic?.welcome_body) && (
          <section className="grid gap-6 border-t border-neutral-200 py-14 sm:grid-cols-12 sm:gap-10 sm:py-20">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400 sm:col-span-3">
              {copy.welcomeEyebrow}
            </h2>
            <div className="sm:col-span-9">
              <p className="max-w-2xl whitespace-pre-line text-[17px] leading-[1.75] text-neutral-700 sm:text-lg">
                {plan?.welcome_letter || clinic?.welcome_body}
              </p>
              <p className="mt-8 text-[14px] font-medium text-neutral-950">
                {clinicDisplayName}
                {localizedSlogan && (
                  <span className="font-normal text-neutral-400">
                    {" · "}
                    {localizedSlogan}
                  </span>
                )}
              </p>
            </div>
          </section>
        )}

        {/* ── DOCTORS ─────────────────────────────────────────────── */}
        {resolvedDoctors.length > 0 && (
          <section className="grid gap-6 border-t border-neutral-200 py-14 sm:grid-cols-12 sm:gap-10 sm:py-20">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400 sm:col-span-3">
              {copy.leadCliniciansLabel}
            </h2>
            <div className="grid gap-10 sm:col-span-9 sm:grid-cols-2">
              {resolvedDoctors.slice(0, 4).map((doc, dIdx) => (
                <div key={dIdx} className="flex items-start gap-5">
                  {doc.photoUrl ? (
                    <img
                      src={doc.photoUrl}
                      alt={doc.name || copy.doctorAltFallback}
                      className="size-20 shrink-0 rounded-full object-cover grayscale-[20%]"
                    />
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-lg font-medium text-neutral-400">
                      {(doc.name || "?").slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[17px] font-semibold tracking-tight text-neutral-950">
                      {doc.name || copy.dentistFallback}
                    </p>
                    {(doc.title || doc.subtitle) && (
                      <p className="mt-1 text-[14px] text-neutral-500">
                        {doc.title || doc.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── PLAN / VISITS ─────────────────────────────────────────────── */}
        <section id="plan" className="scroll-mt-20 border-t border-neutral-200 py-14 sm:py-20">
          <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-neutral-950 sm:text-5xl">
            {copy.visitsSectionTitle}
          </h2>

          <div className="mt-12 sm:mt-16">
            {visits.length === 0 ? (
              <p className="text-neutral-400">{copy.noItemsInPlan}</p>
            ) : (
              visits.map((visit, vIdx) => {
                const visitItems = Array.isArray(visit?.items) ? visit.items : [];
                const visitSubtotal = visitItems.reduce(
                  (acc, it) =>
                    acc + (it.is_package ? 0 : (it.unit_price || 0) * (it.quantity || 1)),
                  0
                );
                const visitDateLabel = formatVisitDate(visit.visit_date, locale);
                const visitTitle = localizeVisitLabel(visit.title, vIdx, "visit", locale);
                return (
                  <article
                    key={visit.id || vIdx}
                    className="grid gap-6 border-t border-neutral-200 py-10 first:border-t-0 first:pt-0 sm:grid-cols-12 sm:gap-10"
                  >
                    <div className="sm:col-span-4">
                      <p
                        className="text-[13px] font-medium tabular-nums"
                        style={{ color: brandPrimary }}
                      >
                        {String(vIdx + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-neutral-950">
                        {visitTitle}
                      </h3>
                      {visitDateLabel && (
                        <p className="mt-1.5 text-[14px] text-neutral-500">{visitDateLabel}</p>
                      )}
                      {visit.healing_note && (
                        <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-neutral-400">
                          {visit.healing_note}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-8">
                      {visitItems.length === 0 ? (
                        <p className="text-neutral-400">{copy.noItemsInVisit}</p>
                      ) : (
                        <ul className="divide-y divide-neutral-100">
                          {visitItems.map((item, iIdx) => {
                            const teeth = extractTeethFromItem({
                              name: item.treatment_name || "",
                              treatmentName: item.treatment_name || "",
                              toothNumber: item.tooth_number,
                              teeth: item.teeth,
                              amount: 0,
                            });
                            const qty = item.quantity || 1;
                            return (
                              <li
                                key={item.id || iIdx}
                                className="flex items-baseline justify-between gap-6 py-4 first:pt-0"
                              >
                                <div className="min-w-0">
                                  <p className="text-[16px] font-medium text-neutral-950">
                                    {item.treatment_name || copy.treatmentFallback}
                                  </p>
                                  <p className="mt-1 text-[13px] text-neutral-400">
                                    {teeth.length > 0 && (
                                      <span>
                                        {copy.toothPrefix} {teeth.join(", ")}
                                        {" · "}
                                      </span>
                                    )}
                                    {qty} {copy.qtyUnit}
                                  </p>
                                </div>
                                <p className="shrink-0 text-[16px] tabular-nums text-neutral-950">
                                  {item.is_package
                                    ? copy.packageIncludedBadge
                                    : formatCurrency((item.unit_price || 0) * qty, plan?.currency, locale)}
                                </p>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      {visitSubtotal > 0 && visitItems.length > 1 && (
                        <div className="mt-2 flex items-baseline justify-between border-t border-neutral-200 pt-4 text-[14px]">
                          <span className="text-neutral-400">{copy.visitSubtotalLabel}</span>
                          <span className="font-medium tabular-nums text-neutral-950">
                            {formatCurrency(visitSubtotal, plan?.currency, locale)}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* ── 3D SIMULATION ─────────────────────────────────────────────── */}
        <section className="border-t border-neutral-200 py-14 sm:py-20">
          <div className="max-w-xl">
            <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-neutral-950 sm:text-5xl">
              {copy.simTitle}
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-neutral-500">
              {copy.simSubtitle}
            </p>
            <button
              type="button"
              onClick={handleOpen3D}
              className="mt-8 inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-neutral-300 px-8 text-[14px] font-medium text-neutral-950 transition hover:border-neutral-950 active:scale-[0.98]"
            >
              {copy.simLaunchBtn}
            </button>
          </div>
        </section>

        {/* ── INVESTMENT ─────────────────────────────────────────────── */}
        {(() => {
          const computedSubtotal = allItems.reduce(
            (acc, it) =>
              acc + (it.is_package ? 0 : (it.unit_price || 0) * (it.quantity || 1)),
            0
          );
          const subtotalAmount =
            typeof plan?.totals_subtotal === "number" && plan.totals_subtotal > 0
              ? plan.totals_subtotal
              : computedSubtotal;
          const discountItems = Array.isArray(plan?.discounts)
            ? plan.discounts.filter((d) => (d?.amount || 0) > 0)
            : [];
          const totalDiscountAmount =
            discountItems.length > 0
              ? discountItems.reduce((acc, d) => acc + (d.amount || 0), 0)
              : plan?.totals_discount || 0;
          const grandTotalAmount =
            typeof plan?.totals_grand === "number" &&
            (plan.totals_grand > 0 || totalDiscountAmount > 0)
              ? plan.totals_grand
              : Math.max(0, subtotalAmount - totalDiscountAmount);
          return (
            <section
              id="investment-summary"
              className="scroll-mt-20 border-t border-neutral-200 py-14 sm:py-20"
            >
              <div className="grid gap-10 sm:grid-cols-12">
                <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.02em] text-neutral-950 sm:col-span-5 sm:text-5xl">
                  {copy.investmentTitle}
                </h2>
                <div className="sm:col-span-7">
                  <dl className="space-y-4 text-[16px]">
                    <div className="flex items-baseline justify-between gap-6">
                      <dt className="text-neutral-500">{copy.subtotalLabel}</dt>
                      <dd className="tabular-nums text-neutral-950">
                        {formatCurrency(subtotalAmount, plan?.currency, locale)}
                      </dd>
                    </div>
                    {discountItems.length > 0 ? (
                      discountItems.map((d, dIdx) => (
                        <div key={d.id || dIdx} className="flex items-baseline justify-between gap-6">
                          <dt className="text-neutral-500">{d.label || copy.specialDiscountLabel}</dt>
                          <dd className="tabular-nums" style={{ color: brandPrimary }}>
                            −{formatCurrency(d.amount, plan?.currency, locale)}
                          </dd>
                        </div>
                      ))
                    ) : totalDiscountAmount > 0 ? (
                      <div className="flex items-baseline justify-between gap-6">
                        <dt className="text-neutral-500">{copy.specialDiscountLabel}</dt>
                        <dd className="tabular-nums" style={{ color: brandPrimary }}>
                          −{formatCurrency(totalDiscountAmount, plan?.currency, locale)}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-8 border-t border-neutral-950 pt-8">
                    <p className="text-[13px] text-neutral-400">{copy.grandTotalVatLabel}</p>
                    <p className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-neutral-950 sm:text-7xl">
                      {formatCurrency(grandTotalAmount, plan?.currency, locale)}
                    </p>
                  </div>

                  <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {token && cta.enable_acceptance !== false && (
                      <button
                        type="button"
                        disabled={accepted}
                        onClick={() => setShowAcceptModal(true)}
                        className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-neutral-950 px-8 text-[14px] font-medium text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-default disabled:bg-neutral-200 disabled:text-neutral-500"
                      >
                        {accepted ? copy.acceptedBtn : copy.acceptBtn}
                      </button>
                    )}
                    <a
                      href={publicPdfHref}
                      target={token ? "_blank" : undefined}
                      rel={token ? "noreferrer" : undefined}
                      onClick={handleTrackPdfDownload}
                      className="inline-flex h-12 items-center justify-center rounded-full border border-neutral-300 px-8 text-[14px] font-medium text-neutral-950 transition hover:border-neutral-950"
                    >
                      {token ? copy.downloadOfficialPdf : copy.previewPdfTemplate}
                    </a>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* ── REVIEWS ─────────────────────────────────────────────── */}
        {reviews.length > 0 && (
          <section className="border-t border-neutral-200 py-14 sm:py-20">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
              {copy.reviewsTitle}
            </h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              {reviews.slice(0, 2).map((rev, rIdx) => (
                <figure key={rIdx}>
                  <blockquote className="text-xl leading-snug tracking-tight text-neutral-950">
                    &ldquo;{rev.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 text-[14px] text-neutral-400">
                    {rev.author}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ── FOOTER ─────────────────────────────────────────────── */}
        <footer className="border-t border-neutral-200 py-12 text-[14px] text-neutral-500">
          <p className="text-[16px] font-medium text-neutral-950">{clinicDisplayName}</p>
          {clinic?.address && <p className="mt-2 max-w-md leading-relaxed">{clinic.address}</p>}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {cleanPhone && (
              <a href={`tel:${cleanPhone}`} className="transition hover:text-neutral-950">
                {clinic?.phone || cleanPhone}
              </a>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => handleTrackCTA("whatsapp_footer")}
                className="transition hover:text-neutral-950"
              >
                {copy.whatsappCta}
              </a>
            )}
          </div>
        </footer>
      </main>

      {/* Mobile sticky action bar */}
      {token && cta.enable_acceptance !== false && !accepted && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
          <button
            type="button"
            onClick={() => setShowAcceptModal(true)}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-[14px] font-medium text-white active:scale-[0.98]"
          >
            {copy.acceptBtn}
          </button>
        </div>
      )}

      {/* DIGITAL ACCEPTANCE MODAL */}
      {showAcceptModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => !acceptLoading && setShowAcceptModal(false)}
        >
          <form
            onSubmit={handleAcceptSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {copy.acceptModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowAcceptModal(false)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {copy.acceptModalDesc}
            </p>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {copy.acceptInputLabel}
              </label>
              <input
                type="text"
                required
                value={signatureInput}
                onChange={(e) => setSignatureInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm font-semibold text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none transition"
              />
            </div>
            {acceptError && (
              <p className="text-xs font-medium text-rose-600">{acceptError}</p>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAcceptModal(false)}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                {copy.acceptCancelBtn}
              </button>
              <button
                type="submit"
                disabled={acceptLoading || !signatureInput.trim()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition disabled:opacity-50"
                style={{ backgroundColor: brandPrimary }}
              >
                {acceptLoading && <Loader2 className="size-3.5 animate-spin" />}
                {copy.acceptConfirmBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3D SIMULATION MODAL */}
      {show3DModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-0 sm:p-4 md:p-6 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShow3DModal(false);
          }}
        >
          <div className="relative w-full h-[100dvh] sm:h-auto sm:max-w-6xl sm:max-h-[94dvh] rounded-none sm:rounded-3xl bg-slate-950 sm:border border-slate-800 flex flex-col overflow-hidden shadow-2xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:py-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs sm:text-sm uppercase tracking-wider min-w-0">
                <Sparkles className="size-4 text-cyan-400 shrink-0" />
                <span className="truncate">{copy.simModalTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setShow3DModal(false)}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 transition"
                title={copy.closeLabel}
                aria-label={copy.closeLabel}
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-2.5 sm:p-5 md:p-6 bg-slate-950/50">
              <SimulationModule
                planItems={mappedPlanItems}
                visits={mappedVisits}
                conditions={Object.fromEntries(
                  Object.entries(toothConditions).map(([t, c]) => [
                    t,
                    (c === "planned" ? "intact" : c) as ToothCondition,
                  ])
                )}
                darkMode
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
