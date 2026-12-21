
import { revalidatePath } from "@/platform/nav";

import { getRuntime } from "@/bootstrap";
import type { Diagnosis, PriceList, Treatment } from "@/modules/catalog/domain/catalog";
import type { ClinicDoctor, ClinicSettings } from "@/modules/clinic/domain/clinic";
import type { Patient, Plan, Situation } from "@/modules/plan/domain/plan";
import type {
  PlanAnalytics,
  ShareLink,
  ShareResult,
  UltimatePlanDTO,
} from "@/modules/share/domain/share";
import {
  isProfessionalTier,
  isSubscriptionActive,
} from "@/modules/subscription/domain/subscription";
import { resolveActiveSession } from "@/platform/auth/session";
import type { ID } from "@/shared/id";

export type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  unauthenticated?: boolean;
};

export async function fetchPlansListAction(): Promise<
  ActionResult<{
    workspaceId: string;
    plans: Plan[];
    patients: Patient[];
    doctors: ClinicDoctor[];
    currency: "TRY" | "EUR" | "USD";
    allowsWebPresentation: boolean;
  }>
> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum bulunamadı. Lütfen giriş yapın.",
      };
    }

    const [plans, patients, settings, subscription] = await Promise.all([
      runtime.plan.listPlans(session.accessToken),
      runtime.plan.list(session.accessToken),
      runtime.clinic.getSettings(session.accessToken).catch(() => null),
      runtime.subscription.getCurrent(session.accessToken).catch(() => null),
    ]);

    const fromTeam = (settings?.team ?? []).filter((d) => d.name.trim().length > 0);
    const doctors: ClinicDoctor[] =
      fromTeam.length > 0
        ? fromTeam
        : settings?.doctor?.name?.trim()
          ? [settings.doctor]
          : [];

    return {
      success: true,
      data: {
        workspaceId: session.clinicId,
        plans,
        patients,
        doctors,
        currency: settings?.currency || "TRY",
        allowsWebPresentation: Boolean(
          subscription &&
            isSubscriptionActive(subscription) &&
            (subscription.hasPatientPortal ?? isProfessionalTier(subscription.tier))
        ),
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Planlar yüklenemedi";
    if (msg.includes("unauthenticated")) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }
    return { success: false, error: msg };
  }
}

export async function fetchPlanDetailAction(planId: string): Promise<
  ActionResult<{
    workspaceId: string;
    plan: Plan;
    patients: Patient[];
    diagnoses: Diagnosis[];
    treatments: Treatment[];
    priceLists: PriceList[];
    clinicSettings: ClinicSettings;
    allowsWebPresentation: boolean;
  }>
> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum bulunamadı. Lütfen giriş yapın.",
      };
    }

    const tok = session.accessToken;
    let [diagnoses, allTreatments, priceLists] = await Promise.all([
      runtime.catalog.listDiagnoses(tok),
      runtime.catalog.listTreatments(tok, { includeInactive: true }),
      runtime.catalog.listPriceLists(tok),
    ]);

    if (allTreatments.length === 0) {
      await seedDefaultCatalog(tok);
      [diagnoses, allTreatments, priceLists] = await Promise.all([
        runtime.catalog.listDiagnoses(tok),
        runtime.catalog.listTreatments(tok, { includeInactive: true }),
        runtime.catalog.listPriceLists(tok),
      ]);
    } else if (allTreatments.length <= 5 && !allTreatments.some((t) => t.code === "TR06")) {
      await ensureStandard3DTreatments(tok, allTreatments, priceLists);
      [allTreatments, priceLists] = await Promise.all([
        runtime.catalog.listTreatments(tok, { includeInactive: true }),
        runtime.catalog.listPriceLists(tok),
      ]);
    }

    const treatments = allTreatments.filter((t) => t.isActive !== false);

    // Load items for default price list so treatment prices populate per workspace
    const defaultPl = priceLists.find((pl) => pl.isDefault) || priceLists[0];
    if (defaultPl) {
      try {
        const detail = await runtime.catalog.getPriceList(defaultPl.id, tok);
        priceLists = priceLists.map((pl) =>
          pl.id === defaultPl.id ? { ...pl, items: detail.items } : pl
        );
      } catch {
        // Ignore if price list detail fails
      }
    }

    const [plan, patients, clinicSettings, subscription] = await Promise.all([
      runtime.plan.getById(planId as ID, tok),
      runtime.plan.list(tok),
      runtime.clinic.getSettings(tok),
      runtime.subscription.getCurrent(tok).catch(() => null),
    ]);

    return {
      success: true,
      data: {
        workspaceId: session.clinicId,
        plan,
        patients,
        diagnoses,
        treatments,
        priceLists,
        clinicSettings,
        allowsWebPresentation: Boolean(
          subscription &&
            isSubscriptionActive(subscription) &&
            (subscription.hasPatientPortal ?? isProfessionalTier(subscription.tier))
        ),
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Plan detayı yüklenemedi";
    if (msg.includes("unauthenticated")) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }
    return { success: false, error: msg };
  }
}

