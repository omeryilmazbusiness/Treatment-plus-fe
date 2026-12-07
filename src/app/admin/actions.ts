"use server";

import { revalidatePath } from "next/cache";

import { getRuntime } from "@/bootstrap";
import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminComplaint,
  AdminComplaintFilter,
  AdminComplaintPage,
  AdminCreateAddonInput,
  AdminCreateAdminInput,
  AdminCreatePlanInput,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminSubscriptionInfo,
  AdminSubscriptionPatch,
  AdminUpdateAddonPatch,
  AdminUpdateComplaintPatch,
  AdminUpdatePlanPatch,
  AdminUserDetail,
  AdminUserFilter,
  AdminUserSummary,
  AdminWhatsAppSettings,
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

const ADMIN_ERROR_MESSAGES: Array<[string, string]> = [
  [
    "email already registered or main admin already exists",
    "Bu e-posta adresi sistemde zaten kayıtlı. Yeni admin için farklı bir e-posta adresi girin.",
  ],
  [
    "email already registered",
    "Bu e-posta adresi sistemde zaten kayıtlı. Yeni admin için farklı bir e-posta adresi girin.",
  ],
  [
    "only the main admin can create admins",
    "Yeni admin hesabını yalnızca Ana Admin oluşturabilir.",
  ],
  ["name must be 2", "Ad soyad 2 ile 120 karakter arasında olmalıdır."],
  ["email is required", "E-posta adresi zorunludur."],
  ["email must be 3", "E-posta adresi 3 ile 254 karakter arasında olmalıdır."],
  ["email is invalid", "Geçerli bir e-posta adresi girin."],
  ["password must be 8", "Şifre 8 ile 128 karakter arasında olmalıdır."],
  [
    "you cannot modify your own account",
    "Kendi hesabınız üzerinde bu işlemi yapamazsınız.",
  ],
  [
    "only the main admin can modify admin accounts",
    "Admin hesaplarını yalnızca Ana Admin yönetebilir.",
  ],
  [
    "the main admin account cannot be modified",
    "Ana Admin hesabı değiştirilemez veya askıya alınamaz.",
  ],
  [
    "cannot edit subscription of an admin account",
    "Admin hesaplarının abonelik bilgisi düzenlenemez.",
  ],
  ["user not found", "Kullanıcı hesabı bulunamadı."],
  ["unauthenticated", "Oturumunuz sona erdi. Lütfen tekrar giriş yapın."],
  ["forbidden", "Bu işlem için yetkiniz bulunmuyor."],
];

function formatError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    const raw = err.message.trim();
    const lower = raw.toLowerCase();
    for (const [needle, localized] of ADMIN_ERROR_MESSAGES) {
      if (lower.includes(needle)) {
        return localized;
      }
    }
    if (lower === "internal error" || lower === "unavailable") {
      return fallback;
    }
    return raw;
  }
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
  salesWhatsAppNumber: string;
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
    const [overview, users, plans, addons, freeTrial, salesWhatsApp, selfDetail] = await Promise.all([
      auth.runtime.admin.overview(token),
      auth.runtime.admin.listUsers({ limit: 25, offset: 0, sort: "created_at", order: "desc" }, token),
      auth.runtime.admin.listPlans(token),
      auth.runtime.admin.listAddons(token).catch(() => []),
      auth.runtime.admin.getFreeTrial(token),
      auth.runtime.admin.getSalesWhatsApp(token).catch(() => ({ whatsappNumber: "" })),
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
        salesWhatsAppNumber: salesWhatsApp.whatsappNumber,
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

export async function updateAdminSalesWhatsAppAction(
  whatsappNumber: string
): Promise<AdminActionResult<AdminWhatsAppSettings>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.setSalesWhatsApp(
      whatsappNumber,
      auth.session.accessToken
    );
    revalidatePath("/admin");
    revalidatePath("/app/packages");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "WhatsApp numarası güncellenemedi.") };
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

export async function fetchAdminComplaintsAction(
  filter: AdminComplaintFilter
): Promise<AdminActionResult<AdminComplaintPage>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.listComplaints(filter, auth.session.accessToken);
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Destek talepleri yüklenemedi.") };
  }
}

export async function updateAdminComplaintAction(
  complaintId: string,
  patch: AdminUpdateComplaintPatch
): Promise<AdminActionResult<AdminComplaint>> {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    return { success: false, unauthenticated: auth.unauthenticated, forbidden: auth.forbidden };
  }
  try {
    const data = await auth.runtime.admin.updateComplaint(
      complaintId,
      patch,
      auth.session.accessToken
    );
    revalidatePath("/admin");
    return { success: true, data };
  } catch (err) {
    return { success: false, error: formatError(err, "Destek talebi güncellenemedi.") };
  }
}
