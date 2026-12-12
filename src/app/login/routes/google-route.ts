import { revalidatePath } from "@/platform/nav";
import { NextResponse, type NextRequest } from "@/platform/next-compat";

import { clearSetupDeferral } from "@/app/setup/guard";
import { getRuntime } from "@/bootstrap";
import {
  clearSession,
  mapBackendRole,
  readRawSession,
  writeSession,
  type Session,
} from "@/platform/auth/session";
import { readUiLocale } from "@/platform/i18n/server";
import { isLocale, type Locale } from "@/shared/locale";

interface GoogleAuthRequestBody {
  credential?: string;
  id_token?: string;
  token?: string;
  clinic_name?: string;
  locale?: string;
  terms_accepted?: boolean;
  terms_version?: string;
}

interface BackendGoogleAuthResponse {
  user: {
    id: string;
    email: string;
    name?: string;
    avatar_url?: string;
    role: string;
  };
  workspace: {
    id: string;
    name: string;
    kind?: string;
  };
  tokens: {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
    expires_in?: number;
  };
}

export async function POST(request: NextRequest) {
  let body: GoogleAuthRequestBody;
  try {
    body = (await request.json()) as GoogleAuthRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Geçersiz istek gövdesi." },
      { status: 400 }
    );
  }

  const credential = (
    body.credential ||
    body.id_token ||
    body.token ||
    ""
  ).trim();
  if (!credential) {
    return NextResponse.json(
      { error: "Google kimlik doğrulama jetonu eksik." },
      { status: 400 }
    );
  }

  const uiLocale: Locale =
    body.locale && isLocale(body.locale) ? body.locale : await readUiLocale();

  const runtime = getRuntime();

  try {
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

    const auditHeaders: Record<string, string> = {};
    const xff = request.headers.get("x-forwarded-for");
    if (xff) auditHeaders["X-Forwarded-For"] = xff;
    const xri = request.headers.get("x-real-ip");
    if (xri) auditHeaders["X-Real-IP"] = xri;
    const ua = request.headers.get("user-agent");
    if (ua) auditHeaders["User-Agent"] = ua;

    const authRes = await runtime.backend.request<BackendGoogleAuthResponse>({
      path: "/v1/auth/google",
      method: "POST",
      headers: auditHeaders,
      body: {
        credential,
        clinic_name: body.clinic_name ?? "",
        locale: uiLocale,
        terms_accepted: Boolean(body.terms_accepted),
        terms_version: body.terms_version ?? "",
      },
    });

    const role = mapBackendRole(authRes.user.role);
    const isAdmin = role === "admin";
    const session: Session = {
      accessToken: authRes.tokens.access_token,
      refreshToken: authRes.tokens.refresh_token,
      userId: authRes.user.id,
      clinicId: authRes.workspace.id,
      userEmail: authRes.user.email,
      userName: authRes.user.name,
      avatarUrl: authRes.user.avatar_url,
      role,
    };

    await writeSession(runtime.config, session);
    await clearSetupDeferral();
    revalidatePath("/", "layout");
    revalidatePath("/app", "layout");
    revalidatePath("/admin", "layout");

    return NextResponse.json({
      ok: true,
      user: authRes.user,
      workspace: authRes.workspace,
      redirectTo: isAdmin ? "/admin" : "/app",
    });
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "";
    if (rawMsg.includes("account_disabled") || rawMsg.includes("suspended")) {
      return NextResponse.json(
        {
          error:
            "Bu hesap askıya alınmıştır. Lütfen yönetici veya destek ile iletişime geçin.",
        },
        { status: 403 }
      );
    }
    if (rawMsg.includes("google_email_unverified")) {
      return NextResponse.json(
        {
          error:
            "Google hesabınızın e-posta adresi doğrulanmamış. Lütfen doğrulanmış bir Google hesabı kullanın.",
        },
        { status: 401 }
      );
    }
    if (rawMsg.includes("google_auth_disabled")) {
      return NextResponse.json(
        { error: "Google ile giriş şu anda sunucuda yapılandırılmamış." },
        { status: 503 }
      );
    }
    if (
      rawMsg.includes("clinic_name_taken") ||
      rawMsg.toLowerCase().includes("clinic name is already registered")
    ) {
      return NextResponse.json(
        {
          error:
            "Bu klinik adı başka bir hesap tarafından kullanılıyor. Lütfen farklı bir klinik adı giriniz.",
        },
        { status: 409 }
      );
    }
    if (
      rawMsg.includes("invalid_google_token") ||
      rawMsg.includes("unauthenticated") ||
      rawMsg.toLowerCase().includes("invalid or expired google id token")
    ) {
      return NextResponse.json(
        {
          error:
            "Google kimlik doğrulaması başarısız oldu. Lütfen tekrar deneyin.",
        },
        { status: 401 }
      );
    }
    return NextResponse.json(
      {
        error:
          rawMsg ||
          "Google ile giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}