export type SavePlanPayload = {
  workspaceId?: string;
  title: string;
  palette?: "navy" | "forest" | "rose" | "slate";
  locale?: "tr" | "en" | "ar" | "ru";
  currency?: "TRY" | "EUR" | "USD";
  diagnoses: string[];
  situation?: Situation;
  visits: {
    id?: string;
    order_num: number;
    title: string;
    phase_label?: string;
    visit_date?: string;
    healing_note?: string;
    chart_teeth?: string[];
  }[];
  items: {
    id?: string;
    visit_id?: string;
    treatment_id?: string;
    treatment_name: string;
    animation_code?: string;
    tooth_number?: string;
    teeth?: string[];
    description?: string;
    quantity: number;
    unit_price: number;
    is_package: boolean;
    order_num?: number;
  }[];
  discounts: {
    id?: string;
    label: string;
    amount: number;
    order_num?: number;
  }[];
};

export async function savePlanDetailsAction(
  planId: string,
  payload: SavePlanPayload
): Promise<ActionResult<Plan>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (payload.workspaceId && payload.workspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    // 1. Update Header (if plan was prematurely marked ready by a draft PDF preview, reopen draft first)
    const headerInput = {
      title: payload.title,
      diagnoses: payload.diagnoses,
      palette: payload.palette,
      locale: payload.locale,
      currency: payload.currency,
      situation: payload.situation,
    };
    try {
      await runtime.plan.updatePlanHeader(
        planId as ID,
        headerInput,
        session.accessToken
      );
    } catch (headerErr: unknown) {
      const errMsg = headerErr instanceof Error ? headerErr.message : "";
      if (errMsg.includes("cannot modify ready or finalized plan") || errMsg.includes("plan_locked")) {
        await runtime.plan.reopenDraft(planId as ID, session.accessToken);
        await runtime.plan.updatePlanHeader(
          planId as ID,
          headerInput,
          session.accessToken
        );
      } else {
        throw headerErr;
      }
    }

    // 2. Put Visits
    const updatedWithVisits = await runtime.plan.putVisits(
      planId as ID,
      payload.visits.map((v, i) => ({
        id: v.id,
        order_num: v.order_num || i + 1,
        title: v.title,
        phase_label: v.phase_label,
        visit_date: v.visit_date,
        healing_note: v.healing_note,
        chart_teeth: v.chart_teeth,
      })),
      session.accessToken
    );

    // Map temporary or index-based visit IDs to real saved visit IDs
    const visitIdMap = new Map<string, string>();
    payload.visits.forEach((v, i) => {
      const realVisit = updatedWithVisits.visits?.[i];
      if (realVisit?.id) {
        const realIdStr = String(realVisit.id);
        if (v.id) visitIdMap.set(String(v.id), realIdStr);
        visitIdMap.set(`v-${i + 1}`, realIdStr);
        visitIdMap.set(`v-temp-${i + 1}`, realIdStr);
        visitIdMap.set(String(i + 1), realIdStr);
      }
    });
    const fallbackVisitId = updatedWithVisits.visits?.[0]?.id
      ? String(updatedWithVisits.visits[0].id)
      : undefined;

    // 3. Put Items (Server calculates subtotal)
    await runtime.plan.putItems(
      planId as ID,
      payload.items.map((it, i) => {
        const assignedVisitId = it.visit_id
          ? visitIdMap.get(String(it.visit_id)) || it.visit_id
          : fallbackVisitId;
        return {
          id: it.id,
          visit_id: assignedVisitId,
          treatment_id: it.treatment_id,
          treatment_name: it.treatment_name,
          animation_code: it.animation_code,
          tooth_number: it.tooth_number,
          teeth: it.teeth,
          description: it.description,
          quantity: it.quantity,
          unit_price: it.unit_price,
          is_package: it.is_package,
          order_num: it.order_num || i + 1,
        };
      }),
      session.accessToken
    );

    // 4. Put Discounts (Server calculates grand total)
    const updatedPlan = await runtime.plan.putDiscounts(
      planId as ID,
      payload.discounts.map((d, i) => ({
        id: d.id,
        label: d.label,
        amount: d.amount,
        order_num: d.order_num || i + 1,
      })),
      session.accessToken
    );

    revalidatePath("/app/plans");
    revalidatePath(`/app/plans/${planId}`);

    return { success: true, data: updatedPlan };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Plan kaydedilemedi";
    return { success: false, error: msg };
  }
}

