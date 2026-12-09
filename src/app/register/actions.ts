"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { clearSetupDeferral } from "@/app/setup/guard";
import { getRuntime } from "@/bootstrap";
import {
  clearSession,
  readRawSession,
  writeSession,
  type Session,
} from "@/platform/auth/session";
import { readUiLocale } from "@/platform/i18n/server";
import { isLocale, type Locale } from "@/shared/locale";

export interface RegisterActionFields {
  readonly name?: string;
  readonly signerName?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly address?: string;
  readonly password?: string;
}

export interface RegisterActionState {
  readonly error?: string;
  readonly fields?: RegisterActionFields;
}

export async function registerClinicAction(
  _prevState: RegisterActionState,
  formData: FormData
): Promise<RegisterActionState> {
  const name = ((formData.get("name") as string) || "").trim();
  const signerName = ((formData.get("signerName") as string) || "").trim();
  const rawEmail = ((formData.get("email") as string) || "").trim();
  const email = rawEmail.toLowerCase();
  const password = (formData.get("password") as string) || "";
  const phone = ((formData.get("phone") as string) || "").trim();
  const address = ((formData.get("address") as string) || "").trim();
  const termsAccepted = formData.get("termsAccepted") === "true";
  const termsVersion = ((formData.get("termsVersion") as string) || "").trim();
  const rawLocale = ((formData.get("termsLocale") as string) || "").trim();

  const fields: RegisterActionFields = {
    name,
    signerName,
    email: rawEmail,
    phone,
    address,
    password,
  };

  if (!email || !email.includes("@")) {
    return { error: "Geçerli bir e-posta adresi giriniz.", fields };
  }
  if (password.length < 8) {
    return { error: "Şifreniz en az 8 karakter olmalıdır.", fields };
  }
  if (!termsAccepted || !termsVersion) {
    return {
      error: "Devam etmek için Üyelik ve Kullanım Sözleşmesi'ni okuyup onaylamanız gerekir.",
      fields,
    };
  }

  const resolvedName = name.length >= 2 ? name : "Yeni Klinik";
  const resolvedSignerName = signerName || "Yetkili Hekim";

  try {
    const uiLocale: Locale = isLocale(rawLocale) ? rawLocale : await readUiLocale();
    const runtime = getRuntime();
    const prevSession = await readRawSession(runtime.config);
    if (prevSession?.refreshToken) {
      try {
        await runtime.backend.request({
          path: "/v1/auth/logout",
          method: "POST",
          body: { refresh_token: prevSession.refreshToken },
        });
      } catch {
        // Best-effort revoke previous session
      }
    }
    await clearSession(runtime.config);

    const incomingHeaders = await headers();
    const auditHeaders: Record<string, string> = {};
    const xff = incomingHeaders.get("x-forwarded-for");
    if (xff) auditHeaders["X-Forwarded-For"] = xff;
    const xri = incomingHeaders.get("x-real-ip");
    if (xri) auditHeaders["X-Real-IP"] = xri;
    const ua = incomingHeaders.get("user-agent");
    if (ua) auditHeaders["User-Agent"] = ua;

    const regRes = await runtime.backend.request<{
      user: { id: string; email: string; role: string };
      workspace: { id: string; name: string };
      tokens: { access_token: string; refresh_token?: string };
    }>({
      path: "/v1/auth/register",
      method: "POST",
      headers: auditHeaders,
      body: {
        name: resolvedName,
        email,
        password,
        role: "clinic",
        terms_accepted: termsAccepted,
        terms_version: termsVersion,
        terms_locale: uiLocale,
        clinic: {
          slogan: `${resolvedName} · Digital Treatment Planning`,
          phone: phone || "+90 (212) 000 00 00",
          email,
          address: address || "Istanbul, Turkey",
          hours: "09:00–19:00",
          signer_name: resolvedSignerName,
          signer_title: uiLocale === "tr" ? "Başhekim" : uiLocale === "ru" ? "Главный врач" : uiLocale === "ar" ? "المدير الطبي" : "Chief Dentist",
          locale: uiLocale,
          currency: uiLocale === "tr" ? "TRY" : "USD",
        },
      },
    });

    const session: Session = {
      accessToken: regRes.tokens.access_token,
      refreshToken: regRes.tokens.refresh_token,
      userId: regRes.user.id,
      clinicId: regRes.workspace.id,
      userEmail: regRes.user.email,
      role: "owner",
    };

    await writeSession(runtime.config, session);
    await clearSetupDeferral();
    revalidatePath("/", "layout");
    revalidatePath("/app", "layout");
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "";
    if (
      rawMsg.includes("clinic_name_taken") ||
      rawMsg.toLowerCase().includes("clinic name is already registered")
    ) {
      return {
        error:
          "Bu klinik adı başka bir hesap tarafından kullanılıyor. Lütfen farklı bir klinik adı giriniz.",
        fields,
      };
    }
    if (rawMsg.includes("email_taken") || rawMsg.includes("already")) {
      return {
        error: "Bu e-posta adresi ile kayıtlı bir klinik zaten mevcut.",
        fields,
      };
    }
    if (rawMsg.includes("invalid_email") || rawMsg.includes("email is invalid")) {
      return {
        error: "Geçerli bir e-posta adresi giriniz.",
        fields,
      };
    }
    if (rawMsg.includes("invalid_password") || rawMsg.includes("password must be")) {
      return {
        error: "Şifreniz en az 8 karakter olmalıdır.",
        fields,
      };
    }
    if (rawMsg.includes("invalid_name") || rawMsg.includes("name must be")) {
      return {
        error: "Klinik adı en az 2 karakter olmalıdır.",
        fields,
      };
    }
    if (rawMsg.includes("terms_not_accepted")) {
      return {
        error: "Üyelik ve Kullanım Sözleşmesi'ni onaylamadan kayıt olamazsınız.",
        fields,
      };
    }
    if (rawMsg.includes("terms_version_mismatch")) {
      return {
        error: "Sözleşme sürümü güncellenmiş. Lütfen sayfayı yenileyip güncel sözleşmeyi onaylayın.",
        fields,
      };
    }
    return {
      error:
        rawMsg || "Kayıt işlemi sırasında bir hata oluştu. Lütfen kontrol edin.",
      fields,
    };
  }

  return { error: undefined };
}
