import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Check,
  Cuboid,
  FileSearch,
  Gift,
  Globe,
  Play,
  Send,
  type LucideIcon,
} from "lucide-react";

import { loadConfig } from "@/platform/config/env";
import type { LandingDictionary } from "./i18n";
import {
  LaptopFrame,
  PaperFrame,
  PhoneFrame,
  PlanCover,
  ScreenIntro,
} from "./landing-devices";
import { SoftIcon, type SoftTone } from "./landing-ui";

export interface LandingHeroProps {
  readonly copy: LandingDictionary["hero"];
}

type ChipTone = "emerald" | "blue" | "violet" | "sky";

const CHIP_TONE: Record<ChipTone, SoftTone> = {
  emerald: "mint",
  blue: "sky",
  violet: "brand-dark",
  sky: "sky",
};

interface NoticeChipProps {
  readonly icon: LucideIcon;
  readonly tone: ChipTone;
  readonly title: string;
  readonly caption: string;
  readonly className: string;
}

/** Hero sahnesinde süzülen cam bildirim kartı. */
function NoticeChip({ icon: Icon, tone, title, caption, className }: NoticeChipProps) {
  return (
    <div
      className={`absolute hidden items-center gap-3 rounded-2xl bg-white/[0.07] py-3 ps-3.5 pe-5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/12 backdrop-blur-xl md:flex ${className}`}
    >
      <SoftIcon icon={Icon} tone={CHIP_TONE[tone]} className="h-7 w-7" />
      <span className="min-w-0 text-start">
        <span className="block text-[13px] leading-tight font-semibold text-white">
          {title}
        </span>
        <span className="mt-0.5 block text-[11px] leading-tight text-slate-400">
          {caption}
        </span>
      </span>
    </div>
  );
}

const GLASS_LINK =
  "group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl py-3.5 ps-4 pe-6 text-sm font-semibold text-white ring-1 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const DEFAULT_FREE_TRIAL_CREDITS = 3;