export async function updatePlanXrayAction(
  planId: string,
  xrayKey: string,
  workspaceId?: string
): Promise<ActionResult<Plan>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (workspaceId && workspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    const current = await runtime.plan.getById(planId as ID, session.accessToken);
    const nextSituation: Situation = {
      xrayKey: xrayKey.trim(),
      chartTeeth: current.situation?.chartTeeth ?? [],
      toothFindings: current.situation?.toothFindings ?? [],
      generalDiagnoses: current.situation?.generalDiagnoses ?? current.diagnoses ?? [],
    };

    const updatedPlan = await runtime.plan.updatePlanHeader(
      planId as ID,
      { situation: nextSituation },
      session.accessToken
    );

    revalidatePath("/app/plans");
    revalidatePath(`/app/plans/${planId}`);

    return { success: true, data: updatedPlan };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Röntgen güncellenemedi";
    return { success: false, error: msg };
  }
}

export async function generatePdfAction(
  planId: string
): Promise<ActionResult<{ success: boolean }>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    await runtime.backend.request({
      path: `/v1/plans/${planId}/pdf`,
      method: "POST",
      accessToken: session.accessToken,
    });

    return { success: true, data: { success: true } };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "PDF oluşturulamadı";
    return { success: false, error: msg };
  }
}

function formatPlanError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : "";
  const lower = raw.toLowerCase();
  if (
    lower.includes("subscription is expired or inactive") ||
    lower.includes("subscription_inactive")
  ) {
    return "Aboneliğiniz duraklatılmış, süresi dolmuş veya aktif değil. Yeni tedavi planı oluşturmak için lütfen paketinizi aktifleştirin veya yenileyin.";
  }
  if (
    lower.includes("active subscription required") ||
    lower.includes("subscription_required")
  ) {
    return "Tedavi planı oluşturabilmek için aktif bir aboneliğiniz olmalıdır.";
  }
  if (lower.includes("monthly pdf allowance reached") || lower.includes("quota_exceeded")) {
    return "Aylık belge krediniz doldu. Ek kredi paketi satın alabilir veya yeni dönem başlangıcını bekleyebilirsiniz.";
  }
  if (
    lower.includes("ultimate subscription tier required") ||
    lower.includes("upgrade_required")
  ) {
    return "İnteraktif 3D sunumu oluşturmak için Professional paketine yükseltmeniz gerekir.";
  }
  return raw || fallback;
}

export async function createPlanAction(
  patientId: string,
  title: string,
  diagnoses: string[] = [],
  expectedWorkspaceId?: string,
  currency?: "TRY" | "EUR" | "USD",
  doctors?: ClinicDoctor | ClinicDoctor[]
): Promise<ActionResult<Plan>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (expectedWorkspaceId && expectedWorkspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    const doctorList = (
      Array.isArray(doctors) ? doctors : doctors ? [doctors] : []
    ).filter((d) => d && d.name.trim().length > 0);
    const primaryDoctor = doctorList[0];

    // 1. Create plan (persist selected doctors directly on this plan's situation)
    const newPlan = await runtime.plan.createPlan(
      {
        patientId,
        title: title || "Tedavi Planı",
        currency,
        diagnoses,
        situation:
          doctorList.length > 0
            ? { doctor: primaryDoctor, doctors: doctorList }
            : undefined,
      },
      session.accessToken
    );

    // 2. Default 1 Visit
    const updatedWithVisits = await runtime.plan.putVisits(
      newPlan.id,
      [
        { order_num: 1, title: "1. Seans: Muayene & Tedavi" },
      ],
      session.accessToken
    );

    revalidatePath("/app/plans");
    return { success: true, data: updatedWithVisits };
  } catch (err: unknown) {
    return { success: false, error: formatPlanError(err, "Plan oluşturulamadı.") };
  }
}

