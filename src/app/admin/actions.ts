"use server";

import { revalidatePath } from "next/cache";

import { getRuntime } from "@/bootstrap";
import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminCreateAddonInput,
  AdminCreateAdminInput,
  AdminCreatePlanInput,
  AdminDocument,
  AdminDocumentFilter,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminSubscriptionInfo,
  AdminSubscriptionPatch,
  AdminUpdateAddonPatch,
  AdminUpdatePlanPatch,
  AdminUserDetail,
  AdminUserFilter,
  AdminUserSummary,
} from "@/modules/admin/domain/admin";
import { resolveActiveSession } from "@/platform/auth/session";

export type AdminActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  unauthenticated?: boolean;
  forbidden?: boolean;
};

async function requireAdminSession() {
  const runtime = getRuntime();
  const session = await resolveActiveSession(runtime.config, runtime.backend);
  if (!session) {
    return { ok: false as const, unauthenticated: true, forbidden: false };
  }
  if (session.role !== "admin") {
    return { ok: false as const, unauthenticated: false, forbidden: true };
  }
  return { ok: true as const, runtime, session };
}

function formatError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export type AdminBootstrapData = {
  adminUserId: string;
  adminEmail: string;
  isRootAdmin: boolean;
  overview: AdminOverview;
  users: AdminPage<AdminUserSummary>;
  plans: AdminPlan[];
  addons: AdminAddonPack[];
  freeTrial: AdminFreeTrial;
};

export async function fetchAdminBootstrapAction(): Promise<
  AdminActionResult<AdminBootstrapData>
> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return {
      success: false,
      unauthenticated: auth.unauthenticated,
      forbidden: auth.forbidden,
    };
  }
  try {
    const token = auth.session.accessToken;
    const [overview, users, plans, addons, freeTrial, selfDetail] = await Promise.all([
      auth.runtime.admin.overview(token),
      auth.runtime.admin.listUsers({ limit: 25, offset: 0, sort: "created_at", order: "desc" }, token),
      auth.runtime.admin.listPlans(token),
      auth.runtime.admin.listAddons(token).catch(() => []),
      auth.runtime.admin.getFreeTrial(token),
      auth.runtime.admin.getUser(auth.session.userId, token).catch(() => null),
    ]);
    return {
      success: true,
      data: {
        adminUserId: auth.session.userId,
        adminEmail: auth.session.userEmail || selfDetail?.email || "",
        isRootAdmin: Boolean(selfDetail?.isRootAdmin),
        overview,
        users,
        plans,
        addons,
        freeTrial,
      },
    };
  } catch (err) {
    return { success: false, error: formatError(err, "Admin verileri yüklenemedi.") };
  }
}

export async function fetchAdminOverviewAction(): Promise<
  AdminActionResult<AdminOverview>
> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.overview(auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Genel bakış yüklenemedi.") };
  }
}

export async function fetchAdminUsersAction(
  filter: AdminUserFilter
): Promise<AdminActionResult<AdminPage<AdminUserSummary>>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listUsers(filter, auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Kullanıcılar yüklenemedi.") };
  }
}

export async function fetchAdminUserDetailAction(
  userId: string
): Promise<AdminActionResult<AdminUserDetail>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.getUser(userId, auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Kullanıcı detayı yüklenemedi.") };
  }
}

export async function updateAdminUserSubscriptionAction(
  userId: string,
  patch: AdminSubscriptionPatch
): Promise<AdminActionResult<AdminSubscriptionInfo>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.updateUserSubscription(
      userId,
      patch,
      auth.session.accessToken
    );
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Abonelik güncellenemedi.") };
  }
}

export async function setAdminUserStatusAction(
  userId: string,
  disabled: boolean
): Promise<AdminActionResult<{ userId: string; disabled: boolean }>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    await auth.runtime.admin.setUserStatus(userId, disabled, auth.session.accessToken);
    revalidatePath("/admin");
    return { success: true, data: { userId, disabled } };
  } catch (err) {
    return { success: false, error: formatError(err, "Hesap durumu güncellenemedi.") };
  }
}

export async function resetAdminUserPasswordAction(
  userId: string,
  newPassword: string
): Promise<AdminActionResult<{ userId: string }>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    await auth.runtime.admin.resetUserPassword(userId, newPassword, auth.session.accessToken);
    return { success: true, data: { userId } };
  } catch (err) {
    return { success: false, error: formatError(err, "Şifre sıfırlanamadı.") };
  }
}

export async function fetchAdminPlansAction(): Promise<AdminActionResult<AdminPlan[]>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listPlans(auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Paketler yüklenemedi.") };
  }
}

export async function createAdminPlanAction(
  input: AdminCreatePlanInput
): Promise<AdminActionResult<AdminPlan>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.createPlan(input, auth.session.accessToken);
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Paket oluşturulamadı.") };
  }
}

export async function updateAdminPlanAction(
  planId: string,
  patch: AdminUpdatePlanPatch
): Promise<AdminActionResult<AdminPlan>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.updatePlan(planId, patch, auth.session.accessToken);
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Paket güncellenemedi.") };
  }
}

export async function fetchAdminAddonsAction(): Promise<AdminActionResult<AdminAddonPack[]>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listAddons(auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Ek paketler yüklenemedi.") };
  }
}

export async function createAdminAddonAction(
  input: AdminCreateAddonInput
): Promise<AdminActionResult<AdminAddonPack>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.createAddon(input, auth.session.accessToken);
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Ek paket oluşturulamadı.") };
  }
}

export async function updateAdminAddonAction(
  packId: string,
  patch: AdminUpdateAddonPatch
): Promise<AdminActionResult<AdminAddonPack>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.updateAddon(packId, patch, auth.session.accessToken);
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Ek paket güncellenemedi.") };
  }
}

export async function updateAdminFreeTrialAction(
  credits: number
): Promise<AdminActionResult<AdminFreeTrial>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.setFreeTrial(credits, auth.session.accessToken);
    revalidatePath("/admin");
    revalidatePath("/app");
    revalidatePath("/app/packages");
    revalidatePath("/");
    revalidatePath("/en");
    revalidatePath("/ar");
    revalidatePath("/ru");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Ücretsiz deneme hakkı güncellenemedi.") };
  }
}

export async function fetchAdminDocumentsAction(
  filter: AdminDocumentFilter
): Promise<AdminActionResult<AdminPage<AdminDocument>>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listDocuments(filter, auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Belgeler yüklenemedi.") };
  }
}

export async function createAdminAccountAction(
  input: AdminCreateAdminInput
): Promise<
  AdminActionResult<{ userId: string; workspaceId: string; email: string; role: string }>
> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.createAdmin(input, auth.session.accessToken);
    revalidatePath("/admin");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Yeni admin oluşturulamadı.") };
  }
}

export async function fetchAdminAuditLogAction(
  limit = 50,
  offset = 0
): Promise<AdminActionResult<AdminPage<AdminAuditEntry>>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listAudit(limit, offset, auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "İşlem kayıtları yüklenemedi.") };
  }
}
