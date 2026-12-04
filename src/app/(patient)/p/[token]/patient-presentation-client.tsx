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
      className="relative min-h-screen overflow-x-clip text-slate-900 selection:bg-slate-900 selection:text-white pb-[calc(5.5rem+env(safe-area-inset-bottom))] xl:pb-20 font-sans scroll-smooth"
      style={{ backgroundColor: webTheme.pageBg }}
    >
      {/* 1. STICKY MINIMALIST HEADER */}
      <header
        className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b transition-all"
        style={{ borderColor: webTheme.cardBorder }}
      >
        <div className="mx-auto flex h-[56px] max-w-4xl items-center justify-between gap-2.5 px-3 sm:h-[60px] sm:gap-3 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            {clinic?.logo_key ? (
              <img
                src={`/api/media/${clinic.logo_key}`}
                alt={clinicDisplayName}
                className="h-8 sm:h-9 w-auto max-w-[96px] sm:max-w-[130px] shrink-0 object-contain rounded-lg"
              />
            ) : (
              <div
                className="size-8.5 sm:size-9 shrink-0 rounded-xl font-bold text-xs flex items-center justify-center shadow-xs tracking-wider"
                style={{
                  background: webTheme.bannerBg,
                  color: webTheme.bannerText,
                }}
              >
                {clinicDisplayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-[13px] sm:text-sm font-bold text-slate-900 leading-tight truncate">
                  {clinicDisplayName}
                </h1>
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9.5px] sm:text-[10px] font-semibold text-emerald-700 border border-emerald-200/60">
                  {copy.verified}
                </span>
              </div>
              {localizedSlogan && (
                <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-normal truncate">
                  {localizedSlogan}
                </p>
              )}
            </div>
          </div>

          {(cleanPhone || waUrl) && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  onClick={() => handleTrackCTA("phone_header")}
                  className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition active:scale-95 shadow-2xs"
                  title={copy.phoneLabel}
                  aria-label={copy.phoneLabel}
                >
                  <Phone className="size-4 sm:size-3.5" />
                </a>
              )}
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleTrackCTA("whatsapp_header")}
                  aria-label={copy.whatsappCta}
                  className="inline-flex size-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95 xl:h-9 xl:w-auto xl:px-3"
                >
                  <MessageCircle className="size-4 xl:size-3.5" />
                  <span className="hidden xl:inline">{copy.whatsappCta}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {/* SCROLL-CHOREOGRAPHED SIDE RAILS (DESKTOP), CHAPTER BAR & STICKY CTA BAR (MOBILE) */}
      <PresentationScrollExperience
        theme={webTheme}
        locale={locale}
        chapters={presentationChapters}
        visitCount={visits.length}
        itemCount={allItems.length}
        treatedTeethCount={allTreatedTeeth.length}
        totalLabel={formattedGrandTotal}
        accepted={accepted}
        canAccept={Boolean(token && cta.enable_acceptance !== false)}
        pdfHref={publicPdfHref}
        isPublicToken={Boolean(token)}
        waUrl={waUrl}
        onOpen3D={handleOpen3D}
        onOpenAccept={() => setShowAcceptModal(true)}
        onTrackPdf={handleTrackPdfDownload}
        onTrackWhatsApp={() => handleTrackCTA("whatsapp_bottom")}
      />

      {/* MAIN CONTAINER — Follows Exact PDF Booklet Page Flow (Pages 1 → 24) */}
      <main className="relative z-10 max-w-4xl mx-auto px-3 sm:px-4 pt-4 sm:pt-8 space-y-5 sm:space-y-8">
        {/* PAGE 1: COVER / HERO PATIENT CARD */}
        <section
          id="overview"
          className="scroll-mt-32 xl:scroll-mt-24 relative overflow-hidden rounded-2xl sm:rounded-3xl border bg-white shadow-xs"
          style={{ borderColor: webTheme.cardBorder }}
        >
          <ThemeHeroMotif theme={webTheme} />

          {clinic?.cover_key && (
            <div className="relative h-44 sm:h-60 lg:h-72 xl:h-80 w-full overflow-hidden bg-slate-100">
              <img
                src={`/api/media/${clinic.cover_key}`}
                alt={clinicDisplayName}
                className="size-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-white via-white/60 to-transparent" />
            </div>
          )}

          <div className="relative p-4 sm:p-7 xl:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: webTheme.badgeBg,
                    color: webTheme.badgeText,
                  }}
                >
                  <Sparkles
                    className="size-3 sm:size-3.5 shrink-0"
                    style={{ color: webTheme.accent }}
                  />
                  {copy.personalizedBadge}
                </span>
                {accepted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="size-3 sm:size-3.5 text-emerald-600" />
                    {copy.planAcceptedBadge}
                  </span>
                )}
              </div>

              {planDateStr && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Calendar className="size-3.5" />
                  {planDateStr}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-xl sm:text-3xl text-slate-900 font-extrabold tracking-tight break-words">
              {copy.dearPrefix} {patientDisplayName}
            </h2>
            {plan?.title && (
              <p
                className="mt-1 text-sm sm:text-base font-semibold"
                style={{ color: brandPrimary }}
              >
                {plan.title}
              </p>
            )}
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-2xl">
              {copy.heroSubtitle}
            </p>

            {/* Desktop subtle doctor attribution (KPI boxes are hidden on xl+ since right rail displays plan metrics) */}
            {(resolvedDoctors.length > 0 || clinic?.signer_name) && (
              <div className="hidden xl:flex items-center gap-2 mt-4 pt-3.5 border-t border-slate-100 text-xs text-slate-500">
                <Stethoscope className="size-3.5 shrink-0" style={{ color: brandPrimary }} />
                <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                  {resolvedDoctors.length > 1
                    ? copy.leadCliniciansLabel
                    : copy.kpiDoctor}:
                </span>
                <span className="font-bold text-slate-800">
                  {resolvedDoctors.length > 0
                    ? resolvedDoctors
                        .map((d) => d.name?.trim())
                        .filter(Boolean)
                        .join(", ")
                    : clinic?.signer_name || clinicDisplayName}
                </span>
              </div>
            )}

            <div className="xl:hidden mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-4 sm:pt-5 border-t border-slate-100">
              <div className="rounded-2xl bg-slate-50/80 p-3 sm:p-3.5 border border-slate-100 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.kpiVisits}
                </span>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-slate-900">
                  {visits.length > 0
                    ? `${visits.length} ${copy.sessionsUnit}`
                    : copy.planning}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/80 p-3 sm:p-3.5 border border-slate-100 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {copy.kpiProcedures}
                </span>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-slate-900">
                  {allItems.length > 0
                    ? `${allItems.length} ${copy.proceduresUnit}`
                    : copy.inReview}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/80 p-3 sm:p-3.5 border border-slate-100 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {resolvedDoctors.length > 1
                    ? copy.leadCliniciansLabel
                    : copy.kpiDoctor}
                </span>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-slate-900 leading-snug break-words">
                  {resolvedDoctors.length > 0
                    ? resolvedDoctors
                        .map((d) => d.name?.trim())
                        .filter(Boolean)
                        .join(", ")
                    : clinic?.signer_name || clinicDisplayName}
                </p>
              </div>

              <div
                className="rounded-2xl p-3 sm:p-3.5 shadow-xs min-w-0"
                style={{
                  background: webTheme.bannerBg,
                  color: webTheme.bannerText,
                }}
              >
                <span
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: webTheme.bannerMuted }}
                >
                  {copy.kpiTotal}
                </span>
                <p className="mt-1 truncate text-xs font-extrabold tabular-nums sm:text-base">
                  {formatCurrency(plan?.totals_grand, plan?.currency, locale)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PAGES 2 & 3: WELCOME LETTER & COORDINATOR */}
        {(plan?.welcome_letter ||
          clinic?.welcome_body ||
          clinic?.coordinator_key) && (
          <section
            id="welcome"
            className="scroll-mt-32 xl:scroll-mt-24 relative overflow-hidden rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-7 shadow-xs"
            style={{ borderColor: webTheme.cardBorder }}
          >
            {clinic?.coordinator_key && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 end-0 z-0 flex items-center justify-end overflow-hidden select-none"
              >
                <div className="relative h-full">
                  <img
                    src={`/api/media/${clinic.coordinator_key}`}
                    alt=""
                    className="h-full w-auto max-w-full object-contain object-right opacity-20 sm:opacity-25"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-white via-white/35 to-transparent" />
                  <div className="absolute inset-y-0 start-0 w-24 sm:w-32 bg-gradient-to-r rtl:bg-gradient-to-l from-white via-white/80 to-transparent" />
                </div>
              </div>
            )}

            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
                {clinic?.logo_key ? (
                  <div className="flex h-14 min-w-14 max-w-[140px] shrink-0 items-center justify-center rounded-xl bg-white/90 border border-slate-100 p-1.5 overflow-hidden">
                    <img
                      src={`/api/media/${clinic.logo_key}`}
                      alt={clinicDisplayName}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/90 text-slate-900">
                    <HeartHandshake
                      className="size-4.5"
                      style={{ color: brandPrimary }}
                    />
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {copy.welcomeEyebrow}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {clinicDisplayName}
                  </h3>
                  {localizedSlogan && (
                    <p className="text-[11px] text-slate-600">
                      {localizedSlogan}
                    </p>
                  )}
                </div>
              </div>

              {(plan?.welcome_letter || clinic?.welcome_body) && (
                <div className="text-xs sm:text-sm leading-relaxed text-slate-800 whitespace-pre-line font-normal">
                  {plan?.welcome_letter || clinic?.welcome_body}
                </div>
              )}
            </div>
          </section>
        )}

        {/* PAGES 4–7: ABOUT CLINIC, STATS & LEAD DOCTOR(S) */}
        <div id="clinic-team" className="scroll-mt-32 xl:scroll-mt-24 space-y-5 sm:space-y-8">
        <AboutClinicAndStatsSection
          clinic={clinic}
          copy={copy}
          theme={webTheme}
        />

        {/* PAGES 6 & 7: LEAD DOCTOR(S) & SPECIALIST TEAM (Resolved via resolvePdfDoctors) */}
        {resolvedDoctors.length > 0 && (
          <section
            className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-5"
            style={{ borderColor: webTheme.cardBorder }}
          >
            {resolvedDoctors.length > 1 ? (
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                  <ShieldCheck className="size-3 text-slate-900" />
                  {copy.leadCliniciansLabel} ({resolvedDoctors.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {resolvedDoctors.map((doc, dIdx) => (
                    <div
                      key={`${doc.name}-${dIdx}`}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-center gap-3.5">
                        {doc.photoUrl ? (
                          <img
                            src={doc.photoUrl}
                            alt={doc.name || copy.doctorAltFallback}
                            className="size-14 shrink-0 rounded-xl object-cover border border-slate-200"
                          />
                        ) : (
                          <div
                            className="size-14 shrink-0 rounded-xl text-white flex items-center justify-center font-bold"
                            style={{ backgroundColor: brandPrimary }}
                          >
                            <Stethoscope className="size-6 text-white" />
                          </div>
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug truncate">
                            {doc.name}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium">
                            {doc.title || copy.dentistFallback}{" "}
                            {doc.subtitle ? `• ${doc.subtitle}` : ""}
                          </p>
                        </div>
                      </div>
                      {doc.bio && (
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line pt-3 border-t border-slate-200/60">
                          {doc.bio}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                  {primaryDoctor?.photoUrl ? (
                    <img
                      src={primaryDoctor.photoUrl}
                      alt={primaryDoctor.name || copy.doctorAltFallback}
                      className="size-16 rounded-2xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div
                      className="size-16 rounded-2xl text-white flex items-center justify-center font-bold text-lg"
                      style={{ backgroundColor: brandPrimary }}
                    >
                      <Stethoscope className="size-7 text-white" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                      <ShieldCheck className="size-3 text-slate-900" />
                      {copy.leadDoctorBadge}
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                      {primaryDoctor?.name ||
                        clinic?.signer_name ||
                        clinicDisplayName}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">
                      {primaryDoctor?.title ||
                        clinic?.signer_title ||
                        copy.dentistFallback}{" "}
                      {primaryDoctor?.subtitle
                        ? `• ${primaryDoctor.subtitle}`
                        : ""}
                    </p>
                  </div>
                </div>

                {primaryDoctor?.bio && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line font-light">
                    {primaryDoctor.bio}
                  </p>
                )}

                {doctorStats.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    {doctorStats.slice(0, 3).map((st, sIdx) => (
                      <div
                        key={sIdx}
                        className="rounded-2xl bg-slate-50 p-3.5 text-center border border-slate-100"
                      >
                        <div
                          className="text-base font-extrabold"
                          style={{ color: brandPrimary }}
                        >
                          {st.value}
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5">
                          {st.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}
        </div>

        {/* PAGES 8 & 9: ANATOMICAL FDI ODONTOGRAM + VISIT PROGRESSION + DIAGNOSIS + X-RAY */}
        <section
          id="dental-map"
          className="scroll-mt-32 xl:scroll-mt-24 overflow-hidden rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-5 sm:space-y-6"
          style={{ borderColor: webTheme.cardBorder }}
        >
          {/* Section Header + Clean Segmented View Switcher */}
          <div className="space-y-3.5 sm:space-y-4">
            <div className="flex items-start gap-3">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white mt-0.5"
                style={{ backgroundColor: brandPrimary }}
              >
                <Layers className="size-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {copy.dentalMapTitle}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  {copy.dentalMapSubtitle}
                </p>
              </div>
            </div>

            {/* Progression Filter Segmented Bar (Chronological: Diagnosis → Visits → Final) */}
            <div className="no-scrollbar flex w-full sm:w-auto sm:inline-flex items-center gap-1 overflow-x-auto sm:flex-wrap rounded-xl bg-slate-100/80 p-1">
              <button
                type="button"
                onClick={() => setSelectedVisitFilter("diagnosis")}
                className={`shrink-0 whitespace-nowrap cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  selectedVisitFilter === "diagnosis"
                    ? "text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                }`}
                style={
                  selectedVisitFilter === "diagnosis"
                    ? { backgroundColor: brandPrimary }
                    : undefined
                }
              >
                {copy.currentDiagnosisTab}
              </button>
              {visits.length > 1 &&
                visits.map((v, idx) => {
                  const isCurrent = selectedVisitFilter === v.id;
                  return (
                    <button
                      key={v.id || idx}
                      type="button"
                      onClick={() => setSelectedVisitFilter(v.id)}
                      className={`shrink-0 whitespace-nowrap cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        isCurrent
                          ? "text-white shadow-2xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                      }`}
                      style={
                        isCurrent
                          ? { backgroundColor: brandPrimary }
                          : undefined
                      }
                    >
                      {localizeVisitLabel(undefined, idx, "visit", locale)}
                    </button>
                  );
                })}
              {visits.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedVisitFilter("all")}
                  className={`shrink-0 whitespace-nowrap cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    selectedVisitFilter === "all"
                      ? "text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                  }`}
                  style={
                    selectedVisitFilter === "all"
                      ? { backgroundColor: brandPrimary }
                      : undefined
                  }
                >
                  {copy.allPlannedTab}
                </button>
              )}
            </div>
          </div>

          {/* Unified Interactive Odontogram Card (Minimal Legend + Arches + Docked Inspector) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-50/40">
            {/* Minimal Inline Legend */}
            <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1.5 border-b border-slate-100 bg-white px-3.5 sm:px-6 py-2.5 sm:py-3">
              {LEGEND_KEYS.filter(
                (k) => (activeConditionCounts[k] || 0) > 0
              ).map((k) => {
                const meta = statusMap[k];
                const count = activeConditionCounts[k] || 0;
                return (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600"
                  >
                    <span
                      className="size-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.dotColor }}
                    />
                    <span>{meta.label}</span>
                    {count > 0 && (
                      <span className="font-mono text-[10px] font-semibold text-slate-400">
                        {count}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            {/* Mobile horizontal scroll affordance hint */}
            <div className="sm:hidden flex items-center justify-center gap-1.5 bg-slate-100/70 px-3 py-1.5 text-[10px] font-semibold text-slate-500 border-b border-slate-200/50">
              <span>←</span>
              <span>{swipeHintText}</span>
              <span>→</span>
            </div>

            {/* Anatomical FDI Arch Canvas */}
            <div className="overflow-x-auto touch-pan-x px-3 py-3.5 sm:px-6 sm:py-5">
              <div className="min-w-[540px] sm:min-w-[640px]">
                <div className="mb-1.5 flex items-center justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {copy.upperJaw}
                  </span>
                </div>

                {renderAnatomicalArch(UPPER_TEETH_FDI, "upper")}

                <div className="my-3 flex items-center gap-3">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
                    {copy.rightSideLabel}
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                  <div className="size-1.5 rounded-full bg-slate-300" />
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
                    {copy.leftSideLabel}
                  </span>
                </div>

                {renderAnatomicalArch(LOWER_TEETH_FDI, "lower")}

                <div className="mt-1.5 flex items-center justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {copy.lowerJaw}
                  </span>
                </div>
              </div>
            </div>

            {/* Docked Selected Tooth Inspector */}
            <div className="border-t border-slate-200/70 bg-white px-4 py-3.5 sm:px-5">
              {selectedTooth ? (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl px-3 text-white font-bold text-xs sm:text-sm whitespace-nowrap shadow-2xs"
                      style={{ backgroundColor: brandPrimary }}
                    >
                      {copy.toothPrefix} {selectedTooth}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {(() => {
                          const cond = (odontogramVisualMap[selectedTooth]
                            ?.condition || "intact") as ToothConditionKey;
                          const meta = statusMap[cond] || statusMap.intact;
                          return (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                            >
                              <span
                                className="size-1.5 rounded-full"
                                style={{ backgroundColor: meta.dotColor }}
                              />
                              {meta.label}
                            </span>
                          );
                        })()}
                      </div>
                      {toothFindingsMap[selectedTooth]?.note && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {toothFindingsMap[selectedTooth].note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {toothTreatmentsMap[selectedTooth]?.length ? (
                      toothTreatmentsMap[selectedTooth].map((proc, pIdx) => (
                        <div
                          key={pIdx}
                          className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 max-w-full rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <CheckCircle2
                            className="size-3.5 shrink-0"
                            style={{ color: brandPrimary }}
                          />
                          <span className="break-words">{proc.treatmentName}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">
                        {copy.noActiveTreatmentForTooth}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-0.5 text-xs text-slate-400">
                  {copy.selectToothHint}
                </div>
              )}
            </div>
          </div>

          {/* Clinical Diagnosis Summary (PDF Page 9) + Panoramic X-Ray (PDF Page 8) */}
          <ClinicalDiagnosisSummary
            toothConditions={toothConditions}
            toothFindingsMap={toothFindingsMap}
            generalDiagnoses={generalDiagnoses}
            xrayKey={plan?.situation?.xray_key}
            statusMap={statusMap}
            copy={copy}
            selectedTooth={selectedTooth}
            onSelectTooth={(t) => setSelectedTooth(t)}
          />
        </section>

        {/* PAGES 10 & 12: SEQUENCED TREATMENT VISITS TIMELINE */}
        <section id="visits-plan" className="scroll-mt-32 xl:scroll-mt-24 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {copy.visitsSectionTitle}
              </h3>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] sm:text-xs font-bold text-slate-700 shadow-2xs">
              {visits.length > 0
                ? `${visits.length} ${copy.stagedSessionsUnit}`
                : `${allItems.length} ${copy.proceduresUnit}`}
            </span>
          </div>

          <div className="space-y-4">
            {visits.length === 0 ? (
              <div
                className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-6 shadow-xs space-y-3"
                style={{ borderColor: webTheme.cardBorder }}
              >
                <h4 className="text-sm font-bold text-slate-900">
                  {copy.procedureListTitle}
                </h4>
                {allItems.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    {copy.noItemsInPlan}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {allItems.map((item, iIdx) => {
                      const teeth = extractTeethFromItem({
                        name: item.treatment_name || "",
                        treatmentName: item.treatment_name || "",
                        toothNumber: item.tooth_number,
                        teeth: item.teeth,
                        amount: 0,
                      });
                      return (
                        <div
                          key={item.id || iIdx}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 sm:p-4 gap-2 text-xs"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                {item.treatment_name || copy.treatmentFallback}
                              </span>
                              {teeth.length > 0 && (
                                <span
                                  className="rounded-md text-white px-2 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-bold"
                                  style={{ backgroundColor: brandPrimary }}
                                >
                                  {copy.toothPrefix} {teeth.join(", ")}
                                </span>
                              )}
                            </div>
                            <p className="hidden sm:block text-[11px] text-slate-400">
                              {item.quantity || 1} {copy.qtyUnit} ×{" "}
                              {formatCurrency(item.unit_price, plan?.currency, locale)}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-2 mt-0.5 border-t border-slate-200/60 sm:border-0 sm:pt-0 sm:mt-0 sm:justify-end sm:shrink-0">
                            <span className="sm:hidden text-[11px] text-slate-400">
                              {item.quantity || 1} {copy.qtyUnit} ×{" "}
                              {formatCurrency(item.unit_price, plan?.currency, locale)}
                            </span>
                            <span className="font-extrabold text-slate-900 text-xs sm:text-sm tabular-nums whitespace-nowrap">
                              {formatCurrency(
                                (item.unit_price || 0) * (item.quantity || 1),
                                plan?.currency,
                                locale
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              visits.map((visit, vIdx) => {
                const visitItems = Array.isArray(visit?.items) ? visit.items : [];
                const visitSubtotal = visitItems.reduce(
                  (acc, it) =>
                    acc +
                    (it.is_package ? 0 : (it.unit_price || 0) * (it.quantity || 1)),
                  0
                );

                const visitDateLabel = formatVisitDate(visit.visit_date, locale);
                const localizedVisitTitle = localizeVisitLabel(
                  visit.title,
                  vIdx,
                  "visit",
                  locale
                );

                return (
                  <div
                    key={visit.id || vIdx}
                    className="overflow-hidden rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-7 shadow-xs space-y-4"
                    style={{ borderColor: webTheme.cardBorder }}
                  >
                    <div className="flex flex-wrap items-start justify-between pb-3.5 border-b border-slate-100 gap-2.5 sm:gap-3">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white font-mono text-sm font-bold"
                          style={{ backgroundColor: brandPrimary }}
                        >
                          {vIdx + 1}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                            {localizedVisitTitle}
                          </h4>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 flex-wrap">
                        {visitDateLabel && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-600 rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-200">
                            <Calendar className="size-3.5 text-slate-400" />
                            <span>{visitDateLabel}</span>
                          </span>
                        )}
                        <span className="text-[11px] sm:text-xs font-bold text-slate-600 rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-200">
                          {visitItems.length} {copy.proceduresUnit}
                        </span>
                      </div>
                    </div>

                    {visit.healing_note && (
                      <div className="flex items-start gap-2 rounded-xl border border-slate-200/60 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600">
                        <Info className="size-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {visit.healing_note}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {visitItems.length === 0 ? (
                        <p className="text-xs text-slate-400 py-1">
                          {copy.noItemsInVisit}
                        </p>
                      ) : (
                        visitItems.map((item, iIdx) => {
                          const teeth = extractTeethFromItem({
                            name: item.treatment_name || "",
                            treatmentName: item.treatment_name || "",
                            toothNumber: item.tooth_number,
                            teeth: item.teeth,
                            amount: 0,
                          });
                          return (
                            <div
                              key={item.id || iIdx}
                              className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 sm:p-4 gap-2 text-xs hover:border-slate-200 transition"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                    {item.treatment_name || copy.treatmentFallback}
                                  </span>
                                  {teeth.length > 0 && (
                                    <span
                                      className="rounded-md text-white px-2 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-bold"
                                      style={{ backgroundColor: brandPrimary }}
                                    >
                                      {copy.toothPrefix} {teeth.join(", ")}
                                    </span>
                                  )}
                                  {item.is_package && (
                                    <span className="rounded-md bg-purple-100 text-purple-800 px-2 py-0.5 text-[10px] font-bold">
                                      {copy.packageIncludedBadge}
                                    </span>
                                  )}
                                </div>
                                {item.description && (
                                  <p className="text-[11px] text-slate-500 leading-normal">
                                    {item.description}
                                  </p>
                                )}
                                <p className="hidden sm:block text-[11px] text-slate-400">
                                  {item.quantity || 1} {copy.qtyUnit}
                                  {!item.is_package && item.unit_price
                                    ? ` · ${copy.unitPriceLabel}: ${formatCurrency(item.unit_price, plan?.currency, locale)}`
                                    : ""}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-2 mt-0.5 border-t border-slate-200/60 sm:border-0 sm:pt-0 sm:mt-0 sm:justify-end sm:shrink-0">
                                <span className="sm:hidden text-[11px] text-slate-400">
                                  {item.quantity || 1} {copy.qtyUnit}
                                  {!item.is_package && item.unit_price
                                    ? ` · ${formatCurrency(item.unit_price, plan?.currency, locale)}`
                                    : ""}
                                </span>
                                <span className="font-extrabold text-slate-900 text-xs sm:text-sm tabular-nums whitespace-nowrap">
                                  {item.is_package
                                    ? copy.packageIncludedPrice
                                    : formatCurrency(
                                        (item.unit_price || 0) * (item.quantity || 1),
                                        plan?.currency,
                                        locale
                                      )}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {visitItems.length > 0 && visitSubtotal > 0 && (
                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                        <span className="font-semibold text-slate-500 min-w-0 truncate">
                          {copy.visitSubtotalLabel}
                        </span>
                        <span className="font-extrabold text-slate-900 shrink-0 tabular-nums whitespace-nowrap">
                          {formatCurrency(visitSubtotal, plan?.currency, locale)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {(() => {
            const computedSubtotal = allItems.reduce(
              (acc, it) =>
                acc +
                (it.is_package ? 0 : (it.unit_price || 0) * (it.quantity || 1)),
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

            if (subtotalAmount <= 0 && grandTotalAmount <= 0) return null;

            return (
              <div
                className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-7 shadow-xs space-y-3"
                style={{ borderColor: webTheme.cardBorder }}
              >
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    {copy.grandSummaryTitle}
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                    {visits.length > 0
                      ? `${visits.length} ${copy.sessionsUnit}`
                      : `${allItems.length} ${copy.proceduresUnit}`}
                  </span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm">
                  {visits.length > 0 &&
                    visits.map((v, vIdx) => {
                      const sub = (v.items || []).reduce(
                        (acc, it) =>
                          acc +
                          (it.is_package
                            ? 0
                            : (it.unit_price || 0) * (it.quantity || 1)),
                        0
                      );
                      if (sub <= 0) return null;
                      return (
                        <div
                          key={v.id || vIdx}
                          className="flex items-center justify-between gap-3 text-xs text-slate-500"
                        >
                          <span className="min-w-0 truncate">
                            {localizeVisitLabel(v.title, vIdx, "visit", locale)}
                          </span>
                          <span className="font-semibold text-slate-700 shrink-0 tabular-nums whitespace-nowrap">
                            {formatCurrency(sub, plan?.currency, locale)}
                          </span>
                        </div>
                      );
                    })}

                  <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
                    <span className="font-semibold">{copy.subtotalLabel}</span>
                    <span className="font-bold text-slate-900 shrink-0 tabular-nums whitespace-nowrap">
                      {formatCurrency(subtotalAmount, plan?.currency, locale)}
                    </span>
                  </div>

                  {discountItems.length > 0 ? (
                    discountItems.map((d, dIdx) => (
                      <div
                        key={d.id || dIdx}
                        className="flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-700"
                      >
                        <span className="font-medium min-w-0">
                          {d.label || copy.specialDiscountLabel}
                        </span>
                        <span className="font-bold shrink-0 tabular-nums whitespace-nowrap">
                          -{formatCurrency(d.amount, plan?.currency, locale)}
                        </span>
                      </div>
                    ))
                  ) : totalDiscountAmount > 0 ? (
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-700">
                      <span className="font-medium">{copy.specialDiscountLabel}</span>
                      <span className="font-bold shrink-0 tabular-nums whitespace-nowrap">
                        -{formatCurrency(totalDiscountAmount, plan?.currency, locale)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200/80">
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {copy.grandTotalLabel}
                    </span>
                    <span
                      className="text-base sm:text-xl font-extrabold tracking-tight shrink-0 tabular-nums whitespace-nowrap"
                      style={{ color: brandPrimary }}
                    >
                      {formatCurrency(grandTotalAmount, plan?.currency, locale)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* PAGE 14: 3D INTERACTIVE SIMULATION */}
        <section
          id="simulation-3d"
          className="scroll-mt-32 xl:scroll-mt-24 relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-5 sm:p-8 text-white shadow-lg"
        >
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-300 border border-cyan-500/25">
                <Sparkles className="size-3.5" />
                {copy.simBadge}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {copy.simTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                {copy.simSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                  {copy.simTagAnatomy}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                  {copy.simTagMoves}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                  {copy.simTagControl}
                </span>
                {allItems.length > 0 && (
                  <span className="rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                    {allItems.length} {copy.simPlannedMovesUnit}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOpen3D}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3.5 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 hover:bg-cyan-300 transition active:scale-95"
              >
                <Play className="size-4 fill-slate-950" />
                <span>{copy.simLaunchBtn}</span>
              </button>
            </div>
          </div>
        </section>

        {/* PAGES 11, 13 & TREATMENT INFO: GUIDES, ALL-ON-4, PERMANENT BRIDGE, MATERIALS & CARE */}
        <div id="smile-showcase" className="scroll-mt-32 xl:scroll-mt-24 space-y-5 sm:space-y-8">
        <TreatmentGuidesAndCareSection
          guides={bookletConfig.treatmentGuides}
          showAllOn4={bookletConfig.showAllOn4}
          showPermanentBridge={bookletConfig.showPermanentBridge}
          copy={copy}
          theme={webTheme}
        />

        {/* PAGE 17: TARGET SMILE ARCHITECTURE */}
        <TargetSmileSection
          smileResultKey={clinic?.smile_result_key}
          copy={copy}
          theme={webTheme}
        />

        {/* BEFORE & AFTER CASE TRANSFORMATIONS (If available) */}
        {beforeAfterCases.length > 0 && (
          <section className="space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {copy.beforeAfterTitle}
              </h3>
              <p className="text-xs text-slate-500">
                {copy.beforeAfterSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beforeAfterCases.map((c, cIdx) => (
                <div
                  key={c.id || cIdx}
                  className="overflow-hidden rounded-3xl border bg-white p-5 shadow-xs space-y-3"
                  style={{ borderColor: webTheme.cardBorder }}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900">
                      {c.title || copy.caseResultFallback}
                    </h4>
                    {c.tag && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {c.tag}
                      </span>
                    )}
                  </div>
                  {c.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {c.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {copy.beforeLabel}
                      </span>
                      <div className="aspect-4/3 overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
                        {c.before_image_key ? (
                          <img
                            src={`/api/media/${c.before_image_key}`}
                            alt={copy.beforeLabel}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center text-[10px] text-slate-400">
                            {copy.beforePhotoPlaceholder}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        {copy.afterLabel}
                      </span>
                      <div className="aspect-4/3 overflow-hidden rounded-xl bg-slate-100 border border-emerald-200">
                        {c.after_image_key ? (
                          <img
                            src={`/api/media/${c.after_image_key}`}
                            alt={copy.afterLabel}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center text-[10px] text-emerald-600">
                            {copy.afterPhotoPlaceholder}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PAGES 18, 20-21, 22-23: DENTAL LAB, AWARDS & TROPHY, HOTEL & RESIDENCE */}
        <ClinicExperienceShowcase
          clinic={clinic}
          copy={copy}
          theme={webTheme}
        />
        </div>

        {/* INVESTMENT SUMMARY + DIGITAL ACCEPTANCE + PDF DOWNLOAD */}
        <section
          id="investment-summary"
          className="scroll-mt-32 xl:scroll-mt-24 rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-5"
          style={{ borderColor: webTheme.cardBorder }}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: brandPrimary }}
              >
                <FileText className="size-3.5" />
              </span>
              <h3 className="text-base font-bold text-slate-900 truncate">
                {copy.investmentTitle}
              </h3>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-400 shrink-0">
              {copy.vatIncludedBadge}
            </span>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm">
            {visits.length > 1 &&
              visits.map((v, vIdx) => {
                const sub = (v.items || []).reduce(
                  (acc, it) =>
                    acc +
                    (it.is_package ? 0 : (it.unit_price || 0) * (it.quantity || 1)),
                  0
                );
                if (sub <= 0) return null;
                return (
                  <div
                    key={v.id || vIdx}
                    className="flex justify-between gap-3 py-0.5 text-slate-500 text-xs"
                  >
                    <span className="min-w-0 truncate">
                      {localizeVisitLabel(v.title, vIdx, "visit", locale)}
                    </span>
                    <span className="font-medium text-slate-700 shrink-0 tabular-nums whitespace-nowrap">
                      {formatCurrency(sub, plan?.currency, locale)}
                    </span>
                  </div>
                );
              })}

            <div className="flex justify-between gap-3 py-1 text-slate-600 pt-2 border-t border-slate-100">
              <span>{copy.subtotalLabel}</span>
              <span className="font-semibold text-slate-900 shrink-0 tabular-nums whitespace-nowrap">
                {formatCurrency(plan?.totals_subtotal, plan?.currency, locale)}
              </span>
            </div>

            {Array.isArray(plan?.discounts) && plan.discounts.length > 0 ? (
              plan.discounts.map((d, dIdx) => (
                <div
                  key={d.id || dIdx}
                  className="flex justify-between gap-3 py-1 text-emerald-700"
                >
                  <span className="min-w-0">{d.label || copy.specialDiscountLabel}</span>
                  <span className="font-bold shrink-0 tabular-nums whitespace-nowrap">
                    -{formatCurrency(d.amount, plan?.currency, locale)}
                  </span>
                </div>
              ))
            ) : Boolean(plan?.totals_discount && plan.totals_discount > 0) ? (
              <div className="flex justify-between gap-3 py-1 text-emerald-700">
                <span>{copy.specialDiscountLabel}</span>
                <span className="font-bold shrink-0 tabular-nums whitespace-nowrap">
                  -{formatCurrency(plan?.totals_discount, plan?.currency, locale)}
                </span>
              </div>
            ) : null}

            <div
              className="mt-4 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm"
              style={{
                background: webTheme.bannerBg,
                color: webTheme.bannerText,
              }}
            >
              <div>
                <span
                  className="text-[10px] font-bold tracking-wider uppercase"
                  style={{ color: webTheme.bannerMuted }}
                >
                  {copy.grandTotalVatLabel}
                </span>
                <div className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums">
                  {formatCurrency(plan?.totals_grand, plan?.currency, locale)}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                {token && cta.enable_acceptance !== false && (
                  <button
                    type="button"
                    disabled={accepted}
                    onClick={() => setShowAcceptModal(true)}
                    className={`inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 sm:py-2.5 text-xs font-bold transition active:scale-95 ${
                      accepted
                        ? "bg-emerald-500/20 text-emerald-700 border border-emerald-400/40 cursor-default"
                        : webTheme.isLightBanner
                          ? "bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
                          : "bg-white text-slate-900 hover:bg-slate-100 shadow-xs"
                    }`}
                  >
                    <CheckCircle2 className="size-4" />
                    <span>{accepted ? copy.acceptedBtn : copy.acceptBtn}</span>
                  </button>
                )}

                <a
                  href={publicPdfHref}
                  target={token ? "_blank" : undefined}
                  rel={token ? "noreferrer" : undefined}
                  onClick={handleTrackPdfDownload}
                  className={`inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 sm:py-2.5 text-xs font-bold transition active:scale-95 border ${
                    webTheme.isLightBanner
                      ? "bg-white/80 hover:bg-white text-slate-900 border-slate-900/15"
                      : "bg-white/10 hover:bg-white/20 text-white border-white/15"
                  }`}
                >
                  <Download className="size-4" />
                  <span>
                    {token ? copy.downloadOfficialPdf : copy.previewPdfTemplate}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* VERIFIED PATIENT REVIEWS */}
        {reviews.length > 0 && (
          <section
            className="rounded-2xl sm:rounded-3xl border bg-white p-4 sm:p-8 shadow-xs space-y-4"
            style={{ borderColor: webTheme.cardBorder }}
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {copy.reviewsTitle}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reviews.slice(0, 2).map((rev, rIdx) => (
                <div
                  key={rIdx}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {rev.author}
                    </span>
                    <div className="flex text-amber-500">
                      {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="size-3 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 italic">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PAGE 24: BACK COVER — CONTACT & LEGAL FOOTER */}
        <ContactAndLegalFooter
          clinic={clinic}
          copy={copy}
          theme={webTheme}
        />
      </main>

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