export async function reopenPlanAction(
  planId: string,
  expectedWorkspaceId?: string
): Promise<ActionResult<Plan>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (expectedWorkspaceId && expectedWorkspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    const plan = await runtime.plan.reopenDraft(
      planId as ID,
      session.accessToken
    );
    revalidatePath("/app/plans");
    revalidatePath(`/app/plans/${planId}`);

    return { success: true, data: plan };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Plan düzenlemeye açılamadı";
    return { success: false, error: msg };
  }
}

export async function readyPlanAction(
  planId: string,
  expectedWorkspaceId?: string
): Promise<ActionResult<Plan>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (expectedWorkspaceId && expectedWorkspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    const readyPlan = await runtime.plan.markReady(
      planId as ID,
      session.accessToken
    );

    // Automatically trigger PDF generation (web share link is created manually by user)
    runtime.backend
      .request({
        path: `/v1/plans/${planId}/pdf`,
        method: "POST",
        accessToken: session.accessToken,
      })
      .catch(() => {});

    revalidatePath("/app/plans");
    revalidatePath(`/app/plans/${planId}`);

    return { success: true, data: readyPlan };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Plan onaylanamadı";
    return { success: false, error: msg };
  }
}

export async function createPatientAction(
  name: string,
  contact: string,
  expectedWorkspaceId?: string,
  country?: string
): Promise<ActionResult<Patient>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    if (expectedWorkspaceId && expectedWorkspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için işlem engellendi.",
      };
    }

    const patient = await runtime.plan.createPatient(
      { name, contact, country: country?.trim() || "" },
      session.accessToken
    );
    revalidatePath("/app/plans");
    return { success: true, data: patient };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Hasta eklenemedi";
    return { success: false, error: msg };
  }
}

const ADDITIONAL_3D_CATALOG_ITEMS: { code: string; name: string; amount: number }[] = [
  { code: "TR06", name: "Diş Çekimi (Cerrahi Ekstraksiyon)", amount: 180000 },
  { code: "TR07", name: "Multi-Unit Abutment & İyileşme Başlığı", amount: 320000 },
  { code: "TR08", name: "Fissür Örtücü (Koruyucu Sealant)", amount: 90000 },
  { code: "TR09", name: "Lamina Veneer (Yaprak Porselen)", amount: 650000 },
  { code: "TR10", name: "Kalıcı Zirkonyum Köprü Protezi", amount: 1440000 },
  { code: "TR11", name: "Diş Taşı Temizliği (Detertraj & Polisaj)", amount: 160000 },
  { code: "TR12", name: "Ofis Tipi Diş Beyazlatma (Bleaching)", amount: 420000 },
  { code: "TR13", name: "Sinüs Lifting & Kemik Grefti", amount: 850000 },
];

export async function ensureStandard3DTreatments(
  accessToken: string,
  existingTreatments: Treatment[],
  existingPriceLists: PriceList[]
): Promise<void> {
  try {
    const runtime = getRuntime();
    const existingCodes = new Set(existingTreatments.map((t) => (t.code || "").toUpperCase()));
    const missingSpecs = ADDITIONAL_3D_CATALOG_ITEMS.filter((item) => !existingCodes.has(item.code));
    if (missingSpecs.length === 0) return;

    const created = await Promise.all(
      missingSpecs.map((spec) =>
        runtime.catalog.createTreatment({ code: spec.code, name: spec.name }, accessToken)
      )
    );

    let defaultPl = existingPriceLists.find((pl) => pl.isDefault) || existingPriceLists[0];
    if (!defaultPl) {
      defaultPl = await runtime.catalog.createPriceList(
        { name: "2026 Standart Tarife", currency: "TRY", isDefault: true },
        accessToken
      );
    }

    let existingItems: { treatmentId: string; amount: number }[] = [];
    try {
      const plDetail = await runtime.catalog.getPriceList(defaultPl.id, accessToken);
      existingItems = (plDetail.items || []).map((i) => ({
        treatmentId: String(i.treatmentId),
        amount: i.amount,
      }));
    } catch {
      // ignore
    }

    const newPriceItems = created.map((tr, idx) => ({
      treatmentId: String(tr.id),
      amount: missingSpecs[idx]?.amount ?? 150000,
    }));

    await runtime.catalog.setPriceItems(
      defaultPl.id,
      [...existingItems, ...newPriceItems],
      accessToken
    );
  } catch {
    // Non-fatal if concurrent seed happens
  }
}

