"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { getRuntime } from "@/bootstrap";
import { resolveActiveSession } from "@/platform/auth/session";
import { readUiLocale } from "@/platform/i18n/server";
import type { Locale } from "@/shared/locale";

async function readClientAuditHeaders(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const out: Record<string, string> = {};
    const xff = h.get("x-forwarded-for");
    if (xff) out["X-Forwarded-For"] = xff;
    const xri = h.get("x-real-ip");
    if (xri) out["X-Real-IP"] = xri;
    const ua = h.get("user-agent");
    if (ua) out["User-Agent"] = ua;
    return out;
  } catch {
    return {};
  }
}

export interface TermsSection {
  readonly id: string;
  readonly heading: string;
  readonly body: string;
}

export interface TermsDocument {
  readonly version: string;
  readonly effective_date: string;
  readonly locale: string;
  readonly sha256: string;
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly TermsSection[];
}

export interface TermsStatus {
  readonly accepted_version?: string;
  readonly accepted_at?: string;
  readonly current_version: string;
  readonly needs_reacceptance: boolean;
}

export async function fetchCurrentTermsAction(
  locale: Locale = "tr"
): Promise<TermsDocument | null> {
  try {
    const runtime = getRuntime();
    return await runtime.backend.request<TermsDocument>({
      path: `/v1/auth/terms?locale=${encodeURIComponent(locale)}`,
      method: "GET",
    });
  } catch {
    return null;
  }
}

export async function fetchTermsGateStatusAction(): Promise<{
  readonly needsReacceptance: boolean;
  readonly terms: TermsDocument | null;
}> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { needsReacceptance: false, terms: null };
    }
    const me = await runtime.backend.request<{
      user: { id: string; email: string; role: string };
      workspace: { id: string; name: string; kind: string };
      terms?: TermsStatus;
    }>({
      path: "/v1/auth/me",
      method: "GET",
      accessToken: session.accessToken,
    });

    if (!me.terms?.needs_reacceptance) {
      return { needsReacceptance: false, terms: null };
    }

    const uiLocale = await readUiLocale();
    const terms = await runtime.backend.request<TermsDocument>({
      path: `/v1/auth/terms?locale=${encodeURIComponent(uiLocale)}`,
      method: "GET",
    });

    return { needsReacceptance: true, terms };
  } catch {
    return { needsReacceptance: false, terms: null };
  }
}

export async function acceptCurrentTermsAction(
  version: string,
  locale: Locale = "tr"
): Promise<{ readonly success: boolean; readonly error?: string }> {
  try {
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return { success: false, error: "Oturum bulunamadı. Lütfen tekrar giriş yapın." };
    }

    const auditHeaders = await readClientAuditHeaders();
    await runtime.backend.request<TermsStatus>({
      path: "/v1/auth/terms/accept",
      method: "POST",
      accessToken: session.accessToken,
      headers: auditHeaders,
      body: {
        accepted: true,
        version,
        locale,
      },
    });

    revalidatePath("/app", "layout");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("terms_version_mismatch")) {
      return {
        success: false,
        error: "Sözleşme sürümü güncellenmiş. Lütfen sayfayı yenileyip tekrar onaylayın.",
      };
    }
    return {
      success: false,
      error: msg || "Sözleşme onayı kaydedilirken bir hata oluştu.",
    };
  }
}
