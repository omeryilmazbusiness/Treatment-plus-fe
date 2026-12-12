"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Gift } from "lucide-react";

import type { LandingDictionary } from "./i18n";

const DEFAULT_FREE_TRIAL_CREDITS = 3;

async function fetchPublicFreeTrialCredits(): Promise<number> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch("/v1/public/subscriptions/free-trial", {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return DEFAULT_FREE_TRIAL_CREDITS;
    const body = (await res.json()) as { credits?: unknown };
    if (typeof body.credits === "number" && Number.isFinite(body.credits)) {
      return Math.max(0, Math.floor(body.credits));
    }
    return DEFAULT_FREE_TRIAL_CREDITS;
  } catch {
    return DEFAULT_FREE_TRIAL_CREDITS;
  } finally {
    clearTimeout(timer);
  }
}

export function HeroFreeTrialBanner({
  freeTrial,
}: {
  readonly freeTrial: LandingDictionary["hero"]["freeTrial"];
}) {
  // Static page: the count is fetched in the browser; keep the space reserved.
  const [credits, setCredits] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchPublicFreeTrialCredits().then((n) => {
      if (!cancelled) setCredits(n);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (credits === null) return <div className="mt-6 h-[176px]" aria-hidden="true" />;
  if (credits <= 0) return null;

  const title = freeTrial.title.replace("{count}", String(credits));

  return (
    <div className="mt-6 flex justify-center">
      <Link
        href="/register"
        data-testid="hero-free-trial-banner"
        className="group inline-flex flex-col items-center gap-3 rounded-2xl text-center outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#070a14]"
      >
        <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-amber-300 uppercase">
          <Gift aria-hidden="true" className="size-4" strokeWidth={2.2} />
          {freeTrial.badge}
        </span>

        <span className="text-grad-gold block bg-gradient-to-r from-[#fde68a] via-[#fbbf24] to-[#f59e0b] bg-clip-text text-4xl leading-tight font-extrabold tracking-[-0.03em] text-transparent [-webkit-text-fill-color:transparent] sm:text-5xl lg:text-6xl">
          {title}
        </span>

        <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-400">
          <Check aria-hidden="true" className="size-4 text-emerald-400" strokeWidth={2.4} />
          {freeTrial.subtitle}
        </span>

        <span className="mt-1 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-7 py-3 text-sm font-extrabold text-[#1b1404] shadow-lg shadow-amber-500/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:brightness-105 group-hover:shadow-amber-500/40">
          <span>{freeTrial.cta}</span>
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            strokeWidth={2.6}
          />
        </span>
      </Link>
    </div>
  );
}

