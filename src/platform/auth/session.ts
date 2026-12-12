import type { Config } from "@/platform/config/env";
import type { BackendGateway } from "@/platform/http/types";

export type SessionRole = "owner" | "staff" | "doctor" | "assistant" | "admin";

export function mapBackendRole(raw?: string | null): SessionRole {
  if (raw === "admin") return "admin";
  if (raw === "staff") return "staff";
  return "owner";
}

/**
 * The signed-in user as the browser sees it. Tokens live only in the httpOnly
 * cookie on this origin; the Go FE server attaches them to `/v1` calls, so
 * `accessToken`/`refreshToken` are always empty here. They stay on the type so
 * gateway calls keep their signature.
 */
export type Session = {
  accessToken: string;
  refreshToken?: string;
  userId: string;
  clinicId: string;
  userEmail?: string;
  userName?: string;
  avatarUrl?: string;
  role: SessionRole;
};

type SessionInfo = {
  authenticated: boolean;
  userId?: string;
  clinicId?: string;
  role?: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
};

// One /bff/session request per burst of callers (a page fires several actions).
let pending: Promise<Session | null> | null = null;
let pendingAt = 0;
const REUSE_MS = 3000;

function fetchSession(): Promise<Session | null> {
  const now = Date.now();
  if (pending && now - pendingAt < REUSE_MS) return pending;
  pendingAt = now;
  pending = (async () => {
    try {
      const res = await fetch("/bff/session", {
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return null;
      const info = (await res.json()) as SessionInfo;
      if (!info.authenticated || !info.userId || !info.clinicId) return null;
      return {
        accessToken: "",
        userId: info.userId,
        clinicId: info.clinicId,
        userEmail: info.email,
        userName: info.name,
        avatarUrl: info.avatarUrl,
        role: mapBackendRole(info.role),
      };
    } catch {
      return null;
    }
  })();
  return pending;
}

/** Forget the cached session (after login, logout or an account switch). */
export function invalidateSession(): void {
  pending = null;
  pendingAt = 0;
}

export async function readRawSession(_cfg?: Config): Promise<Session | null> {
  return fetchSession();
}

export async function readSession(_cfg?: Config): Promise<Session | null> {
  return fetchSession();
}

/** The current session, refreshed server-side by the Go FE server when needed. */
export async function resolveActiveSession(
  _cfg?: Config,
  _backend?: BackendGateway
): Promise<Session | null> {
  return fetchSession();
}

/**
 * The Go FE server writes the cookie itself from the BE's login/register/
 * google/refresh responses; here we only drop the cached copy.
 */
export async function writeSession(_cfg: Config, _session: Session): Promise<void> {
  invalidateSession();
}

/** The cookie is cleared by `POST /v1/auth/logout` on the Go FE server. */
export async function clearSession(_cfg?: Config): Promise<void> {
  invalidateSession();
}
