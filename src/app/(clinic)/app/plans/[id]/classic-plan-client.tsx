"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileText,
  Loader2,
  Lock,
  Unlock,
  Phone,
  Plus,
  Receipt,
  Save,
  Share2,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";

import type { Diagnosis, PriceList, Treatment } from "@/modules/catalog/domain/catalog";
import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import type { Patient, Plan } from "@/modules/plan/domain/plan";
import { formatMoney, money, type Currency } from "@/shared/money";
import { PriceInput } from "@/ui/price-input";
import { TreatmentCombobox } from "@/ui/treatment-combobox";
import {
  TreatmentStudio,
  inferTreatmentType,
  type PlanDiscount,
  type StudioPlanItem,
  type StudioVisit,
  type ToothCondition,
} from "@/ui/treatment-studio";
import { deleteMediaAction, uploadMediaAction } from "../../actions";
import { PageHeaderPortal } from "../../header-context-slot";
import { createShareLinkAction, generatePdfAction, readyPlanAction,
  reopenPlanAction, savePlanDetailsAction, updatePlanXrayAction } from "../actions";
import { PlanShareModal } from "../plan-share-modal";

interface Props {
  workspaceId: string;
  initialPlan: Plan;
  patients: Patient[];
  diagnosesCatalog: Diagnosis[];
  treatmentsCatalog: Treatment[];
  priceLists: PriceList[];
  clinicSettings: ClinicSettings;
}

