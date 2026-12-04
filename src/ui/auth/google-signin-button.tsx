"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import type { Locale } from "@/shared/locale";

interface GoogleCredentialResponse {
  credential?: string;
  select_by?: string;
  clientId?: string;
}

interface GoogleButtonConfiguration {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: number;
  locale?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    ux_mode?: "popup" | "redirect";
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: GoogleButtonConfiguration
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const DEFAULT_GOOGLE_CLIENT_ID =
  "600210257021-svnld2b8ia8mtea4o3bb9igd35dnntsv.apps.googleusercontent.com";
let gisLoadPromise: Promise<void> | null = null;
let initializedClientId: string | null = null;
let activeCredentialHandler:
  | ((response: GoogleCredentialResponse) => void)
  | null = null;

function loadGisScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    );
    if (existing) {
      if (window.google?.accounts?.id) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Google Identity Services script failed to load")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Google Identity Services script failed to load"));
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

export interface GoogleSignInButtonProps {
  readonly mode: "login" | "register";
  readonly locale: Locale;
  readonly clientId?: string;
  readonly active?: boolean;
  readonly termsAccepted?: boolean;
  readonly termsVersion?: string;
  readonly onError?: (message: string) => void;
}

export function GoogleSignInButton({
  mode,
  locale,
  clientId: clientIdProp,
  active = true,
  termsAccepted = false,
  termsVersion = "",
  onError,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  const clientId = (
    clientIdProp ||
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    DEFAULT_GOOGLE_CLIENT_ID
  ).trim();

  const latestPropsRef = useRef({
    locale,
    termsAccepted,
    termsVersion,
    onError,
    router,
  });

  useEffect(() => {
    latestPropsRef.current = {
      locale,
      termsAccepted,
      termsVersion,
      onError,
      router,
    };
  }, [locale, termsAccepted, termsVersion, onError, router]);

  useEffect(() => {
    if (!active) return;

    const handleCredentialResponse = async (
      response: GoogleCredentialResponse
    ) => {
      const credential = response.credential?.trim();
      if (!credential) {
        latestPropsRef.current.onError?.(
          "Google kimlik doğrulama yanıtı alınamadı. Lütfen tekrar deneyin."
        );
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            credential,
            locale: latestPropsRef.current.locale,
            terms_accepted: latestPropsRef.current.termsAccepted,
            terms_version: latestPropsRef.current.termsVersion,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          redirectTo?: string;
          error?: string;
        };

        if (!res.ok || !data.ok) {
          latestPropsRef.current.onError?.(
            data.error ||
              "Google ile giriş yapılamadı. Lütfen tekrar deneyin."
          );
          setSubmitting(false);
          return;
        }

        latestPropsRef.current.router.replace(data.redirectTo || "/app");
        latestPropsRef.current.router.refresh();
      } catch {
        latestPropsRef.current.onError?.(
          "Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin."
        );
        setSubmitting(false);
      }
    };

    activeCredentialHandler = handleCredentialResponse;
    return () => {
      if (activeCredentialHandler === handleCredentialResponse) {
        activeCredentialHandler = null;
      }
    };
  }, [active]);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    loadGisScript()
      .then(() => {
        if (cancelled) return;
        const gsi = window.google?.accounts?.id;
        if (!gsi) return;

        if (initializedClientId !== clientId) {
          gsi.initialize({
            client_id: clientId,
            callback: (response) => {
              activeCredentialHandler?.(response);
            },
            auto_select: false,
            cancel_on_tap_outside: true,
            ux_mode: "popup",
          });
          initializedClientId = clientId;
        }

        const container = buttonContainerRef.current;
        if (!container) return;

        container.innerHTML = "";
        const measuredWidth = Math.min(
          Math.max(Math.floor(container.getBoundingClientRect().width || 360), 220),
          400
        );

        gsi.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "rectangular",
          logo_alignment: "center",
          text: mode === "register" ? "signup_with" : "signin_with",
          width: measuredWidth,
          locale,
        });
        setScriptReady(true);
      })
      .catch(() => {
        // GIS script unavailable (e.g., offline or ad-blocked)
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, mode, locale]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="relative flex w-full flex-col items-center">
      <div
        ref={buttonContainerRef}
        className={`flex min-h-[44px] w-full max-w-[400px] items-center justify-center transition-opacity ${
          submitting ? "pointer-events-none opacity-50" : "opacity-100"
        }`}
      />
      {!scriptReady && !submitting && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto h-[44px] w-full max-w-[400px] animate-pulse rounded-md border border-slate-200 bg-slate-100/80"
        />
      )}
      {submitting && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-white/80 text-xs font-semibold text-slate-700 backdrop-blur-[1px]">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          <span>Google...</span>
        </div>
      )}
    </div>
  );
}
