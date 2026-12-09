import { NextResponse, type NextRequest } from "next/server";

import { loadConfig } from "@/platform/config/env";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, localeHref } from "@/shared/locale";

type CookieSession = {
  accessToken: string;
  refreshToken?: string;
  userId: string;
  clinicId: string;
  userEmail?: string;
  role?: string;
};

const SESSION_MAX_AGE_SEC = 30 * 24 * 60 * 60; // 30 gün

function decodeSession(raw?: string): CookieSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8")
    ) as CookieSession;
    if (!parsed.accessToken || !parsed.userId || !parsed.clinicId) return null;
    return parsed;
  } catch {
    return null;
  }
}

function encodeSession(session: CookieSession): string {
  return Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
}

function isTokenExpired(token?: string): boolean {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) return true;
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    ) as { exp?: number };
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000 - 30_000;
  } catch {
    return true;
  }
}

async function refreshSessionToken(
  apiUrl: string,
  timeoutMs: number,
  current: CookieSession
): Promise<CookieSession | null> {
  if (!current.refreshToken) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 8000));
  try {
    const res = await fetch(`${apiUrl}/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: current.refreshToken }),
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      user?: { id?: string; email?: string; role?: string };
      workspace?: { id?: string };
      tokens?: { access_token?: string; refresh_token?: string };
    };
    if (
      !body.tokens?.access_token ||
      body.user?.id !== current.userId ||
      body.workspace?.id !== current.clinicId
    ) {
      return null;
    }
    return {
      ...current,
      accessToken: body.tokens.access_token,
      refreshToken: body.tokens.refresh_token ?? current.refreshToken,
      userEmail: body.user?.email || current.userEmail,
      role: body.user?.role === "admin" ? "admin" : current.role,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function isSessionAcceptedByApi(
  apiUrl: string,
  timeoutMs: number,
  accessToken: string
): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 5000));
  try {
    const res = await fetch(`${apiUrl}/v1/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });
    if (res.status === 401 || res.status === 403) {
      return false;
    }
    return true;
  } catch {
    return true;
  } finally {
    clearTimeout(timer);
  }
}

function replaceCookieInHeader(
  cookieHeader: string | null,
  name: string,
  value: string
): string {
  const parts = (cookieHeader ?? "")
    .split(";")
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith(`${name}=`));
  parts.push(`${name}=${value}`);
  return parts.join("; ");
}

/**
 * 1) Kök yola (/) gelen ziyaretçiyi kayıtlı dil tercihine yönlendirir.
 * 2) Süresi dolmuş access token'ı burada yenileyip yeni çerezi tarayıcıya yazar
 *    (Server Component render'larında çerez yazılamadığı için yenilenen refresh
 *    token'ın kaybolmasını ve oturumun düşmesini önler).
 * 3) Aktif oturumu olan kullanıcı /login veya /register sayfasına gelirse
 *    doğrudan /app paneline yönlendirir.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    if (isLocale(saved) && saved !== DEFAULT_LOCALE) {
      return NextResponse.redirect(new URL(localeHref(saved), request.url));
    }
    return NextResponse.next();
  }

  const cfg = loadConfig();
  const cookieName = cfg.session.cookie;
  const rawCookie = request.cookies.get(cookieName)?.value;
  const session = decodeSession(rawCookie);

  const isNavigation = request.method === "GET" || request.method === "HEAD";
  const isServerAction = request.headers.has("next-action") || !isNavigation;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isClinicPage =
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname === "/setup" ||
    pathname.startsWith("/setup/");

  if (!session) {
    if (isAdminPage && !isServerAction) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // /login veya /register POST/Server Action isteklerinde eski oturumu yenilemeye çalışma;
  // aksi halde eski çerez yenilemesi yeni giriş oturumuyla çakışabilir.
  if (isAuthPage && isServerAction) {
    return NextResponse.next();
  }

  let activeSession: CookieSession | null = session;
  let refreshedEncoded: string | null = null;

  if (isTokenExpired(session.accessToken)) {
    const refreshed = await refreshSessionToken(
      cfg.api.url,
      cfg.api.timeoutMs,
      session
    );
    if (refreshed) {
      activeSession = refreshed;
      refreshedEncoded = encodeSession(refreshed);
    } else {
      activeSession = null;
    }
  }

  const attachRefreshed = (res: NextResponse) => {
    if (refreshedEncoded) {
      res.cookies.set(cookieName, refreshedEncoded, {
        httpOnly: true,
        sameSite: "lax",
        secure: cfg.session.secure,
        path: "/",
        maxAge: SESSION_MAX_AGE_SEC,
      });
    }
    return res;
  };

  if (!isServerAction) {
    if (isAuthPage && activeSession) {
      const valid = await isSessionAcceptedByApi(
        cfg.api.url,
        cfg.api.timeoutMs,
        activeSession.accessToken
      );
      if (!valid) {
        const res = NextResponse.next();
        res.cookies.delete(cookieName);
        return res;
      }
      const dest = activeSession.role === "admin" ? "/admin" : "/app";
      return attachRefreshed(NextResponse.redirect(new URL(dest, request.url)));
    }

    if (isAdminPage) {
      if (!activeSession) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
      if (activeSession.role !== "admin") {
        return attachRefreshed(NextResponse.redirect(new URL("/app", request.url)));
      }
    }

    if (isClinicPage && activeSession?.role === "admin") {
      return attachRefreshed(NextResponse.redirect(new URL("/admin", request.url)));
    }
  }

  if (refreshedEncoded) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(
      "cookie",
      replaceCookieInHeader(request.headers.get("cookie"), cookieName, refreshedEncoded)
    );
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.cookies.set(cookieName, refreshedEncoded, {
      httpOnly: true,
      sameSite: "lax",
      secure: cfg.session.secure,
      path: "/",
      maxAge: SESSION_MAX_AGE_SEC,
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/register", "/app/:path*", "/setup/:path*", "/admin/:path*"],
};