const QUICK_TEETH = {
  upper: ["18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28"],
  lower: ["48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38"],
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "H";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

type VisitSnapshot = {
  title: string;
  phase_label: string;
  healing_note: string;
};

type ItemSnapshot = {
  treatment_id?: string;
  tooth_number?: string;
  description?: string;
  quantity: number | string;
  unit_price: number;
  is_package: boolean;
  visit_id?: string;
};

type DiscountSnapshot = {
  label: string;
  amount: number;
};

function createPlanSnapshot(
  t: string,
  loc: string,
  curr: string,
  diags: string[],
  vsts: VisitSnapshot[],
  its: ItemSnapshot[],
  dscs: DiscountSnapshot[],
  conds?: Record<string, string>
) {
  return JSON.stringify({
    title: t.trim(),
    locale: loc,
    currency: curr,
    diagnoses: [...diags].sort(),
    conditions: conds
      ? Object.entries(conds)
          .filter(([, v]) => v && v !== "intact")
          .sort(([a], [b]) => a.localeCompare(b))
      : [],
    visits: vsts.map((v) => ({
      title: v.title.trim(),
      phase_label: v.phase_label.trim(),
      healing_note: v.healing_note.trim(),
    })),
    items: its.map((it) => ({
      treatment_id: it.treatment_id,
      tooth_number: (it.tooth_number || "").trim(),
      description: (it.description || "").trim(),
      quantity: Number(it.quantity) || 1,
      unit_price: Number(it.unit_price) || 0,
      is_package: Boolean(it.is_package),
      visit_id: it.visit_id,
    })),
    discounts: dscs.map((d) => ({
      label: d.label.trim(),
      amount: Number(d.amount) || 0,
    })),
  });
}

export function ClassicPlanClient({
  workspaceId,
  initialPlan,
  treatmentsCatalog,
  priceLists,
  clinicSettings,
}: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(initialPlan);
  const isLocked = Boolean(plan.status && plan.status.toLowerCase() !== "draft");

  // Plan presentation & header states (default to clinic defaults, override per document)
  const [title, setTitle] = useState(plan.title || "Tedavi Planı");
  const [palette, setPalette] = useState<"navy" | "forest" | "rose" | "slate">(
    plan.palette || clinicSettings?.palette || "navy"
  );
  const [locale, setLocale] = useState<"tr" | "en" | "ar" | "ru">(
    (plan.locale as "tr" | "en" | "ar" | "ru") ||
      clinicSettings?.locale ||
      "tr"
  );
  const [currency, setCurrency] = useState<Currency>(
    plan.currency || clinicSettings?.currency || "TRY"
  );
  const [planDoctors, setPlanDoctors] = useState(() => {
    if (plan.situation?.doctors && plan.situation.doctors.length > 0) {
      return plan.situation.doctors;
    }
    if (plan.situation?.doctor?.name) return [plan.situation.doctor];
    if (clinicSettings?.doctor?.name) return [clinicSettings.doctor];
    return [];
  });
  const planDoctor = planDoctors[0];
  const [planTemplateId, setPlanTemplateId] = useState<string>(
    plan.situation?.templateId || clinicSettings?.templateId || "klinik-minimal"
  );
  const [diagnoses] = useState<string[]>(plan.diagnoses ?? []);
  const [viewMode, setViewModeState] = useState<"studio" | "table">("studio");

  const setViewMode = React.useCallback(
    (mode: "studio" | "table") => {
      setViewModeState(mode);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`tp_plan_${plan.id}_view`, mode);
          const url = new URL(window.location.href);
          url.searchParams.set("view", mode);
          window.history.replaceState(window.history.state, "", url.toString());
        } catch (e) {}
      }
    },
    [plan.id]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const urlView = new URLSearchParams(window.location.search).get("view");
      if (urlView === "table" || urlView === "studio") {
        setViewModeState(urlView);
        return;
      }
      const stored = localStorage.getItem(`tp_plan_${plan.id}_view`);
      if (stored === "table" || stored === "studio") {
        setViewModeState(stored);
        const url = new URL(window.location.href);
        url.searchParams.set("view", stored);
        window.history.replaceState(window.history.state, "", url.toString());
      }
    } catch (e) {}
  }, [plan.id]);

  // Visits state
  const [visits, setVisits] = useState(
    (plan.visits && plan.visits.length > 0
      ? plan.visits
      : [
          { id: "v-temp-1", orderNum: 1, title: "1. Seans: Muayene & Tedavi", phaseLabel: "1. Aşama", healingNote: "", chartTeeth: [] as string[] },
        ]
    ).map((v, i) => ({
      id: v.id ? String(v.id) : `v-temp-${i + 1}`,
      order_num: v.orderNum || i + 1,
      title: v.title || `${i + 1}. Seans`,
      phase_label: v.phaseLabel || "",
      healing_note: v.healingNote || "",
      chart_teeth: v.chartTeeth || [],
    }))
  );


  // Items state
  const [items, setItems] = useState(
    (plan.items ?? []).map((it, i) => ({
      id: it.id ? String(it.id) : undefined,
      visit_id: it.visitId ? String(it.visitId) : visits[0]?.id,
      treatment_id: it.treatmentId ? String(it.treatmentId) : undefined,
      treatment_name: it.treatmentName || "",
      animation_code: it.animationCode || "",
      tooth_number: it.toothNumber || "",
      teeth:
        it.teeth && it.teeth.length > 0
          ? it.teeth
          : (it.toothNumber || "")
              .split(/[,;\s]+/)
              .map((s) => s.trim())
              .filter((s) => s.length > 0 && /^\d+$/.test(s)),
      description: it.description || "",
      quantity: it.quantity || 1,
      unit_price: it.unitPrice || 0, // minor units (kuruş)
      is_package: Boolean(it.isPackage),
      order_num: it.orderNum || i + 1,
    }))
  );

  // Discounts state
  const [discounts, setDiscounts] = useState<PlanDiscount[]>(
    (plan.discounts ?? []).map((d, i) => ({
      id: d.id ? String(d.id) : undefined,
      label: d.label || "İndirim",
      amount: d.amount || 0, // minor units (kuruş)
      order_num: d.orderNum || i + 1,
    }))
  );

  // Diagnosis tooth findings state
  const [conditions, setConditions] = useState<Record<string, ToothCondition>>(() => {
    const map: Record<string, ToothCondition> = {};
    if (initialPlan.situation?.toothFindings) {
      initialPlan.situation.toothFindings.forEach((tf) => {
        if (tf.tooth && tf.status) {
          map[tf.tooth] = tf.status as ToothCondition;
        }
      });
    }
    return map;
  });

  // Persisted S3 X-ray key state (ref keeps in-flight saves from using stale plan.situation)
  const [xrayKey, setXrayKey] = useState<string | undefined>(
    initialPlan.situation?.xrayKey?.trim() || undefined
  );
  const xrayKeyRef = React.useRef<string | undefined>(xrayKey);

  const handleUploadXray = React.useCallback(
    async (file: File): Promise<{ url: string; error?: string }> => {
      if (isLocked) {
        return { url: "", error: "Onaylı plan kilitli olduğu için röntgen değiştirilemez." };
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "xray");

      const uploadRes = await uploadMediaAction(formData);
      if (!uploadRes.success || !uploadRes.data?.key) {
        return { url: "", error: uploadRes.error || "Röntgen S3'e yüklenemedi." };
      }

      const newKey = uploadRes.data.key;
      const saveRes = await updatePlanXrayAction(String(plan.id), newKey, workspaceId);
      if (!saveRes.success) {
        // Roll back newly uploaded orphan object from S3 if plan update fails
        await deleteMediaAction(newKey).catch(() => {});
        return { url: "", error: saveRes.error || "Röntgen plana kaydedilemedi." };
      }

      xrayKeyRef.current = newKey;
      setXrayKey(newKey);
      if (saveRes.data) {
        setPlan(saveRes.data);
      } else {
        setPlan((prev) => ({
          ...prev,
          situation: {
            ...prev.situation,
            xrayKey: newKey,
          },
        }));
      }

      return { url: `/api/media/${newKey}` };
    },
    [isLocked, plan.id, workspaceId]
  );

  const handleDeleteXray = React.useCallback(async (): Promise<{ error?: string }> => {
    if (isLocked) {
      return { error: "Onaylı plan kilitli olduğu için röntgen silinemez." };
    }

    const saveRes = await updatePlanXrayAction(String(plan.id), "", workspaceId);
    if (!saveRes.success) {
      return { error: saveRes.error || "Röntgen silinemedi." };
    }

    xrayKeyRef.current = undefined;
    setXrayKey(undefined);
    if (saveRes.data) {
      setPlan(saveRes.data);
    } else {
      setPlan((prev) => ({
        ...prev,
        situation: {
          ...prev.situation,
          xrayKey: "",
        },
      }));
    }

    return {};
  }, [isLocked, plan.id, workspaceId]);

  // Active tooth picking modal or inline selector state
  const [activeItemToothIndex, setActiveItemToothIndex] = useState<number | null>(null);

  // FDI Diş seti açıkken dışarıya tıklandığında otomatik kapatma
  useEffect(() => {
    if (activeItemToothIndex === null) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      if (
        target.closest("[data-tooth-picker]") ||
        target.closest("[data-tooth-input]")
      ) {
        return;
      }

      setActiveItemToothIndex(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveItemToothIndex(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeItemToothIndex]);

  const [isPending, startTransition] = useTransition();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "ok" | "err" } | null>(null);
  const [showConfirmReady, setShowConfirmReady] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // Price map from default price list
  const defaultList = priceLists.find((pl) => pl.isDefault) || priceLists[0];
  const priceMap = useMemo(() => {
    const map = new Map<string, number>();
    if (defaultList?.items) {
      for (const pi of defaultList.items) {
        map.set(String(pi.treatmentId), pi.amount);
      }
    }
    return map;
  }, [defaultList]);

  // Dirty state tracking
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    createPlanSnapshot(title, locale, currency, diagnoses, visits, items, discounts, conditions)
  );

  const isDirty = useMemo(() => {
    return (
      createPlanSnapshot(title, locale, currency, diagnoses, visits, items, discounts, conditions) !==
      savedSnapshot
    );
  }, [title, locale, currency, diagnoses, visits, items, discounts, conditions, savedSnapshot]);

  // Live calculated totals for interactive display
  const liveSubtotal = useMemo(() => {
    return items.reduce((acc, it) => {
      if (it.is_package) return acc;
      return acc + (Number(it.quantity) || 1) * (Number(it.unit_price) || 0);
    }, 0);
  }, [items]);

  const liveDiscount = useMemo(() => {
    return discounts.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
  }, [discounts]);

  const liveGrandTotal = Math.max(0, liveSubtotal - liveDiscount);

  // Visit helpers
  const handleAddVisit = () => {
    if (isLocked) return;
    const nextNum = visits.length + 1;
    const newV = {
      id: `v-temp-${Date.now()}`,
      order_num: nextNum,
      title: `${nextNum}. Seans: Kontrol & İşlem`,
      phase_label: `${nextNum}. Aşama`,
      healing_note: "",
      chart_teeth: [],
    };
    setVisits([...visits, newV]);
  };

  const handleUpdateVisitField = (
    vId: string,
    field: "title" | "phase_label" | "healing_note",
    value: string
  ) => {
    if (isLocked) return;
    setVisits(visits.map((v) => (v.id === vId ? { ...v, [field]: value } : v)));
  };

  const handleRemoveVisit = (vId: string) => {
    if (isLocked || visits.length <= 1) return;
    setVisits(visits.filter((v) => v.id !== vId));
    // Re-assign items of deleted visit to first visit
    const remainingFirstId = visits.find((v) => v.id !== vId)?.id;
    setItems(items.map((it) => (it.visit_id === vId ? { ...it, visit_id: remainingFirstId } : it)));
  };

  // Item helpers
  const handleAddItem = (visitId: string) => {
    if (isLocked) return;
    const firstTr = treatmentsCatalog[0];
    const defaultAmount = firstTr ? priceMap.get(String(firstTr.id)) ?? 0 : 0;

    const newItem = {
      id: undefined,
      visit_id: visitId,
      treatment_id: firstTr ? String(firstTr.id) : undefined,
      treatment_name: firstTr ? firstTr.name : "Yeni Tedavi",
      animation_code: "",
      tooth_number: "",
      teeth: [] as string[],
      description: "",
      quantity: 1,
      unit_price: defaultAmount,
      is_package: false,
      order_num: items.length + 1,
    };
    setItems([...items, newItem]);
  };

  const handleTreatmentChange = (itemIndex: number, treatId: string) => {
    if (isLocked) return;
    const tr = treatmentsCatalog.find((t) => String(t.id) === treatId);
    if (!tr) return;
    const catalogAmount = priceMap.get(treatId) ?? 0;

    setItems((prev) =>
      prev.map((it, idx) =>
        idx === itemIndex
          ? {
              ...it,
              treatment_id: treatId,
              treatment_name: tr.name,
              unit_price: catalogAmount,
              is_package: false,
            }
          : it
      )
    );
  };

  const handleItemFieldChange = (
    itemIndex: number,
    field: "tooth_number" | "quantity" | "unit_price" | "is_package" | "description",
    value: unknown
  ) => {
    if (isLocked) return;
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== itemIndex) return it;
        return { ...it, [field]: value };
      })
    );
  };

  const handleToothNumberChange = (itemIndex: number, rawValue: string) => {
    if (isLocked) return;
    const parsedTeeth = rawValue
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && /^\d+$/.test(s));

    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== itemIndex) return it;
        return {
          ...it,
          tooth_number: rawValue,
          teeth: parsedTeeth,
          quantity: parsedTeeth.length > 0 ? parsedTeeth.length : it.quantity || 1,
        };
      })
    );
  };

  const handleToggleToothForItem = (itemIndex: number, tooth: string) => {
    if (isLocked) return;
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== itemIndex) return it;
        const currentTeeth = it.teeth || [];
        const nextTeeth = currentTeeth.includes(tooth)
          ? currentTeeth.filter((t) => t !== tooth)
          : [...currentTeeth, tooth];
        return {
          ...it,
          teeth: nextTeeth,
          tooth_number: nextTeeth.join(", "),
          quantity: nextTeeth.length > 0 ? nextTeeth.length : 1,
        };
      })
    );
  };

  const handleRemoveItem = (itemIndex: number) => {
    if (isLocked) return;
    setItems(items.filter((_, idx) => idx !== itemIndex));
  };

  // Discount helpers
  const handleAddDiscount = () => {
    if (isLocked) return;
    setDiscounts([
      ...discounts,
      {
        id: undefined,
        label: "Nakit İndirimi",
        amount: 20000,
        order_num: discounts.length + 1,
      },
    ]);
  };

  const handleRemoveDiscount = (idx: number) => {
    if (isLocked) return;
    setDiscounts(discounts.filter((_, i) => i !== idx));
  };

  const [isAutoSaving, setIsAutoSaving] = useState(false);

  // Debounced Auto-save for Classic Table View (1200ms)
  useEffect(() => {
    if (viewMode !== "table" || isLocked || !isDirty || isPending || isAutoSaving) return;

    const timer = setTimeout(async () => {
      setIsAutoSaving(true);
      try {
        const payloadSnapshot = createPlanSnapshot(
          title,
          locale,
          currency,
          diagnoses,
          visits,
          items,
          discounts,
          conditions
        );

        const res = await savePlanDetailsAction(String(plan.id), {
          workspaceId,
          title: title.trim(),
          palette,
          locale,
          currency,
          diagnoses,
          situation: {
            xrayKey: xrayKeyRef.current ?? "",
            generalDiagnoses: plan.situation?.generalDiagnoses || diagnoses,
            chartTeeth: Object.entries(conditions)
              .filter(([, cond]) => cond && cond !== "intact")
              .map(([tooth]) => tooth),
            toothFindings: Object.entries(conditions).map(([tooth, cond]) => ({
              tooth,
              status: cond as any,
            })),
          },
          visits: visits.map((v, i) => ({
            id: v.id?.startsWith("v-temp-") ? undefined : v.id,
            order_num: i + 1,
            title: v.title,
            phase_label: v.phase_label,
            healing_note: v.healing_note,
            chart_teeth: v.chart_teeth,
          })),
          items: items.map((it, i) => ({
            id: it.id,
            visit_id: it.visit_id?.startsWith("v-temp-") ? undefined : it.visit_id,
            treatment_id: it.treatment_id,
            treatment_name: it.treatment_name,
            animation_code: it.animation_code,
            tooth_number: it.tooth_number || undefined,
            teeth: it.teeth,
            description: it.description,
            quantity: Number(it.quantity) || 1,
            unit_price: Number(it.unit_price) || 0,
            is_package: Boolean(it.is_package),
            order_num: i + 1,
          })),
          discounts: discounts.map((d, i) => ({
            id: d.id,
            label: d.label,
            amount: Number(d.amount) || 0,
            order_num: i + 1,
          })),
        });

        if (res.success && res.data) {
          setPlan(res.data);
          if (res.data.currency) {
            setCurrency(res.data.currency);
          }
          setSavedSnapshot(payloadSnapshot);
        }
      } catch (err) {
        console.error("Classic table auto-save error:", err);
      } finally {
        setIsAutoSaving(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    viewMode,
    isDirty,
    isLocked,
    isPending,
    isAutoSaving,
    title,
    locale,
    currency,
    diagnoses,
    visits,
    items,
    discounts,
    plan.id,
    workspaceId,
    palette,
  ]);

  // Lock and ready
  const handleLockReady = () => {
    setMessage(null);
    setShowConfirmReady(false);

    startTransition(async () => {
      // First save current inputs if plan is still in draft
      if (!isLocked) {
        await savePlanDetailsAction(String(plan.id), {
          workspaceId,
          title: title.trim(),
          palette,
          locale,
          currency,
          diagnoses,
          situation: {
            xrayKey: xrayKeyRef.current ?? "",
            generalDiagnoses: plan.situation?.generalDiagnoses || diagnoses,
            chartTeeth: Object.entries(conditions)
              .filter(([, cond]) => cond && cond !== "intact")
              .map(([tooth]) => tooth),
            toothFindings: Object.entries(conditions).map(([tooth, cond]) => ({
              tooth,
              status: cond as any,
            })),
          },
          visits: visits.map((v, i) => ({
            id: v.id?.startsWith("v-temp-") ? undefined : v.id,
            order_num: i + 1,
            title: v.title,
            phase_label: v.phase_label,
            healing_note: v.healing_note,
            chart_teeth: v.chart_teeth,
          })),
          items: items.map((it, i) => ({
            id: it.id,
            visit_id: it.visit_id?.startsWith("v-temp-") ? undefined : it.visit_id,
            treatment_id: it.treatment_id,
            treatment_name: it.treatment_name,
            animation_code: it.animation_code,
            tooth_number: it.tooth_number || undefined,
            teeth: it.teeth,
            description: it.description,
            quantity: Number(it.quantity) || 1,
            unit_price: Number(it.unit_price) || 0,
            is_package: Boolean(it.is_package),
            order_num: i + 1,
          })),
          discounts: discounts.map((d, i) => ({
            id: d.id,
            label: d.label,
            amount: Number(d.amount) || 0,
            order_num: i + 1,
          })),
        });
      }

      // Now set ready
      const res = await readyPlanAction(String(plan.id), workspaceId);
      if (!res.success || !res.data) {
        setMessage({ text: res.error || "Plan onaylanamadı", type: "err" });
        return;
      }

      // Trigger background PDF generation
      generatePdfAction(String(plan.id)).catch(() => {});

      // Ensure patient presentation share link is created and token saved
      try {
        const shareRes = await createShareLinkAction(String(plan.id), 720);
        if (shareRes.success && shareRes.data?.token) {
          if (typeof window !== "undefined") {
            localStorage.setItem(`tp_share_token_${plan.id}`, shareRes.data.token);
          }
        }
      } catch (err) {
        console.error("Error creating share link in classic ready:", err);
      }

      setPlan(res.data);
      if (res.data.currency) {
        setCurrency(res.data.currency);
      }
      router.refresh();
      setMessage({
        text: "Tedavi planı başarıyla onaylandı. Kurumsal PDF ve dijital hasta sunumu hazır.",
        type: "ok",
      });
    });
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const effectiveLocale = locale || clinicSettings?.locale || "tr";
      window.open(`/api/plans/${plan.id}/pdf?locale=${encodeURIComponent(effectiveLocale)}`, "_blank");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const [showUnlockConfirm, setShowUnlockConfirm] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleUnlockPlan = async (): Promise<boolean> => {
    try {
      setMessage(null);
      const res = await reopenPlanAction(String(plan.id), workspaceId);
      if (!res.success || !res.data) {
        setMessage({ text: res.error || "Plan kilidi açılamadı", type: "err" });
        return false;
      }
      setPlan(res.data);
      if (res.data.currency) {
        setCurrency(res.data.currency);
      }
      router.refresh();
      setMessage({
        text: "Plan kilidi açıldı. Artık tedavileri ve kalemleri özgürce düzenleyebilirsiniz.",
        type: "ok",
      });
      return true;
    } catch {
      setMessage({ text: "Plan kilidi açılırken bir hata oluştu", type: "err" });
      return false;
    }
  };

  const patientName = plan.patient?.name || "Kayıtlı Hasta";

  const studioVisits: StudioVisit[] = useMemo(() => {
    return visits.map((v, idx) => ({
      id: v.id,
      orderNum: v.order_num || idx + 1,
      title: v.title,
      phaseLabel: v.phase_label,
      healingNote: v.healing_note,
      chartTeeth: v.chart_teeth || [],
    }));
  }, [visits]);

  const studioItems: StudioPlanItem[] = useMemo(() => {
    const seenIds = new Set<string>();
    return items.map((it, idx) => {
      const tr = treatmentsCatalog.find((t) => String(t.id) === it.treatment_id);
      let itemId = it.id;
      if (!itemId || seenIds.has(itemId)) {
        itemId = `it-temp-${idx}`;
      } else {
        seenIds.add(itemId);
      }
      return {
        id: itemId,
        treatmentId: it.treatment_id,
        treatmentCode: tr?.code,
        treatmentType: inferTreatmentType(it.treatment_name || tr?.name || "", tr?.code),
        treatmentName: it.treatment_name || tr?.name || "Tedavi",
        teeth: it.teeth || (it.tooth_number ? it.tooth_number.split(/[,;\s]+/).map(s => s.trim()).filter(Boolean) : []),
        quantity: Number(it.quantity) || 1,
        unitPrice: (Number(it.unit_price) || 0) / 100,
        isPackage: Boolean(it.is_package),
        visitId: it.visit_id || visits[0]?.id || "v-1",
        description: it.description,
        animationCode: it.animation_code,
      };
    });
  }, [items, visits, treatmentsCatalog]);

  const studioConditions: Record<string, ToothCondition> = useMemo(() => {
    const map: Record<string, ToothCondition> = {};
    if (plan.situation?.toothFindings) {
      plan.situation.toothFindings.forEach((tf) => {
        if (tf.tooth && tf.status) {
          map[tf.tooth] = tf.status as ToothCondition;
        }
      });
    }
    return map;
  }, [plan.situation]);

  const handleStudioSave = async (studioData: {
    conditions: Record<string, ToothCondition>;
    items: StudioPlanItem[];
    visits: StudioVisit[];
    discounts?: PlanDiscount[];
    locale?: "tr" | "en" | "ar" | "ru";
    palette?: "navy" | "forest" | "rose" | "slate";
    templateId?: string;
    currency?: "TRY" | "EUR" | "USD";
    doctor?: typeof planDoctor;
    doctors?: typeof planDoctors;
  }) => {
    const nextDiscounts = studioData.discounts || discounts;
    const nextLocale = studioData.locale ?? locale;
    const nextPalette = studioData.palette ?? palette;
    const nextTemplateId = studioData.templateId ?? planTemplateId;
    const nextCurrency = studioData.currency ?? currency;
    const nextDoctors = (studioData.doctors ?? planDoctors).filter((d) => d?.name?.trim());
    const nextDoctor = studioData.doctor ?? nextDoctors[0] ?? planDoctor;
    const res = await savePlanDetailsAction(String(plan.id), {
      workspaceId,
      title: title.trim(),
      palette: nextPalette,
      locale: nextLocale,
      currency: nextCurrency,
      diagnoses,
      situation: {
        xrayKey: xrayKeyRef.current ?? "",
        generalDiagnoses: plan.situation?.generalDiagnoses || diagnoses,
        doctor: nextDoctor?.name?.trim() ? nextDoctor : undefined,
        doctors: nextDoctors.length > 0 ? nextDoctors : undefined,
        templateId: nextTemplateId || undefined,
        chartTeeth: Object.entries(studioData.conditions)
          .filter(([, cond]) => cond && cond !== "intact")
          .map(([tooth]) => tooth),
        toothFindings: Object.entries(studioData.conditions).map(([tooth, cond]) => ({
          tooth,
          status: cond as any,
        })),
      },
      visits: studioData.visits.map((v, i) => ({
        id: v.id.startsWith("v-temp-") || v.id.startsWith("v-allon4-") || v.id.startsWith("v-") ? undefined : v.id,
        order_num: i + 1,
        title: v.title,
        phase_label: v.phaseLabel,
        healing_note: v.healingNote || "",
        chart_teeth: v.chartTeeth,
      })),
      items: studioData.items.map((it, i) => ({
        id: it.id.startsWith("it-") || it.id.startsWith("tpl-") ? undefined : it.id,
        visit_id: it.visitId.startsWith("v-temp-") || it.visitId.startsWith("v-allon4-") ? undefined : it.visitId,
        treatment_id: it.treatmentId,
        treatment_name: it.treatmentName,
        tooth_number: it.teeth && it.teeth.length > 0 ? it.teeth.join(", ") : "",
        teeth: it.teeth,
        quantity: it.quantity,
        unit_price: Math.round(it.unitPrice * 100),
        is_package: Boolean(it.isPackage),
        order_num: i + 1,
      })),
      discounts: nextDiscounts.map((d, i) => ({
        id: d.id,
        label: d.label,
        amount: Number(d.amount) || 0,
        order_num: i + 1,
      })),
    });

    if (!res.success || !res.data) {
      throw new Error(res.error || "Plan kaydedilemedi");
    }

    setPlan(res.data);
      if (res.data.currency) setCurrency(res.data.currency);
      if (res.data.locale) setLocale(res.data.locale as "tr" | "en" | "ar" | "ru");
      if (res.data.palette) setPalette(res.data.palette);
      if (res.data.situation?.doctors && res.data.situation.doctors.length > 0) {
        setPlanDoctors(res.data.situation.doctors);
      } else if (res.data.situation?.doctor?.name) {
        setPlanDoctors([res.data.situation.doctor]);
      }
      if (res.data.situation?.templateId) setPlanTemplateId(res.data.situation.templateId);
      if (res.data.situation?.toothFindings) {
        const map: Record<string, ToothCondition> = {};
        res.data.situation.toothFindings.forEach((tf) => {
          if (tf.tooth && tf.status) {
            map[tf.tooth] = tf.status as ToothCondition;
          }
        });
        setConditions(map);
      } else {
        setConditions(studioData.conditions);
      }
      const newVisits = res.data.visits
        ? res.data.visits.map((v, i) => ({
            id: String(v.id),
            order_num: v.orderNum || i + 1,
            title: v.title || `${i + 1}. Seans`,
            phase_label: v.phaseLabel || "",
            healing_note: v.healingNote || "",
            chart_teeth: v.chartTeeth || [],
          }))
        : visits;
      if (res.data.visits) {
        setVisits(newVisits);
      }
      const firstVisitId = newVisits[0]?.id;
      const newItems = res.data.items
        ? res.data.items.map((it, i) => ({
            id: it.id ? String(it.id) : undefined,
            visit_id: it.visitId ? String(it.visitId) : firstVisitId,
            treatment_id: it.treatmentId ? String(it.treatmentId) : undefined,
            treatment_name: it.treatmentName || "",
            animation_code: it.animationCode || "",
            tooth_number: it.toothNumber || "",
            teeth:
              it.teeth && it.teeth.length > 0
                ? it.teeth
                : (it.toothNumber || "")
                    .split(/[,;\s]+/)
                    .map((s) => s.trim())
                    .filter((s) => s.length > 0 && /^\d+$/.test(s)),
            description: it.description || "",
            quantity: it.quantity || 1,
            unit_price: it.unitPrice || 0,
            is_package: Boolean(it.isPackage),
            order_num: it.orderNum || i + 1,
          }))
        : items;
      if (res.data.items) {
        setItems(newItems);
      }
      const newDiscountsData: PlanDiscount[] = res.data.discounts
        ? res.data.discounts.map((d, i) => ({
            id: d.id ? String(d.id) : undefined,
            label: d.label || "İndirim",
            amount: Number(d.amount) || 0,
            order_num: d.orderNum ?? i + 1,
          }))
        : nextDiscounts;
      setDiscounts(newDiscountsData);

      setSavedSnapshot(
        createPlanSnapshot(
          res.data.title || title,
          res.data.locale || locale,
          res.data.currency || currency,
          res.data.diagnoses ?? diagnoses,
          newVisits,
          newItems,
          newDiscountsData,
          studioData.conditions
        )
      );
  };

  const handleStudioLockReady = async () => {
    const res = await readyPlanAction(String(plan.id), workspaceId);
    if (!res.success || !res.data) {
      setMessage({ text: res.error || "Plan onaylanamadı", type: "err" });
      throw new Error(res.error || "Plan onaylanamadı");
    }

    generatePdfAction(String(plan.id)).catch(() => {});

    try {
      const shareRes = await createShareLinkAction(String(plan.id), 720);
      if (shareRes.success && shareRes.data?.token) {
        if (typeof window !== "undefined") {
          localStorage.setItem(`tp_share_token_${plan.id}`, shareRes.data.token);
        }
      }
    } catch (err) {
      console.error("Error creating share link from studio ready:", err);
    }

    setPlan(res.data);
    router.refresh();
    setMessage({
      text: "Plan başarıyla onaylandı ve hasta sunumuna hazırlandı! Düzenleme kilitlendi.",
      type: "ok",
    });
  };

  const handleStudioItemsChange = (newStudioItems: StudioPlanItem[]) => {
    const assignedIds = new Set<string>();
    const convertedItems = newStudioItems.map((it, i) => {
      let itemId: string | undefined = it.id || undefined;
      if (itemId && assignedIds.has(itemId)) {
        itemId = `${itemId}-${i}`;
      }
      if (itemId) {
        assignedIds.add(itemId);
      }
      const existing = itemId ? items.find((ex) => ex.id === itemId) : undefined;
      const visitIdToUse =
        it.visitId && visits.some((v) => v.id === it.visitId)
          ? it.visitId
          : visits[0]?.id;

      return {
        id: itemId,
        visit_id: visitIdToUse,
        treatment_id: it.treatmentId || existing?.treatment_id,
        treatment_name: it.treatmentName,
        animation_code: it.animationCode || existing?.animation_code || "",
        tooth_number: it.teeth && it.teeth.length > 0 ? it.teeth.join(", ") : "",
        teeth: it.teeth || [],
        description: it.description || existing?.description || "",
        quantity: Number(it.quantity) || 1,
        unit_price: Math.round((Number(it.unitPrice) || 0) * 100),
        is_package: Boolean(it.isPackage),
        order_num: i + 1,
      };
    });
    setItems(convertedItems);
  };

  const handleStudioVisitsChange = (newStudioVisits: StudioVisit[]) => {
    const convertedVisits = newStudioVisits.map((v, i) => {
      const existing = visits.find((ex) => ex.id === v.id);
      return {
        id: v.id || existing?.id || `v-temp-${i + 1}`,
        order_num: v.orderNum || i + 1,
        title: v.title || `${i + 1}. Seans`,
        phase_label: v.phaseLabel || "",
        healing_note: v.healingNote || "",
        chart_teeth: v.chartTeeth || [],
      };
    });
    setVisits(convertedVisits);
  };

  const handleSwitchToStudio = async () => {
    if (isDirty && !isLocked) {
      setIsAutoSaving(true);
      try {
        const res = await savePlanDetailsAction(String(plan.id), {
          workspaceId,
          title: title.trim(),
          palette,
          locale,
          currency,
          diagnoses,
          situation: {
            xrayKey: xrayKeyRef.current ?? "",
            generalDiagnoses: plan.situation?.generalDiagnoses || diagnoses,
            chartTeeth: Object.entries(conditions)
              .filter(([, cond]) => cond && cond !== "intact")
              .map(([tooth]) => tooth),
            toothFindings: Object.entries(conditions).map(([tooth, cond]) => ({
              tooth,
              status: cond as any,
            })),
          },
          visits: visits.map((v, i) => ({
            id: v.id?.startsWith("v-temp-") ? undefined : v.id,
            order_num: i + 1,
            title: v.title,
            phase_label: v.phase_label,
            healing_note: v.healing_note,
            chart_teeth: v.chart_teeth,
          })),
          items: items.map((it, i) => ({
            id: it.id,
            visit_id: it.visit_id?.startsWith("v-temp-") ? undefined : it.visit_id,
            treatment_id: it.treatment_id,
            treatment_name: it.treatment_name,
            animation_code: it.animation_code,
            tooth_number: it.tooth_number || undefined,
            teeth: it.teeth,
            description: it.description,
            quantity: Number(it.quantity) || 1,
            unit_price: Number(it.unit_price) || 0,
            is_package: Boolean(it.is_package),
            order_num: i + 1,
          })),
          discounts: discounts.map((d, i) => ({
            id: d.id,
            label: d.label,
            amount: Number(d.amount) || 0,
            order_num: i + 1,
          })),
        });

        if (res.success && res.data) {
          setPlan(res.data);
          setSavedSnapshot(createPlanSnapshot(title, locale, currency, diagnoses, visits, items, discounts));
        }
      } catch (err) {
        console.error("Error auto-saving before switching to studio:", err);
      } finally {
        setIsAutoSaving(false);
      }
    }
    setViewMode("studio");
  };

  if (viewMode === "studio") {
    return (
      <div className="w-full">
        <TreatmentStudio
          embedded={true}
          viewMode={viewMode}
          onViewModeChange={(m) => setViewMode(m)}
          backHref="/app/plans"
          planId={String(plan.id)}
          planTitle={title}
          onPlanTitleChange={(newTitle) => setTitle(newTitle)}
          planStatus={plan.status}
          isLocked={isLocked}
          onUnlockPlan={handleUnlockPlan}
          onLockReady={handleStudioLockReady}
          treatmentsCatalog={treatmentsCatalog}
          priceMap={priceMap}
          initialPatient={{
            id: String(plan.patientId),
            name: patientName,
            dob: "1988-06-15",
            phone: plan.patient?.contact || "",
          }}
          initialClinic={{
            name: clinicSettings?.name || "Treatment+ Dental Clinic",
            doctorName:
              planDoctors.map((d) => d.name).filter(Boolean).join(", ") ||
              plan.situation?.doctor?.name ||
              clinicSettings?.doctor?.name ||
              clinicSettings?.signerName ||
              clinicSettings?.name ||
              "",
            phone: clinicSettings?.phone || "+90 (212) 555 0199",
            whatsapp: clinicSettings?.phone || "",
            address: clinicSettings?.address || "İstanbul",
            stats: {
              satisfactionRate: "99.4%",
              yearsExperience: "15+ Yıl",
              happySmiles: "12,000+",
            },
          }}
          initialConditions={conditions}
          initialGeneralDiagnoses={plan.situation?.generalDiagnoses || diagnoses}
          initialXrayUrl={xrayKey ? `/api/media/${xrayKey}` : undefined}
          onUploadXray={handleUploadXray}
          onDeleteXray={handleDeleteXray}
          initialItems={studioItems}
          initialVisits={studioVisits}
          initialDiscounts={discounts}
          onDiscountsChange={setDiscounts}
          initialCurrency={currency === "TRY" ? "TRY" : currency === "USD" ? "USD" : "EUR"}
          initialLocale={locale}
          initialPalette={palette}
          initialTemplateId={planTemplateId as any}
          initialDoctor={planDoctor}
          initialDoctors={planDoctors}
          onLocaleChange={(next) => setLocale(next)}
          onPaletteChange={(next) => setPalette(next)}
          onTemplateIdChange={(next) => setPlanTemplateId(next)}
          onCurrencyChange={(next) => setCurrency(next)}
          onDoctorChange={(next) => setPlanDoctors([next])}
          onDoctorsChange={(next) => setPlanDoctors(next)}
          onSave={handleStudioSave}
          onItemsChange={handleStudioItemsChange}
          onVisitsChange={handleStudioVisitsChange}
          onConditionsChange={setConditions}
          isSaving={isPending}
          clinicSettings={
            clinicSettings && planDoctor?.name
              ? {
                  ...clinicSettings,
                  doctor: planDoctor,
                  signerName:
                    planDoctors.map((d) => d.name).filter(Boolean).join(", ") ||
                    planDoctor.name,
                  signerTitle: planDoctor.title || clinicSettings.signerTitle,
                }
              : clinicSettings
          }
        />

        {showShareModal && (
          <PlanShareModal
            planId={String(plan.id)}
            planTitle={title}
            patientName={patientName}
            patientContact={plan.patient?.contact}
            clinicName={clinicSettings?.name}
            isReady={Boolean(plan.status && plan.status.toLowerCase() !== "draft")}
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-12">
      {/* 1. Üst Araç Çubuğu — sabit üst bara taşındı */}
      <PageHeaderPortal>
        {/* Sol: Geri Dön + Studio Geçiş Butonu + Hasta & Başlık Rozeti */}
        <div className="flex min-w-0 items-center gap-2.5 flex-wrap">
          <Link
            href="/app/plans"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:border-slate-300 transition shadow-2xs mr-0.5"
            title="Tedavi Planlarına Dön"
          >
            <ArrowLeft className="size-4" />
          </Link>

          <button
            type="button"
            onClick={handleSwitchToStudio}
            className="group flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold px-3.5 py-2 text-xs border border-slate-800 shadow-xs hover:shadow-md transition-all duration-150 cursor-pointer active:scale-95"
            title="Modern 3D Treatment Studio Görünümüne Geç"
          >
            <Sparkles className="size-3.5 text-blue-400" />
            <span>Modern 3D Treatment Studio Görünümüne Geç</span>
            <ArrowRight className="size-3.5 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Hasta & Plan Başlığı Rozeti */}
          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-700 shadow-2xs">
            <User className="size-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-semibold text-slate-900">{patientName}</span>
            <span className="h-3.5 w-px shrink-0 bg-slate-200" />
            <input
              type="text"
              disabled={isLocked}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Plan Başlığı"
              className="bg-transparent font-medium text-slate-700 hover:text-slate-900 focus:text-slate-900 focus:outline-none w-32 sm:w-44 transition placeholder:text-slate-400"
              title="Plan Başlığını Düzenle"
            />
          </div>
        </div>

        {/* Sağ: İstatistik & Durum Rozeti */}
        <div className="flex shrink-0 items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs">
            <span>{visits.length} Seans</span>
            <span className="text-slate-300">•</span>
            <span>{items.length} Kalem</span>
          </div>

          {isLocked ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowUnlockConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-2xs transition cursor-pointer"
                title="Planı düzenlemeye aç"
              >
                <Unlock className="size-3.5 text-amber-700" />
                <span>Kilidi Aç (Düzenle)</span>
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs">
              {isAutoSaving || isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-cyan-600" />
                  <span>Kaydediliyor...</span>
                </>
              ) : isDirty ? (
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
      </PageHeaderPortal>

      {/* Mesaj Bildirimi */}
      {message && (
        <div
          className={`flex items-center justify-between rounded-2xl border p-3.5 text-xs font-medium shadow-2xs ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "ok" ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            ) : (
              <X className="size-4 shrink-0 text-rose-600" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}



      {/* 4. Ana Bölüm: Seanslar & Tedaviler VS Hesap Özeti (Sidebar) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sol Kolonlar: Seanslar & İndirimler */}
        <div className="space-y-5 lg:col-span-8 2xl:col-span-9">
          {visits.map((visit, visitIdx) => {
            const visitItems = items.filter(
              (it) =>
                it.visit_id === visit.id ||
                (!it.visit_id && visitIdx === 0) ||
                (!visits.some((v) => v.id === it.visit_id) && visitIdx === 0)
            );
            const visitSubtotal = visitItems.reduce((acc, it) => {
              if (it.is_package) return acc;
              return acc + (Number(it.quantity) || 1) * (Number(it.unit_price) || 0);
            }, 0);

            return (
              <div
                key={visit.id}
                className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
              >
                {/* Seans Başlığı & Kompakt Kontroller */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white shadow-2xs">
                      {visit.order_num}
                    </span>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={visit.title}
                      onChange={(e) =>
                        handleUpdateVisitField(visit.id, "title", e.target.value)
                      }
                      placeholder="Seans Başlığı..."
                      className="rounded-lg border border-transparent bg-transparent px-2 py-0.5 text-sm font-bold text-slate-900 transition hover:bg-white hover:border-slate-200 focus:bg-white focus:border-slate-300 focus:outline-hidden disabled:opacity-90"
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 font-medium">
                        Ara Toplam:{" "}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {formatMoney(money(visitSubtotal, currency))}
                      </span>
                    </div>

                    {!isLocked && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAddItem(visit.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-slate-800"
                        >
                          <Plus className="size-3.5" />
                          <span>Tedavi Ekle</span>
                        </button>

                        {visits.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVisit(visit.id)}
                            className="cursor-pointer rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            title="Seansı Sil"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tedavi Kalemleri Listesi */}
                <div>
                  {visitItems.length === 0 ? (
                    <div className="py-7 text-center text-xs text-slate-400">
                      Bu seansa henüz tedavi kalemi eklenmedi. &ldquo;+ Tedavi Ekle&rdquo; butonuna tıklayın.
                    </div>
                  ) : (
                    <div>
                      {/* Sütun Başlıkları */}
                      <div className="hidden grid-cols-12 gap-3 border-b border-slate-100 bg-slate-50/30 px-5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:grid">
                        <div className="col-span-4">İşlem / Tedavi</div>
                        <div className="col-span-2 text-center">Diş (FDI)</div>
                        <div className="col-span-1 text-center">Adet</div>
                        <div className="col-span-2 text-right">Birim Fiyat</div>
                        <div className="col-span-2 text-right">Tutar</div>
                        <div className="col-span-1"></div>
                      </div>

                      {/* Kalem Satırları */}
                      <div className="divide-y divide-slate-100">
                        {visitItems.map((item) => {
                          const originalIndex = items.findIndex((it) => it === item);
                          const lineTotalMinor =
                            (Number(item.quantity) || 1) * (Number(item.unit_price) || 0);

                          return (
                            <div
                              key={originalIndex}
                              className="p-3 sm:px-5 sm:py-3 transition hover:bg-slate-50/50"
                            >
                              {/* Ana Satır: Tedavi, Diş, Adet, Fiyat, Toplam */}
                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                {/* Tedavi Seçimi */}
                                <div className="sm:col-span-4">
                                  <label className="block text-[10px] font-bold text-slate-400 sm:hidden mb-1">
                                    Tedavi
                                  </label>
                                  <TreatmentCombobox
                                    disabled={isLocked}
                                    value={item.treatment_id}
                                    treatmentName={item.treatment_name}
                                    treatments={treatmentsCatalog}
                                    priceMap={priceMap}
                                    currency={currency}
                                    onChange={(selectedId) =>
                                      handleTreatmentChange(originalIndex, selectedId)
                                    }
                                  />
                                </div>

                                {/* Diş No (FDI) */}
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold text-slate-400 sm:hidden mb-1">
                                    Diş No (FDI)
                                  </label>
                                  <input
                                    data-tooth-input
                                    type="text"
                                    disabled={isLocked}
                                    placeholder="16, 21..."
                                    value={item.tooth_number}
                                    onFocus={() => {
                                      if (!isLocked && activeItemToothIndex !== originalIndex) {
                                        setActiveItemToothIndex(originalIndex);
                                      }
                                    }}
                                    onClick={() => {
                                      if (!isLocked && activeItemToothIndex !== originalIndex) {
                                        setActiveItemToothIndex(originalIndex);
                                      }
                                    }}
                                    onChange={(e) =>
                                      handleToothNumberChange(
                                        originalIndex,
                                        e.target.value
                                      )
                                    }
                                    className={`w-full cursor-pointer rounded-xl border bg-slate-50/50 hover:bg-white focus:bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:cursor-not-allowed disabled:bg-slate-100 ${
                                      activeItemToothIndex === originalIndex
                                        ? "border-slate-900 bg-white ring-2 ring-slate-900/10"
                                        : "border-slate-200"
                                    }`}
                                    title="Diş setini açmak için tıklayın"
                                  />
                                </div>

                                {/* Adet */}
                                <div className="sm:col-span-1">
                                  <label className="block text-[10px] font-bold text-slate-400 sm:hidden mb-1">
                                    Adet
                                  </label>
                                  <input
                                    type="number"
                                    min="1"
                                    disabled={isLocked}
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      handleItemFieldChange(
                                        originalIndex,
                                        "quantity",
                                        val === "" ? "" : Math.max(1, parseInt(val, 10) || 1)
                                      );
                                    }}
                                    onBlur={() => {
                                      if (!item.quantity || Number(item.quantity) < 1) {
                                        handleItemFieldChange(originalIndex, "quantity", 1);
                                      }
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-1.5 py-1.5 text-center text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:bg-slate-100 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  />
                                </div>

                                {/* Birim Fiyat */}
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold text-slate-400 sm:hidden mb-1">
                                    Birim Fiyat
                                  </label>
                                  <PriceInput
                                    disabled={isLocked}
                                    value={item.unit_price}
                                    onChange={(val) =>
                                      handleItemFieldChange(originalIndex, "unit_price", val)
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:bg-slate-100"
                                  />
                                </div>

                                {/* Satır Toplamı (Tutar) */}
                                <div className="sm:col-span-2 text-right">
                                  <label className="block text-[10px] font-bold text-slate-400 sm:hidden mb-1">
                                    Tutar
                                  </label>
                                  <div className="text-xs font-bold text-slate-900 truncate">
                                    {formatMoney(money(lineTotalMinor, currency))}
                                  </div>
                                </div>

                                {/* Sil Butonu */}
                                <div className="flex sm:col-span-1 items-center justify-end sm:justify-center">
                                  {!isLocked && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveItem(originalIndex)}
                                      className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                      title="Satırı Sil"
                                    >
                                      <Trash2 className="size-4" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Açılır FDI Diş Şeması Seçicisi */}
                              {activeItemToothIndex === originalIndex && !isLocked && (
                                <div
                                  data-tooth-picker
                                  className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 shadow-xs"
                                >
                                  <div className="flex items-center justify-between mb-2.5">
                                    <div className="text-xs font-bold text-slate-800">
                                      FDI Diş Numaralandırma Şeması
                                      <span className="ml-2 font-normal text-slate-500 text-[11px]">
                                        (Tıklayarak diş ekleyin veya çıkarın)
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActiveItemToothIndex(null)}
                                      className="cursor-pointer rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                                    >
                                      Kapat
                                    </button>
                                  </div>

                                  <div className="space-y-2">
                                    {/* Üst Çene */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                        Üst Çene (Maksilla)
                                      </div>
                                      <div className="flex flex-wrap items-center gap-1">
                                        {/* Sağ Çeyrek (18-11) */}
                                        <div className="flex items-center gap-1">
                                          {QUICK_TEETH.upper.slice(0, 8).map((tooth) => {
                                            const isPicked = (item.teeth || []).includes(tooth);
                                            return (
                                              <button
                                                key={tooth}
                                                type="button"
                                                onClick={() =>
                                                  handleToggleToothForItem(originalIndex, tooth)
                                                }
                                                className={`size-7 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                                  isPicked
                                                    ? "bg-slate-900 text-white"
                                                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                                }`}
                                              >
                                                {tooth}
                                              </button>
                                            );
                                          })}
                                        </div>
                                        <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block" />
                                        {/* Sol Çeyrek (21-28) */}
                                        <div className="flex items-center gap-1">
                                          {QUICK_TEETH.upper.slice(8).map((tooth) => {
                                            const isPicked = (item.teeth || []).includes(tooth);
                                            return (
                                              <button
                                                key={tooth}
                                                type="button"
                                                onClick={() =>
                                                  handleToggleToothForItem(originalIndex, tooth)
                                                }
                                                className={`size-7 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                                  isPicked
                                                    ? "bg-slate-900 text-white"
                                                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                                }`}
                                              >
                                                {tooth}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Alt Çene */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                        Alt Çene (Mandibula)
                                      </div>
                                      <div className="flex flex-wrap items-center gap-1">
                                        {/* Sağ Çeyrek (48-41) */}
                                        <div className="flex items-center gap-1">
                                          {QUICK_TEETH.lower.slice(0, 8).map((tooth) => {
                                            const isPicked = (item.teeth || []).includes(tooth);
                                            return (
                                              <button
                                                key={tooth}
                                                type="button"
                                                onClick={() =>
                                                  handleToggleToothForItem(originalIndex, tooth)
                                                }
                                                className={`size-7 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                                  isPicked
                                                    ? "bg-slate-900 text-white"
                                                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                                }`}
                                              >
                                                {tooth}
                                              </button>
                                            );
                                          })}
                                        </div>
                                        <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block" />
                                        {/* Sol Çeyrek (31-38) */}
                                        <div className="flex items-center gap-1">
                                          {QUICK_TEETH.lower.slice(8).map((tooth) => {
                                            const isPicked = (item.teeth || []).includes(tooth);
                                            return (
                                              <button
                                                key={tooth}
                                                type="button"
                                                onClick={() =>
                                                  handleToggleToothForItem(originalIndex, tooth)
                                                }
                                                className={`size-7 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                                  isPicked
                                                    ? "bg-slate-900 text-white"
                                                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                                }`}
                                              >
                                                {tooth}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Seans Notu (Her Seans Kartının Altında Tek Not Alanı) */}
                <div className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50/50 px-4 py-2.5 sm:px-5 rounded-b-2xl">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200/80 text-slate-500 shadow-2xs">
                    <FileText className="size-3.5" />
                  </div>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={visit.healing_note}
                    onChange={(e) =>
                      handleUpdateVisitField(visit.id, "healing_note", e.target.value)
                    }
                    placeholder="Seans notu / hekim açıklaması ekleyin (opsiyonel)..."
                    className="w-full rounded-xl border border-transparent bg-transparent px-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 transition hover:border-slate-200 hover:bg-white focus:border-slate-900 focus:bg-white focus:outline-hidden disabled:bg-transparent"
                  />
                </div>
              </div>
            );
          })}

          {/* Yeni Seans Ekle Butonu */}
          {!isLocked && (
            <button
              type="button"
              onClick={handleAddVisit}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white py-4 text-xs font-bold text-slate-600 shadow-2xs transition hover:border-slate-900 hover:bg-slate-50 hover:text-slate-900"
            >
              <CalendarPlus className="size-4" />
              <span>+ Yeni Tedavi Seansı Ekle</span>
            </button>
          )}

          {/* İndirimler & İskontolar Kartı */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BadgePercent className="size-4 text-slate-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  İndirimler & İskontolar
                </h3>
                {discounts.length > 0 && (
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    - {formatMoney(money(liveDiscount, currency))}
                  </span>
                )}
              </div>
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleAddDiscount}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition"
                >
                  <Plus className="size-3.5" />
                  <span>İndirim Ekle</span>
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {discounts.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-400">
                  Bu plana henüz özel indirim uygulanmadı.
                </p>
              ) : (
                discounts.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-2 text-xs"
                  >
                    <input
                      type="text"
                      disabled={isLocked}
                      placeholder="İndirim Etiketi (Örn: Nakit İndirimi)"
                      value={d.label}
                      onChange={(e) =>
                        setDiscounts(
                          discounts.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-hidden"
                    />
                    <div className="w-32">
                      <PriceInput
                        disabled={isLocked}
                        placeholder="Tutar"
                        value={d.amount}
                        onChange={(val) =>
                          setDiscounts(
                            discounts.map((item, i) =>
                              i === idx ? { ...item, amount: val } : item
                            )
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-hidden"
                      />
                    </div>
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDiscount(idx)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="İndirimi Kaldır"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sağ Kolonlar: Fiyatlandırma & Hesap Özeti (Sticky Sidebar) */}
        <div className="space-y-5 lg:col-span-4 2xl:col-span-3">
          <div className="sticky top-6 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                    <Receipt className="size-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-tight">
                      Fatura & Hesap Özeti
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Resmi kuruş hassasiyetli tutarlar
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  {items.length} Kalem
                </span>
              </div>
            </div>

            {/* Fatura / Masraf Dökümü (Kasa Fişi & Fatura Formatı) */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-dashed border-slate-200 pb-2">
                <span>Hizmet / İşlem</span>
                <span>Tutar</span>
              </div>

              {items.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400">
                  Henüz tedavi kalemi eklenmedi.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-3 pr-1 text-xs">
                  {visits.map((visit) => {
                    const visitItems = items.filter((it) => it.visit_id === visit.id);
                    if (visitItems.length === 0) return null;

                    return (
                      <div key={visit.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                          <span className="truncate">{visit.title}</span>
                        </div>

                        <div className="space-y-1.5 pl-2 border-l-2 border-slate-200">
                          {visitItems.map((item, idx) => {
                            const itemTotal = item.is_package
                              ? 0
                              : (Number(item.quantity) || 1) * (Number(item.unit_price) || 0);

                            return (
                              <div
                                key={idx}
                                className="flex items-start justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="truncate font-semibold text-slate-800">
                                    {item.treatment_name || "Tedavi"}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                    {item.tooth_number && (
                                      <span className="rounded bg-slate-200/80 px-1 font-semibold text-slate-700">
                                        Diş: {item.tooth_number}
                                      </span>
                                    )}
                                    <span>
                                      {item.quantity} Adet ×{" "}
                                      {formatMoney(money(item.unit_price, currency))}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  {item.is_package ? (
                                    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                      Paket İçi
                                    </span>
                                  ) : (
                                    <span className="font-bold text-slate-900">
                                      {formatMoney(money(itemTotal, currency))}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Varsa seansı olmayan kalemler */}
                  {items.filter((it) => !visits.some((v) => v.id === it.visit_id)).length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-bold text-slate-700">Diğer İşlemler</div>
                      <div className="space-y-1.5 pl-2 border-l-2 border-slate-200">
                        {items
                          .filter((it) => !visits.some((v) => v.id === it.visit_id))
                          .map((item, idx) => {
                            const itemTotal = item.is_package
                              ? 0
                              : (Number(item.quantity) || 1) * (Number(item.unit_price) || 0);

                            return (
                              <div
                                key={idx}
                                className="flex items-start justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="truncate font-semibold text-slate-800">
                                    {item.treatment_name || "Tedavi"}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                    {item.tooth_number && (
                                      <span className="rounded bg-slate-200/80 px-1 font-semibold text-slate-700">
                                        Diş: {item.tooth_number}
                                      </span>
                                    )}
                                    <span>
                                      {item.quantity} Adet ×{" "}
                                      {formatMoney(money(item.unit_price, currency))}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  {item.is_package ? (
                                    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                      Paket İçi
                                    </span>
                                  ) : (
                                    <span className="font-bold text-slate-900">
                                      {formatMoney(money(itemTotal, currency))}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Uygulanan İndirimler */}
                  {discounts.length > 0 && (
                    <div className="pt-2 border-t border-dashed border-slate-200 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                        Uygulanan İndirimler
                      </div>
                      {discounts.map((d, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs text-rose-600"
                        >
                          <span className="truncate">{d.label || "İndirim"}</span>
                          <span className="font-bold shrink-0">
                            - {formatMoney(money(d.amount, currency))}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tutar Dökümü */}
            <div className="space-y-2 border-y border-slate-100 py-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Ara Toplam:</span>
                <span className="font-bold text-slate-900 text-sm">
                  {formatMoney(money(liveSubtotal, currency))}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Toplam İndirim:</span>
                <span className="font-bold text-rose-600 text-sm">
                  - {formatMoney(money(liveDiscount, currency))}
                </span>
              </div>
            </div>

            {/* Genel Toplam Vurgulu Kartı */}
            <div className="rounded-xl bg-slate-900 p-4 text-white shadow-xs">
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                Genel Toplam (KDV Dahil)
              </div>
              <div className="mt-1 text-2xl font-black tracking-tight">
                {formatMoney(money(liveGrandTotal, currency))}
              </div>
            </div>

            {/* Eylem Butonları */}
            <div className="space-y-2 pt-1">
              {!isLocked ? (
                <>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setShowConfirmReady(true)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    <FileCheck2 className="size-3.5 text-emerald-400" />
                    <span>Planı Onayla & Hazırla</span>
                  </button>

                  {/* Otomatik Kayıt Durum Bilgisi */}
                  <div className="flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-slate-500">
                    {isAutoSaving || isPending ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin text-cyan-600" />
                        <span className="text-slate-600">Değişiklikler kaydediliyor...</span>
                      </>
                    ) : isDirty ? (
                      <>
                        <span className="size-2 rounded-full bg-amber-400 animate-pulse" />
                        <span className="text-slate-600">Değişiklikler kaydediliyor...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                        <span className="text-slate-500">Tüm değişiklikler otomatik kaydedildi</span>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition active:scale-98"
                >
                  <FileText className="size-4" />
                  <span>Sunumlar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Onaylama ve Kesinleştirme Onay Modalı */}
      {showConfirmReady && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-md transition-all duration-300">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-8 ring-blue-50/50 mb-4">
              <FileCheck2 className="size-5" />
            </div>

            <h3 className="text-base font-bold text-slate-900">
              Tedavi Planını Onaylamak İstiyor musunuz?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Bu işlem planı taslak aşamasından çıkarıp resmi teklif haline getirir:
            </p>

            <div className="mt-3.5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>Hastaya özel <strong>interaktif web sunumu</strong> ve <strong>kurumsal PDF teklif dosyası</strong> hazırlanır.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>WhatsApp, SMS ve QR kod ile hasta paylaşımı aktif hale gelir.</span>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 p-2.5 text-[11px] text-amber-900 leading-relaxed">
              <AlertCircle className="size-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Bilgi:</strong> Hastaya sunulan teklifin tutarlılığı ve resmiyeti için, onay sonrasında seanslar ve tedavi satırları <strong>düzenlemeye kapatılır</strong>.
              </span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmReady(false)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleLockReady}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50 transition active:scale-98"
              >
                {isPending ? (
                  <>
                    <span className="size-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Hazırlanıyor...</span>
                  </>
                ) : (
                  <>
                    <FileCheck2 className="size-3.5" />
                    <span>Evet, Onayla & Hazırla</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kilidi Aç Onay Modalı */}
      {showUnlockConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => !isUnlocking && setShowUnlockConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="classic-unlock-confirm-title"
            className="tp-modal-enter w-full max-w-xs rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
              <Unlock className="size-5" />
            </div>
            <h4
              id="classic-unlock-confirm-title"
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
                onClick={async () => {
                  setIsUnlocking(true);
                  try {
                    const ok = await handleUnlockPlan();
                    if (ok) setShowUnlockConfirm(false);
                  } finally {
                    setIsUnlocking(false);
                  }
                }}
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

      {/* Ultimate Web Sunumu & Paylaşım Modalı */}
      <PlanShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        planId={String(plan.id)}
        planTitle={title}
        patientName={patientName}
        patientContact={plan.patient?.contact}
        clinicName={clinicSettings?.name}
        isReady={isLocked}
      />
    </div>
  );
}
