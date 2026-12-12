"use client";

import { notFound, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Client-side page data loading for the static export. Pages that used to be
 * async Server Components hand their data step to `load`, which returns what
 * to render, or a redirect / not-found marker.
 */
type Outcome =
  | { kind: "render"; node: ReactNode }
  | { kind: "redirect"; to: string }
  | { kind: "notFound" };

const REDIRECT = Symbol("redirect");
const NOT_FOUND = Symbol("notFound");

type Marker = { [REDIRECT]: string } | { [NOT_FOUND]: true };

export type PageResult = ReactNode | Marker;

/** Return from `load` to navigate (client-side) instead of rendering. */
export function redirectTo(to: string): Marker {
  return { [REDIRECT]: to };
}

/** Return from `load` to render the app's not-found page. */
export function pageNotFound(): Marker {
  return { [NOT_FOUND]: true };
}

function toOutcome(result: PageResult): Outcome {
  if (result && typeof result === "object") {
    if (REDIRECT in result) return { kind: "redirect", to: result[REDIRECT] };
    if (NOT_FOUND in result) return { kind: "notFound" };
  }
  return { kind: "render", node: result as ReactNode };
}

export function PageLoader({
  load,
  fallback,
  loadKey = "",
}: {
  load: () => Promise<PageResult>;
  fallback: ReactNode;
  /** Change to load again (e.g. a new id in the URL). */
  loadKey?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<{ key: string; outcome: Outcome } | null>(null);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((result) => {
        if (!cancelled) setState({ key: loadKey, outcome: toOutcome(result) });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "";
        setState({
          key: loadKey,
          outcome: {
            kind: "render",
            node: (
              <main className="mx-auto max-w-xl px-6 py-20 text-center">
                <h1 className="text-xl font-bold text-slate-900">Sayfa yüklenemedi</h1>
                <p className="mt-2 text-sm text-slate-500">
                  {msg || "Bağlantı sağlanamadı. Lütfen sayfayı yenileyin."}
                </p>
              </main>
            ),
          },
        });
      });
    return () => {
      cancelled = true;
    };
    // `load` is recreated every render; `loadKey` says when the data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadKey]);

  const outcome = state && state.key === loadKey ? state.outcome : null;

  useEffect(() => {
    if (outcome?.kind === "redirect") router.replace(outcome.to);
  }, [outcome, router]);

  if (!outcome || outcome.kind === "redirect") return <>{fallback}</>;
  if (outcome.kind === "notFound") notFound();
  return <>{outcome.node}</>;
}

/** The dynamic segment after `prefix` in the current URL (the export serves "_"). */
export function segmentAfter(pathname: string, prefix: string): string {
  const rest = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : "";
  return decodeURIComponent(rest.split("/")[0] ?? "");
}
