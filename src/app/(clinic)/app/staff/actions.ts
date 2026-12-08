"use server";

import { revalidatePath } from "next/cache";

import { getRuntime } from "@/bootstrap";
import { resolveActiveSession } from "@/platform/auth/session";

export interface StaffMember {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly title: string;
  readonly role: string;
  readonly disabled: boolean;
  readonly disabled_at?: string | null;
  readonly created_at: string;
}

export interface StaffListData {
  readonly members: StaffMember[];
  readonly count: number;
  readonly max: number;
  readonly workspaceId: string;
  readonly userRole: string;
}

export interface StaffActionResult<T = unknown> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
  readonly unauthenticated?: boolean;
  readonly forbidden?: boolean;
}

function mapStaffError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : fallback;
  if (msg.includes("staff_limit_reached") || msg.includes("at most 2")) {
    return "En fazla 2 çalışan hesabı oluşturabilirsiniz. Yeni çalışan eklemek için mevcut bir çalışanı silmeniz gerekir.";
  }
  if (msg.includes("email_taken") || msg.includes("already registered")) {
    return "Bu e-posta adresi sistemde zaten kayıtlı.";
  }
  if (msg.includes("invalid_password")) {
    return "Şifre en az 8 karakter olmalıdır.";
  }
  if (msg.includes("invalid_email")) {
    return "Geçerli bir e-posta adresi girin.";
  }
  if (msg.includes("invalid_name")) {
    return "Ad soyad en az 2 karakter olmalıdır.";
  }
  if (msg.includes("owner_required") || msg.includes("forbidden")) {
    return "Bu işlem yalnızca klinik sahibi tarafından yapılabilir.";
  }
  return msg || fallback;
}

export async function fetchStaffListAction(): Promise<StaffActionResult<StaffListData>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { success: false, unauthenticated: true, error: "Oturum bulunamadı." };
    }
    if (session.role === "staff") {
      return { success: false, forbidden: true, error: "Bu sayfaya yalnızca klinik sahibi erişebilir." };
    }

    const res = await runtime.backend.request<{
      members: StaffMember[];
      count: number;
      max: number;
    }>({
      path: "/v1/clinic/staff",
      method: "GET",
      accessToken: session.accessToken,
    });

    return {
      success: true,
      data: {
        members: res.members ?? [],
        count: res.count ?? 0,
        max: res.max ?? 2,
        workspaceId: session.clinicId,
        userRole: session.role,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Çalışanlar yüklenemedi.";
    if (msg.includes("unauthenticated")) {
      return { success: false, unauthenticated: true, error: "Oturum süreniz doldu." };
    }
    if (msg.includes("forbidden") || msg.includes("owner_required")) {
      return { success: false, forbidden: true, error: "Yetkisiz erişim." };
    }
    return { success: false, error: mapStaffError(err, "Çalışanlar yüklenemedi.") };
  }
}

export async function createStaffAction(input: {
  name: string;
  email: string;
  password: string;
  title?: string;
}): Promise<StaffActionResult<StaffMember>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { success: false, unauthenticated: true, error: "Oturum bulunamadı." };
    }
    if (session.role === "staff") {
      return { success: false, forbidden: true, error: "Bu işlem yalnızca klinik sahibi tarafından yapılabilir." };
    }

    const created = await runtime.backend.request<StaffMember>({
      path: "/v1/clinic/staff",
      method: "POST",
      accessToken: session.accessToken,
      body: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        title: (input.title ?? "").trim(),
      },
    });

    revalidatePath("/app/staff");
    return { success: true, data: created };
  } catch (err: unknown) {
    return { success: false, error: mapStaffError(err, "Çalışan oluşturulamadı.") };
  }
}

export async function updateStaffAction(
  userId: string,
  input: {
    name?: string;
    title?: string;
    password?: string;
    disabled?: boolean;
  }
): Promise<StaffActionResult<StaffMember>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { success: false, unauthenticated: true, error: "Oturum bulunamadı." };
    }
    if (session.role === "staff") {
      return { success: false, forbidden: true, error: "Bu işlem yalnızca klinik sahibi tarafından yapılabilir." };
    }

    const body: Record<string, unknown> = {};
    if (input.name !== undefined) body.name = input.name.trim();
    if (input.title !== undefined) body.title = input.title.trim();
    if (input.password !== undefined && input.password !== "") body.password = input.password;
    if (input.disabled !== undefined) body.disabled = input.disabled;

    const updated = await runtime.backend.request<StaffMember>({
      path: `/v1/clinic/staff/${encodeURIComponent(userId)}`,
      method: "PATCH",
      accessToken: session.accessToken,
      body,
    });

    revalidatePath("/app/staff");
    return { success: true, data: updated };
  } catch (err: unknown) {
    return { success: false, error: mapStaffError(err, "Çalışan güncellenemedi.") };
  }
}

export async function deleteStaffAction(userId: string): Promise<StaffActionResult<void>> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { success: false, unauthenticated: true, error: "Oturum bulunamadı." };
    }
    if (session.role === "staff") {
      return { success: false, forbidden: true, error: "Bu işlem yalnızca klinik sahibi tarafından yapılabilir." };
    }

    await runtime.backend.request<void>({
      path: `/v1/clinic/staff/${encodeURIComponent(userId)}`,
      method: "DELETE",
      accessToken: session.accessToken,
    });

    revalidatePath("/app/staff");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: mapStaffError(err, "Çalışan silinemedi.") };
  }
}