async function fetchPublicFreeTrialCredits(): Promise<number> {
  await connection();
  const cfg = loadConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(cfg.api.timeoutMs, 3000));
  try {
    const res = await fetch(`${cfg.api.url}/v1/public/subscriptions/free-trial`, {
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

async function HeroFreeTrialBanner({
  freeTrial,
}: {
  readonly freeTrial: LandingDictionary["hero"]["freeTrial"];
}) {
  const credits = await fetchPublicFreeTrialCredits();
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

export function LandingHero({ copy }: LandingHeroProps) {
  const { scene } = copy;

  return (
    <section
      id="hero"
      className="relative isolate overflow-hidden bg-[#070a14] text-white [background-image:radial-gradient(70%_55%_at_50%_66%,#1b2a5e_0%,#0d1430_46%,#070a14_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-1/2 top-[38%] -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-blue-500/20 blur-[120px] rtl:translate-x-1/2"
      />

      <div className="mx-auto max-w-6xl px-4 pt-28 text-center sm:px-6 sm:pt-24">
        <h1 className="text-[2rem] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl sm:leading-[1.05] lg:text-6xl rtl:leading-[1.3]">
          <span className="block">{copy.titlePrefix}</span>
          <span className="text-grad-dark block">{copy.titleHighlight}</span>
        </h1>

        {/* Yeni üyelere ücretsiz hak kampanya vurgusu — çerçevesiz, dinamik */}
        <Suspense fallback={<div className="mt-6 h-[176px]" aria-hidden="true" />}>
          <HeroFreeTrialBanner freeTrial={copy.freeTrial} />
        </Suspense>
      </div>

      {/* Sahne: dizüstü, telefon, PDF ve bildirim kartları.
          md+ için genişlik, sahnenin ilk ekranda (100svh) CTA düğmelerine kadar sığması için yükseklikten de sınırlanır. */}
      <div
        role="group"
        aria-label={scene.ariaLabel}
        className="relative mx-auto mt-10 aspect-[1.65/1] w-[calc(100%-2rem)] max-w-[1120px] sm:mt-8 md:aspect-[2.5/1] md:w-[min(calc(100%_-_2rem),1120px,calc(max(0px,100svh_-_34.5rem)*2.5))]"
      >
        <LaptopFrame className="absolute start-[3%] top-0 w-[76%] md:start-[19%] md:w-[62%]">
          <div className="flex h-full">
            <PlanCover
              title={scene.coverTitle}
              patient={scene.patientName}
              className="h-full w-[46%] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <ScreenIntro
                label={scene.planLabel}
                title={scene.planTitle}
                subtitle={scene.preparedFor}
                button={scene.viewPlan}
              />
            </div>
          </div>
        </LaptopFrame>

        <PaperFrame className="absolute start-[4%] bottom-[5%] hidden w-[19%] -rotate-[8deg] md:block">
          <PlanCover
            title={scene.coverTitle}
            patient={scene.patientName}
            className="h-full w-full"
          />
        </PaperFrame>

        <PhoneFrame className="landing-float-slow absolute -bottom-[2%] end-[1%] w-[24%] md:end-[6%] md:bottom-0 md:w-[14.5%]">
          <PlanCover
            title={scene.coverTitle}
            patient={scene.patientName}
            className="h-full w-full"
          />
        </PhoneFrame>

        <NoticeChip
          icon={Play}
          tone="blue"
          title={scene.movie.title}
          caption={scene.movie.caption}
          className="landing-float start-[0%] top-[4%]"
        />
        <NoticeChip
          icon={Globe}
          tone="sky"
          title={scene.language.title}
          caption={scene.language.caption}
          className="landing-float-slow end-[0%] top-[0%]"
        />
        <NoticeChip
          icon={Check}
          tone="emerald"
          title={scene.approved.title}
          caption={scene.approved.caption}
          className="landing-float start-[22%] -bottom-[9%]"
        />
        <NoticeChip
          icon={Send}
          tone="violet"
          title={scene.shared.title}
          caption={scene.shared.caption}
          className="landing-float-slow end-[26%] -bottom-[9%]"
        />
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-8 pb-16 text-center sm:px-6 sm:pt-8 sm:pb-24">
        <nav
          aria-label={copy.plansAriaLabel}
          className="relative isolate flex w-full max-w-sm flex-wrap items-center justify-center gap-3 sm:w-auto sm:max-w-none"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 h-14 w-44 rounded-full bg-blue-500/30 blur-2xl ltr:-left-2 rtl:-right-2"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 h-14 w-48 rounded-full bg-violet-500/35 blur-2xl ltr:right-0 rtl:left-0"
          />
          <Link
            href="/ornekler/classic"
            className={`${GLASS_LINK} w-full justify-center bg-white/10 shadow-[0_12px_32px_-12px_rgba(56,189,248,0.4),inset_0_1px_0_rgba(255,255,255,0.25)] ring-white/20 hover:bg-white/15 sm:w-auto`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 ltr:-left-full ltr:group-hover:left-full rtl:-right-full rtl:group-hover:right-full"
            />
            <SoftIcon icon={FileSearch} tone="sky" className="relative h-6 w-6" />
            <span className="relative">{copy.sampleCta}</span>
          </Link>
          <Link
            href="/ornekler/ultimate"
            className={`${GLASS_LINK} w-full justify-center bg-gradient-to-br from-violet-600/80 via-indigo-600/75 to-blue-600/80 shadow-[0_12px_36px_-10px_rgba(109,70,201,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] ring-white/25 hover:shadow-[0_18px_44px_-10px_rgba(109,70,201,0.85),inset_0_1px_0_rgba(255,255,255,0.45)] sm:w-auto`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 ltr:-left-full ltr:group-hover:left-full rtl:-right-full rtl:group-hover:right-full"
            />
            <SoftIcon icon={Cuboid} tone="white" className="relative h-6 w-6" />
            <span className="relative">{copy.professionalCta}</span>
          </Link>
        </nav>
      </div>
    </section>
  );
}
