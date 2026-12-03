"use client";

import { useRouter } from "next/navigation";
import React, { useMemo, useState, useTransition } from "react";

import type { Diagnosis, PriceList, Treatment } from "@/modules/catalog/domain/catalog";
import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import type { Patient, Plan } from "@/modules/plan/domain/plan";
import type { Currency } from "@/shared/money";
import {
  TreatmentStudio,
  inferTreatmentType,
  type PlanDiscount,
  type StudioPlanItem,
  type StudioVisit,
  type ToothCondition,
} from "@/ui/treatment-studio";
import { deleteMediaAction, uploadMediaAction } from "../../actions";
import {
  generatePdfAction,
  readyPlanAction,
  reopenPlanAction,
  savePlanDetailsAction,
  updatePlanXrayAction,
} from "../actions";

interface Props {
  workspaceId: string;
  initialPlan: Plan;
  patients: Patient[];
  diagnosesCatalog: Diagnosis[];
  treatmentsCatalog: Treatment[];
  priceLists: PriceList[];
  clinicSettings: ClinicSettings;
  allowsWebPresentation?: boolean;
}

export function ClassicPlanClient({
  workspaceId,
  initialPlan,
  treatmentsCatalog,
  priceLists,
  clinicSettings,
  allowsWebPresentation = false,
}: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(initialPlan);
  const isLocked = Boolean(plan.status && plan.status.toLowerCase() !== "draft");
  const [isPending] = useTransition();

  // Plan presentation & header states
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

  // Visits state
  const [visits, setVisits] = useState(
    (plan.visits && plan.visits.length > 0
      ? plan.visits
      : [
          {
            id: "v-temp-1",
            orderNum: 1,
            title: "1. Seans: Muayene & Tedavi",
            phaseLabel: "1. Aşama",
            visitDate: "",
            healingNote: "",
            chartTeeth: [] as string[],
          },
        ]
    ).map((v, i) => ({
      id: v.id ? String(v.id) : `v-temp-${i + 1}`,
      order_num: v.orderNum || i + 1,
      title: v.title || `${i + 1}. Seans`,
      phase_label: v.phaseLabel || "",
      visit_date: v.visitDate || "",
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

  // Persisted S3 X-ray key state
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

  const handleUnlockPlan = async (): Promise<boolean> => {
    try {
      const res = await reopenPlanAction(String(plan.id), workspaceId);
      if (!res.success || !res.data) {
        return false;
      }
      setPlan(res.data);
      if (res.data.currency) {
        setCurrency(res.data.currency);
      }
      router.refresh();
      return true;
    } catch {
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
      visitDate: v.visit_date,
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
        teeth:
          it.teeth ||
          (it.tooth_number
            ? it.tooth_number
                .split(/[,;\s]+/)
                .map((s) => s.trim())
                .filter(Boolean)
            : []),
        quantity: Number(it.quantity) || 1,
        unitPrice: (Number(it.unit_price) || 0) / 100,
        isPackage: Boolean(it.is_package),
        visitId: it.visit_id || visits[0]?.id || "v-1",
        description: it.description,
        animationCode: it.animation_code,
      };
    });
  }, [items, visits, treatmentsCatalog]);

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

    const isTempVisitId = (idStr: string) =>
      idStr.startsWith("v-temp-") || idStr.startsWith("v-allon4-") || idStr.startsWith("v-");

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
        id: isTempVisitId(v.id) ? undefined : v.id,
        order_num: i + 1,
        title: v.title,
        phase_label: v.phaseLabel,
        visit_date: v.visitDate || "",
        healing_note: v.healingNote || "",
        chart_teeth: v.chartTeeth,
      })),
      items: studioData.items.map((it, i) => {
        const matchedVisitIdx = studioData.visits.findIndex((v) => v.id === it.visitId);
        let mappedVisitId: string | undefined;
        if (matchedVisitIdx >= 0) {
          const matchedVisit = studioData.visits[matchedVisitIdx];
          mappedVisitId =
            matchedVisit && !isTempVisitId(matchedVisit.id)
              ? matchedVisit.id
              : String(matchedVisitIdx + 1);
        } else if (it.visitId && !isTempVisitId(it.visitId)) {
          mappedVisitId = it.visitId;
        }

        return {
          id: it.id.startsWith("it-") || it.id.startsWith("tpl-") ? undefined : it.id,
          visit_id: mappedVisitId,
          treatment_id: it.treatmentId,
          treatment_name: it.treatmentName,
          tooth_number: it.teeth && it.teeth.length > 0 ? it.teeth.join(", ") : "",
          teeth: it.teeth,
          quantity: it.quantity,
          unit_price: Math.round(it.unitPrice * 100),
          is_package: Boolean(it.isPackage),
          order_num: i + 1,
        };
      }),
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
          visit_date: v.visitDate || "",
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
  };

  const handleStudioLockReady = async () => {
    const res = await readyPlanAction(String(plan.id), workspaceId);
    if (!res.success || !res.data) {
      throw new Error(res.error || "Plan onaylanamadı");
    }

    generatePdfAction(String(plan.id)).catch(() => {});

    setPlan(res.data);
    router.refresh();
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
      const visitIdToUse = it.visitId || visits[0]?.id;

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
        visit_date: v.visitDate || "",
        healing_note: v.healingNote || "",
        chart_teeth: v.chartTeeth || [],
      };
    });
    setVisits(convertedVisits);
  };

  return (
    <div className="w-full">
      <TreatmentStudio
        embedded={true}
        backHref="/app/plans"
        planId={String(plan.id)}
        planTitle={title}
        onPlanTitleChange={(newTitle) => setTitle(newTitle)}
        planStatus={plan.status}
        isLocked={isLocked}
        pdfQuotaChargedAt={plan.pdfQuotaChargedAt}
        freeEditsUsed={plan.freeEditsUsed ?? 0}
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
        allowsWebPresentation={allowsWebPresentation}
      />
    </div>
  );
}