export async function seedDefaultCatalog(accessToken: string): Promise<void> {
  const runtime = getRuntime();

  // Create diagnoses
  await Promise.all([
    runtime.catalog.createDiagnosis(
      { code: "K02.1", name: "Dentin Çürüğü" },
      accessToken
    ),
    runtime.catalog.createDiagnosis(
      { code: "K04.0", name: "Pulpitis / Kanal İhtiyacı" },
      accessToken
    ),
    runtime.catalog.createDiagnosis(
      { code: "K05.1", name: "Kronik Gingivitis" },
      accessToken
    ),
    runtime.catalog.createDiagnosis(
      { code: "K08.1", name: "Diş Kaybı / Eksiklik" },
      accessToken
    ),
  ]);

  // Create treatments (all 13 3D-supported treatments)
  const [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13] = await Promise.all([
    runtime.catalog.createTreatment(
      { code: "TR01", name: "Kompozit Dolgu (Estetik)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR02", name: "Kanal Tedavisi (Endodonti)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR03", name: "Zirkonyum Porselen Kron" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR04", name: "Dental İmplant Tedavisi" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR05", name: "Panoramik Röntgen (Paket İçi)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR06", name: "Diş Çekimi (Cerrahi Ekstraksiyon)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR07", name: "Multi-Unit Abutment & İyileşme Başlığı" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR08", name: "Fissür Örtücü (Koruyucu Sealant)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR09", name: "Lamina Veneer (Yaprak Porselen)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR10", name: "Kalıcı Zirkonyum Köprü Protezi" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR11", name: "Diş Taşı Temizliği (Detertraj & Polisaj)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR12", name: "Ofis Tipi Diş Beyazlatma (Bleaching)" },
      accessToken
    ),
    runtime.catalog.createTreatment(
      { code: "TR13", name: "Sinüs Lifting & Kemik Grefti" },
      accessToken
    ),
  ]);

  // Create default price list
  const pl = await runtime.catalog.createPriceList(
    { name: "2026 Standart Tarife", currency: "TRY", isDefault: true },
    accessToken
  );

  // Set prices (in kuruş minor units)
  await runtime.catalog.setPriceItems(
    pl.id,
    [
      { treatmentId: t1.id, amount: 150000 }, // 1,500.00 TL
      { treatmentId: t2.id, amount: 350000 }, // 3,500.00 TL
      { treatmentId: t3.id, amount: 480000 }, // 4,800.00 TL
      { treatmentId: t4.id, amount: 1400000 }, // 14,000.00 TL
      { treatmentId: t5.id, amount: 60000 }, // 600.00 TL
      { treatmentId: t6.id, amount: 180000 }, // 1,800.00 TL
      { treatmentId: t7.id, amount: 320000 }, // 3,200.00 TL
      { treatmentId: t8.id, amount: 90000 }, // 900.00 TL
      { treatmentId: t9.id, amount: 650000 }, // 6,500.00 TL
      { treatmentId: t10.id, amount: 1440000 }, // 14,400.00 TL
      { treatmentId: t11.id, amount: 160000 }, // 1,600.00 TL
      { treatmentId: t12.id, amount: 420000 }, // 4,200.00 TL
      { treatmentId: t13.id, amount: 850000 }, // 8,500.00 TL
    ],
    accessToken
  );
}

// ==========================================
// Ultimate Share & Presentation Actions
// ==========================================

