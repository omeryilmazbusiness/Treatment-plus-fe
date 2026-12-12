"use client";

import { useEffect, useState } from "react";

import { fetchTermsGateStatusAction } from "@/app/terms/actions";
import { readUiLocaleSync } from "@/platform/i18n/server";
import { TermsGateModal } from "@/ui/auth/terms-gate";
import { UiLocaleProvider } from "@/ui/i18n/locale-provider";
import type { Locale } from "@/shared/locale";

import { fetchCurrentRoleAction } from "./actions";
import { ClinicNav } from "./clinic-nav";

type TermsStatus = Awaited<ReturnType<typeof fetchTermsGateStatusAction>>;

export function TermsGateLoader() {
  const [status, setStatus] = useState<TermsStatus | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchTermsGateStatusAction()
      .then((s) => {
        if (!cancelled) setStatus(s);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  if (!status?.needsReacceptance || !status.terms) return null;
  return <TermsGateModal terms={status.terms} />;
}

export function ClinicNavLoader({ fallback }: { fallback: React.ReactNode }) {
  const [state, setState] = useState<{ isStaff: boolean; locale: Locale } | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchCurrentRoleAction()
      .then((role) => {
        if (!cancelled) setState({ isStaff: role === "staff", locale: readUiLocaleSync() });
      })
      .catch(() => {
        if (!cancelled) setState({ isStaff: false, locale: readUiLocaleSync() });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!state) return <>{fallback}</>;
  return (
    <UiLocaleProvider initialLocale={state.locale}>
      <ClinicNav isStaff={state.isStaff} />
    </UiLocaleProvider>
  );
}
