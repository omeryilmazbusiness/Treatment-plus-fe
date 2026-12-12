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

interface LoginRequestBody {
  email?: string;
  password?: string;
}

interface BackendLoginResponse {
  user: {
    id: string;
    email: string;
    role: string;
  };
  workspace: {
    id: string;
    name: string;
  };
  tokens: {
    access_token: string;
    refresh_token?: string;
  };
}

export async function POST(request: NextRequest) {
  let body: LoginRequestBody;
  try {
    body = (await request.json()) as LoginRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Geçersiz istek gövdesi." },
      { status: 400 }
    );
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { error: "Geçerli bir e-posta adresi giriniz." },
      { status: 400 }
    );
  }
  if (!password) {
    return NextResponse.json(
      { error: "Lütfen şifrenizi giriniz." },
      { status: 400 }
    );
  }

  try {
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

    const auditHeaders: Record<string, string> = {};
    const xff = request.headers.get("x-forwarded-for");
    if (xff) auditHeaders["X-Forwarded-For"] = xff;
    const xri = request.headers.get("x-real-ip");
    if (xri) auditHeaders["X-Real-IP"] = xri;
    const ua = request.headers.get("user-agent");
    if (ua) auditHeaders["User-Agent"] = ua;

    const loginRes = await runtime.backend.request<BackendLoginResponse>({
      path: "/v1/auth/login",
      method: "POST",
      headers: auditHeaders,
      body: { email, password },
    });

    const role = mapBackendRole(loginRes.user.role);
    const isAdmin = role === "admin";
    const session: Session = {
      accessToken: loginRes.tokens.access_token,
      refreshToken: loginRes.tokens.refresh_token,
      userId: loginRes.user.id,
      clinicId: loginRes.workspace.id,
      userEmail: loginRes.user.email,
      role,
    };

    await writeSession(runtime.config, session);
    await clearSetupDeferral();
    revalidatePath("/app", "layout");
    revalidatePath("/admin", "layout");

    return NextResponse.json({
      ok: true,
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
    if (!rawMsg || rawMsg.includes("unauthenticated")) {
      return NextResponse.json(
        {
          error:
            "E-posta veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.",
        },
        { status: 401 }
      );
    }
    return NextResponse.json(
      {
        error:
          rawMsg || "Giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}