export async function createShareLinkAction(
  planId: string,
  ttlHours: number = 720
): Promise<ActionResult<ShareResult>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    const res = await runtime.backend.request<ShareResult>({
      path: `/v1/plans/${planId}/share`,
      method: "POST",
      body: { ttl_hours: ttlHours },
      accessToken: session.accessToken,
    });

    // Make sure public_url points to frontend domain if available
    const appBase = runtime.config.app.url;
    const frontendPublicUrl = `${appBase.replace(/\/$/, "")}/p/${res.token}`;

    revalidatePath(`/app/plans/${planId}`);
    revalidatePath("/app");
    return {
      success: true,
      data: {
        ...res,
        public_url: frontendPublicUrl,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Paylaşım linki oluşturulamadı";
    return { success: false, error: msg };
  }
}

export async function listShareLinksAction(
  planId: string
): Promise<ActionResult<ShareLink[]>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    const res = await runtime.backend.request<{ links?: ShareLink[] } | ShareLink[]>({
      path: `/v1/plans/${planId}/share`,
      method: "GET",
      accessToken: session.accessToken,
    });

    const links = Array.isArray(res) ? res : res?.links || [];
    return { success: true, data: links };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Paylaşım linkleri getirilemedi";
    return { success: false, error: msg };
  }
}

export async function revokeShareLinkAction(
  planId: string,
  linkId: string
): Promise<ActionResult<{ success: boolean }>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    await runtime.backend.request({
      path: `/v1/plans/${planId}/share/${linkId}`,
      method: "DELETE",
      accessToken: session.accessToken,
    });

    revalidatePath(`/app/plans/${planId}`);
    revalidatePath("/app");
    return { success: true, data: { success: true } };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Paylaşım linki iptal edilemedi";
    return { success: false, error: msg };
  }
}

export async function getPlanAnalyticsAction(
  planId: string
): Promise<ActionResult<PlanAnalytics>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    const analytics = await runtime.backend.request<PlanAnalytics>({
      path: `/v1/plans/${planId}/analytics`,
      method: "GET",
      accessToken: session.accessToken,
    });

    return { success: true, data: analytics };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Analitik verileri alınamadı";
    return { success: false, error: msg };
  }
}

// apiErrorMessage turns the API's {"error":{"message"}} body into text a
// patient can read, instead of showing raw JSON.
async function apiErrorMessage(res: Response, fallback: string): Promise<string> {
  const text = await res.text().catch(() => "");
  try {
    const body = JSON.parse(text) as { error?: { message?: unknown } | string };
    const msg = typeof body.error === "string" ? body.error : body.error?.message;
    if (typeof msg === "string" && msg.trim()) return msg;
  } catch {
    // not JSON
  }
  return fallback;
}

export async function getPublicPlanAction(
  token: string
): Promise<ActionResult<UltimatePlanDTO>> {
  try {
    const runtime = getRuntime();
    const backendUrl = runtime.config.api.url;
    const res = await fetch(`${backendUrl}/v1/public/plans/${token}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) {
      return { success: false, error: await apiErrorMessage(res, "Tedavi planı bulunamadı") };
    }

    const data: UltimatePlanDTO = await res.json();
    return { success: true, data };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Plan yüklenemedi";
    return { success: false, error: msg };
  }
}

export async function acceptPublicPlanAction(
  token: string,
  signature: string
): Promise<ActionResult<{ status: string; accepted_at: string }>> {
  try {
    const runtime = getRuntime();
    const backendUrl = runtime.config.api.url;
    const res = await fetch(`${backendUrl}/v1/public/plans/${token}/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signature }),
    });

    if (!res.ok) {
      // No text: the patient page shows its own message in the patient's language.
      return { success: false };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Bağlantı hatası oluştu";
    return { success: false, error: msg };
  }
}

export async function recordPublicEventAction(
  token: string,
  kind: string,
  metadata?: Record<string, unknown>
): Promise<ActionResult<{ status: string }>> {
  try {
    const runtime = getRuntime();
    const backendUrl = runtime.config.api.url;
    const res = await fetch(`${backendUrl}/v1/public/plans/${token}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, metadata }),
    });

    if (!res.ok) {
      return { success: false, error: "Event kaydedilemedi" };
    }

    return { success: true, data: { status: "ok" } };
  } catch {
    return { success: false, error: "Event error" };
  }
}
