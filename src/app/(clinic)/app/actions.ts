"use server";

import { revalidatePath } from "next/cache";

import { getRuntime } from "@/bootstrap";
import type {
  AdminComplaint,
  AdminPage,
  CreateComplaintInput,
} from "@/modules/admin/domain/admin";
import type { PriceList, Treatment } from "@/modules/catalog/domain/catalog";
import type { ClinicSettings, WorkspaceProducts } from "@/modules/clinic/domain/clinic";
import type { Patient, Plan } from "@/modules/plan/domain/plan";
import {
  UPGRADE_DISCOUNT_PERCENT,
  discountedPrice,
  isProfessionalTier,
  pickUpgradeTarget,
  type Subscription,
  type UpgradeOffer,
} from "@/modules/subscription/domain/subscription";
import { resolveActiveSession } from "@/platform/auth/session";
import type { ID } from "@/shared/id";
import {
  formatBytes,
  isBodySizeLimitError,
  MEDIA_MAX_BYTES,
  validateImageFile,
} from "@/shared/media";
import { ensureStandard3DTreatments, seedDefaultCatalog } from "./plans/actions";

export type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  unauthenticated?: boolean;
};

export async function fetchDashboardDataAction(): Promise<
  ActionResult<{
    settings: ClinicSettings;
    plans: Plan[];
    patients: Patient[];
    userEmail: string;
    userRole: string;
    workspaceId: string;
    treatmentCount: number;
    subscription: Subscription | null;
    upgradeOffer: UpgradeOffer | null;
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

    const [settings, plans, patients, treatments, subscription] = await Promise.all([
      runtime.clinic.getSettings(session.accessToken),
      runtime.plan.listPlans(session.accessToken),
      runtime.plan.list(session.accessToken),
      runtime.catalog.listTreatments(session.accessToken, { includeInactive: true }),
      // Paket bilgisi paneli kırmamalı: hata olursa kart "alınamadı" gösterir.
      runtime.subscription.getCurrent(session.accessToken).catch((err: unknown) => {
        runtime.log.error("subscription_fetch_failed", {
          error: err instanceof Error ? err.message : String(err),
        });
        return null;
      }),
    ]);

    let upgradeOffer: UpgradeOffer | null = null;
    if (subscription && !isProfessionalTier(subscription.tier)) {
      try {
        const target = pickUpgradeTarget(
          await runtime.subscription.listPlans(session.accessToken)
        );
        if (target) {
          upgradeOffer = {
            target,
            discountPercent: UPGRADE_DISCOUNT_PERCENT,
            discountedMinor: discountedPrice(target.priceMinor, UPGRADE_DISCOUNT_PERCENT),
          };
        }
      } catch {
        upgradeOffer = null;
      }
    }

    let userEmail = session.userEmail || settings.name || "klinik@treatment.health";
    try {
      const me = await runtime.backend.request<{
        user: { email: string };
      }>({
        path: "/v1/auth/me",
        method: "GET",
        accessToken: session.accessToken,
      });
      if (me?.user?.email) {
        userEmail = me.user.email;
      }
    } catch {
      // Fallback to session email
    }

    return {
      success: true,
      data: {
        settings,
        plans,
        patients,
        userEmail,
        userRole: session.role,
        workspaceId: session.clinicId,
        treatmentCount: treatments.length,
        subscription,
        upgradeOffer,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Veriler yüklenemedi";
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

export async function fetchClinicSettingsDataAction(): Promise<
  ActionResult<{
    products: WorkspaceProducts;
    settings: ClinicSettings;
    userEmail: string;
    userRole: string;
    workspaceId: string;
    treatments: Treatment[];
    priceList: PriceList | null;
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

    const [products, settings] = await Promise.all([
      runtime.clinic.getWorkspaceProducts(session.accessToken),
      runtime.clinic.getSettings(session.accessToken),
    ]);
    let [treatments, priceLists] = await Promise.all([
      runtime.catalog.listTreatments(session.accessToken, { includeInactive: true }),
      runtime.catalog.listPriceLists(session.accessToken),
    ]);

    if (treatments.length === 0) {
      await seedDefaultCatalog(session.accessToken);
      [treatments, priceLists] = await Promise.all([
        runtime.catalog.listTreatments(session.accessToken, { includeInactive: true }),
        runtime.catalog.listPriceLists(session.accessToken),
      ]);
    } else if (treatments.length <= 5 && !treatments.some((t) => t.code === "TR06")) {
      await ensureStandard3DTreatments(session.accessToken, treatments, priceLists);
      [treatments, priceLists] = await Promise.all([
        runtime.catalog.listTreatments(session.accessToken, { includeInactive: true }),
        runtime.catalog.listPriceLists(session.accessToken),
      ]);
    }

    const defaultPl = priceLists.find((pl) => pl.isDefault) || priceLists[0];
    let priceListWithItems: PriceList | null = defaultPl || null;
    if (defaultPl) {
      try {
        const detail = await runtime.catalog.getPriceList(defaultPl.id, session.accessToken);
        priceListWithItems = { ...defaultPl, items: detail.items };
      } catch {
        priceListWithItems = defaultPl;
      }
    }

    let userEmail = session.userEmail || settings.name || "klinik@treatment.health";
    try {
      const me = await runtime.backend.request<{
        user: { email: string };
      }>({
        path: "/v1/auth/me",
        method: "GET",
        accessToken: session.accessToken,
      });
      if (me?.user?.email) {
        userEmail = me.user.email;
      }
    } catch {
      // Fallback
    }

    return {
      success: true,
      data: {
        products,
        settings,
        userEmail,
        userRole: session.role,
        workspaceId: session.clinicId,
        treatments,
        priceList: priceListWithItems,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Klinik bilgileri yüklenemedi";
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

export async function updateClinicSettingsAction(
  patch: Partial<ClinicSettings>
): Promise<ActionResult<ClinicSettings>> {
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

    if (patch.workspaceId && patch.workspaceId !== session.clinicId) {
      return {
        success: false,
        error:
          "Aktif oturum başka bir hesaba ait. Diğer hesabı etkilememek için değişiklik kaydedilmedi. Lütfen sayfayı yenileyin.",
      };
    }

    const updated = await runtime.clinic.updateSettings(
      patch,
      session.accessToken
    );
    revalidatePath("/app");
    revalidatePath("/app/clinic");
    revalidatePath("/app/doctors");
    revalidatePath("/app/template");
    revalidatePath("/app/pricing");
    revalidatePath("/app/plans");
    revalidatePath("/app/plans/[id]", "page");
    return { success: true, data: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Ayarlar kaydedilemedi";
    if (
      msg.includes("clinic_name_taken") ||
      msg.toLowerCase().includes("clinic name is already registered")
    ) {
      return {
        success: false,
        error:
          "Bu klinik adı başka bir hesap tarafından kullanılıyor. Lütfen farklı bir klinik adı giriniz.",
      };
    }
    return { success: false, error: msg };
  }
}

export async function uploadMediaAction(
  formData: FormData
): Promise<ActionResult<{ key: string; kind: string }>> {
  try {
    const file = formData.get("file");
    if (file instanceof File) {
      const sizeError = validateImageFile(file);
      if (sizeError) return { success: false, error: sizeError };
    }

    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    const res = await fetch(`${runtime.config.api.url}/v1/media`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: formData,
    });

    if (!res.ok) {
      const errText = await res.text();
      return { success: false, error: errText || "Görsel yüklenemedi." };
    }

    const data = (await res.json()) as { key: string; kind: string };
    return { success: true, data };
  } catch (err: unknown) {
    if (isBodySizeLimitError(err)) {
      return {
        success: false,
        error: `Dosya çok büyük. En fazla ${formatBytes(MEDIA_MAX_BYTES)} yükleyebilirsiniz.`,
      };
    }
    const msg = err instanceof Error ? err.message : "Görsel yüklenemedi.";
    return { success: false, error: msg };
  }
}

export async function deleteMediaAction(
  key: string
): Promise<ActionResult<null>> {
  try {
    const cleanKey = key.trim().replace(/^\/+/, "");
    if (!cleanKey) {
      return { success: true, data: null };
    }

    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return {
        success: false,
        unauthenticated: true,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }

    const res = await fetch(`${runtime.config.api.url}/v1/media/${cleanKey}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (!res.ok && res.status !== 404) {
      const errText = await res.text();
      return { success: false, error: errText || "Görsel silinemedi." };
    }

    return { success: true, data: null };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Görsel silinemedi.";
    return { success: false, error: msg };
  }
}

export async function createTreatmentWithPriceAction(data: {
  name: string;
  code?: string;
  priceMinor: number;
}): Promise<ActionResult<{ treatment: Treatment; amount: number }>> {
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

    const name = data.name.trim();
    if (!name) {
      return { success: false, error: "Tedavi işlemi adı boş bırakılamaz." };
    }

    // List existing treatments to auto-generate code if needed
    const existingTreatments = await runtime.catalog.listTreatments(session.accessToken, {
      includeInactive: true,
    });
    const existingCodes = new Set(existingTreatments.map((t) => (t.code || "").trim().toUpperCase()));
    let finalCode = (data.code || "").trim().toUpperCase();
    if (!finalCode || existingCodes.has(finalCode)) {
      let nextNum = Math.max(1, existingTreatments.length + 1);
      for (const t of existingTreatments) {
        const match = (t.code || "").match(/^TR(\d+)$/i);
        if (match && match[1]) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num >= nextNum) {
            nextNum = num + 1;
          }
        }
      }
      finalCode = `TR${String(nextNum).padStart(2, "0")}`;
      while (existingCodes.has(finalCode)) {
        nextNum += 1;
        finalCode = `TR${String(nextNum).padStart(2, "0")}`;
      }
    }

    const newTreatment = await runtime.catalog.createTreatment(
      { code: finalCode, name },
      session.accessToken
    );

    // Ensure price list exists and update price item
    const priceLists = await runtime.catalog.listPriceLists(session.accessToken);
    let defaultPl = priceLists.find((pl) => pl.isDefault) || priceLists[0];
    if (!defaultPl) {
      defaultPl = await runtime.catalog.createPriceList(
        { name: "Standart Tarife", currency: "TRY", isDefault: true },
        session.accessToken
      );
    }

    let existingItems: { treatmentId: string; amount: number }[] = [];
    try {
      const plDetail = await runtime.catalog.getPriceList(defaultPl.id, session.accessToken);
      existingItems = (plDetail.items || []).map((i) => ({
        treatmentId: String(i.treatmentId),
        amount: i.amount,
      }));
    } catch {
      // Ignore
    }

    const updatedItems = [
      ...existingItems.filter((i) => i.treatmentId !== String(newTreatment.id)),
      { treatmentId: String(newTreatment.id), amount: Math.max(0, data.priceMinor || 0) },
    ];

    await runtime.catalog.setPriceItems(defaultPl.id, updatedItems, session.accessToken);

    revalidatePath("/app/clinic");
    revalidatePath("/app/doctors");
    revalidatePath("/app/template");
    revalidatePath("/app/pricing");
    revalidatePath("/app/plans");

    return {
      success: true,
      data: {
        treatment: newTreatment,
        amount: Math.max(0, data.priceMinor || 0),
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Tedavi işlemi kaydedilemedi.";
    return { success: false, error: msg };
  }
}

export async function updateTreatmentItemAction(data: {
  id: string;
  name?: string;
  isActive?: boolean;
  priceMinor?: number;
}): Promise<ActionResult<Treatment>> {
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

    let tr: Treatment | undefined;
    if (data.name !== undefined || data.isActive !== undefined) {
      tr = await runtime.catalog.updateTreatment(
        data.id as ID,
        { name: data.name, isActive: data.isActive },
        session.accessToken
      );
    }

    if (data.priceMinor !== undefined) {
      const priceLists = await runtime.catalog.listPriceLists(session.accessToken);
      let defaultPl = priceLists.find((pl) => pl.isDefault) || priceLists[0];
      if (!defaultPl) {
        defaultPl = await runtime.catalog.createPriceList(
          { name: "Standart Tarife", currency: "TRY", isDefault: true },
          session.accessToken
        );
      }

      let existingItems: { treatmentId: string; amount: number }[] = [];
      try {
        const plDetail = await runtime.catalog.getPriceList(defaultPl.id, session.accessToken);
        existingItems = (plDetail.items || []).map((i) => ({
          treatmentId: String(i.treatmentId),
          amount: i.amount,
        }));
      } catch {
        // Ignore
      }

      const updatedItems = [
        ...existingItems.filter((i) => i.treatmentId !== data.id),
        { treatmentId: data.id, amount: Math.max(0, data.priceMinor) },
      ];

      await runtime.catalog.setPriceItems(defaultPl.id, updatedItems, session.accessToken);
    }

    revalidatePath("/app/clinic");
    revalidatePath("/app/doctors");
    revalidatePath("/app/template");
    revalidatePath("/app/pricing");
    revalidatePath("/app/plans");

    if (!tr) {
      const allTreatments = await runtime.catalog.listTreatments(session.accessToken, {
        includeInactive: true,
      });
      tr = allTreatments.find((t) => t.id === data.id);
    }

    return { success: true, data: tr };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "İşlem güncellenemedi.";
    return { success: false, error: msg };
  }
}

export async function batchSaveTreatmentPricesAction(
  updates: { treatmentId: string; amount: number }[]
): Promise<ActionResult<{ updatedCount: number }>> {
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

    const priceLists = await runtime.catalog.listPriceLists(session.accessToken);
    let defaultPl = priceLists.find((pl) => pl.isDefault) || priceLists[0];
    if (!defaultPl) {
      defaultPl = await runtime.catalog.createPriceList(
        { name: "Standart Tarife", currency: "TRY", isDefault: true },
        session.accessToken
      );
    }

    let existingItems: { treatmentId: string; amount: number }[] = [];
    try {
      const plDetail = await runtime.catalog.getPriceList(defaultPl.id, session.accessToken);
      existingItems = (plDetail.items || []).map((i) => ({
        treatmentId: String(i.treatmentId),
        amount: i.amount,
      }));
    } catch {
      // Ignore
    }

    const updateMap = new Map<string, number>();
    for (const u of updates) {
      updateMap.set(u.treatmentId, Math.max(0, u.amount));
    }

    const merged: { treatmentId: string; amount: number }[] = [];
    for (const it of existingItems) {
      if (updateMap.has(it.treatmentId)) {
        merged.push({ treatmentId: it.treatmentId, amount: updateMap.get(it.treatmentId)! });
        updateMap.delete(it.treatmentId);
      } else {
        merged.push(it);
      }
    }
    for (const [tId, amount] of updateMap.entries()) {
      merged.push({ treatmentId: tId, amount });
    }

    await runtime.catalog.setPriceItems(defaultPl.id, merged, session.accessToken);
    revalidatePath("/app/clinic");
    revalidatePath("/app/doctors");
    revalidatePath("/app/template");
    revalidatePath("/app/pricing");
    revalidatePath("/app/plans");

    return { success: true, data: { updatedCount: updates.length } };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Fiyatlar toplu kaydedilemedi.";
    return { success: false, error: msg };
  }
}

export async function deleteTreatmentAction(
  treatmentId: string
): Promise<ActionResult<{ deleted: boolean }>> {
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

    await runtime.catalog.deleteTreatment(treatmentId as ID, session.accessToken);
    revalidatePath("/app/clinic");
    revalidatePath("/app/doctors");
    revalidatePath("/app/template");
    revalidatePath("/app/pricing");
    revalidatePath("/app/plans");

    return { success: true, data: { deleted: true } };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "İşlem silinemedi.";
    return { success: false, error: msg };
  }
}

export async function fetchCurrentRoleAction(): Promise<string> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    return session?.role ?? "owner";
  } catch {
    return "owner";
  }
}

export async function fetchPackagesDataAction(): Promise<
  ActionResult<{
    workspaceId: string;
    clinicName: string;
    userEmail: string;
    userRole: string;
    subscription: Subscription | null;
    plans: import("@/modules/subscription/domain/subscription").PlanCatalogItem[];
    addons: import("@/modules/subscription/domain/subscription").CreditAddonPack[];
    salesWhatsAppNumber: string;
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

    const settings = await runtime.clinic.getSettings(session.accessToken);
    const [subscription, plans, addons, salesWhatsAppNumber] = await Promise.all([
      runtime.subscription.getCurrent(session.accessToken).catch(() => null),
      runtime.subscription.listPlans(session.accessToken).catch(() => []),
      runtime.subscription.listAddons(session.accessToken).catch(() => null),
      runtime.subscription.getSalesWhatsApp(session.accessToken).catch(() => ""),
    ]);

    return {
      success: true,
      data: {
        workspaceId: session.clinicId,
        clinicName: settings?.name?.trim() || "Klinik",
        userEmail: session.userEmail || "",
        userRole: session.role,
        subscription,
        plans,
        addons: addons ?? [],
        salesWhatsAppNumber,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Paket bilgileri yüklenemedi.";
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

export async function changeSubscriptionPlanAction(
  planId: string
): Promise<ActionResult<Subscription>> {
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

    const updated = await runtime.subscription.changeTier(planId, session.accessToken);
    revalidatePath("/app");
    revalidatePath("/app/packages");
    revalidatePath("/app/plans");
    revalidatePath("/app/plans/[id]", "page");
    return { success: true, data: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Paket güncellenemedi.";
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

export async function purchaseCreditAddonAction(
  packId: string
): Promise<ActionResult<Subscription>> {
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

    const updated = await runtime.subscription.purchaseAddon(packId, session.accessToken);
    revalidatePath("/app");
    revalidatePath("/app/packages");
    revalidatePath("/app/plans");
    revalidatePath("/app/plans/[id]", "page");
    return { success: true, data: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Ek paket yüklenemedi.";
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

export async function fetchMyComplaintsAction(): Promise<
  ActionResult<{ clinicName: string; page: AdminPage<AdminComplaint> }>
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

    const [settings, page] = await Promise.all([
      runtime.clinic.getSettings(session.accessToken).catch(() => null),
      runtime.admin.listMyComplaints(50, 0, session.accessToken),
    ]);

    return {
      success: true,
      data: {
        clinicName: settings?.name || "",
        page,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Bildiriler yüklenemedi.";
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

export async function submitComplaintAction(
  input: CreateComplaintInput
): Promise<ActionResult<AdminComplaint>> {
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

    const created = await runtime.admin.createComplaint(input, session.accessToken);
    revalidatePath("/app/complaints");
    revalidatePath("/admin");
    return { success: true, data: created };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Bildiri gönderilemedi.";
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
