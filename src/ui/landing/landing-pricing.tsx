import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  Check,
  Building2,
  Clapperboard,
  Crown,
  Gem,
  Languages,
  Monitor,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { LandingDictionary, PlanCopy } from "./i18n";

import { SectionHeading, SoftIcon } from "./landing-ui";

export interface LandingPricingProps {
  readonly copy: LandingDictionary["pricing"];
}

const INCLUDED_ICONS: readonly [
  LucideIcon,
  LucideIcon,
  LucideIcon,
  LucideIcon,
  LucideIcon,
  LucideIcon,
] = [Clapperboard, Box, Monitor, Languages, Palette, ShieldCheck];

const PLAN_LINKS = {
  classic: "/ornekler/classic",
  professional: "/ornekler/ultimate",
  ultimate: "/ornekler/ultimate",
  enterprise: "https://www.instagram.com/treatmentpluscom",
} as const;

/** Liste fiyatları (EUR). Yıllık, 12 aylık ödemeye göre avantajlıdır. */
const PLAN_PRICES = {
  classic: { monthly: 60, yearly: 599 },
  professional: { monthly: 80, yearly: 799 },
  ultimate: { monthly: 100, yearly: 999 },
} as const;

type BillingCopy = LandingDictionary["pricing"]["billing"];

function eur(amount: number): string {
  return `€${amount}`;
}

interface PlanCardProps {
  readonly plan: PlanCopy;
  readonly href: string;
  readonly icon: LucideIcon;
  readonly featured: boolean;
  readonly recommended: string;
  readonly billing: BillingCopy;
  readonly price?: { readonly monthly: number; readonly yearly: number };
  readonly external?: boolean;
}

function PlanCard({ plan, href, icon: Icon, featured, recommended, billing, price, external }: PlanCardProps) {
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-3xl p-5 sm:rounded-[2rem] sm:p-9 ${
        featured
          ? "bg-gradient-to-br from-[#0d1430] via-[#141c4a] to-[#231a58] text-white shadow-[0_40px_80px_-30px_rgba(37,60,160,0.65)]"
          : "bg-white text-[#1d1d1f] shadow-[0_24px_60px_-34px_rgba(30,41,90,0.35)] ring-1 ring-black/5"
      }`}
    >
      {featured ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-16 h-64 w-64 rounded-full bg-violet-500/30 blur-[80px]"
        />
      ) : null}

      <div className="relative flex items-center justify-between gap-3">
        <SoftIcon icon={Icon} tone={featured ? "brand-dark" : "brand"} className="h-8 w-8 sm:h-10 sm:w-10" />
        {featured ? (
          <span className="rounded-full bg-gradient-to-r from-violet-500 to-blue-500 px-3 py-1 text-[11px] font-bold text-white">
            {recommended}
          </span>
        ) : null}
      </div>

      <p
        className={`relative mt-3.5 text-[10px] font-semibold tracking-[0.18em] uppercase sm:mt-7 sm:text-[11px] ${
          featured ? "text-sky-300" : "text-blue-600"
        }`}
      >
        {plan.tag}
      </p>
      <h3 className="relative mt-1 text-2xl font-extrabold tracking-[-0.03em] break-words sm:mt-2 sm:text-[1.65rem]">
        {plan.name}
      </h3>
      <p
        className={`relative mt-3 hidden text-[15px] leading-relaxed sm:block ${
          featured ? "text-slate-300" : "text-slate-500"
        }`}
      >
        {plan.subtitle}
      </p>

      <div className="relative mt-5">
        {price ? (
          <>
            <p className="text-3xl font-extrabold tracking-[-0.03em]">
              {eur(price.monthly)}
              <span className={`ms-1 text-sm font-medium ${featured ? "text-slate-300" : "text-slate-500"}`}>
                {billing.perMonth}
              </span>
            </p>
            <p className={`mt-1 text-[13px] ${featured ? "text-slate-300" : "text-slate-500"}`}>
              {billing.yearlyLabel}: <strong>{eur(price.yearly)}</strong> {billing.perYear}
            </p>
            <p
              className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                featured ? "bg-sky-400/20 text-sky-200" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {billing.saveLabel.replace("{amount}", eur(price.monthly * 12 - price.yearly))}
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-extrabold tracking-[-0.03em]">{billing.enterprisePrice}</p>
            <p className="mt-1 text-[13px] text-slate-500">{billing.enterpriseNote}</p>
          </>
        )}
      </div>

      <ul className="relative mt-4 flex-1 space-y-2 sm:mt-7 sm:space-y-3.5">
        {plan.perks.map((perk, idx) => (
          <li
            key={perk}
            className={`flex items-start gap-2 text-xs leading-snug sm:gap-3 sm:text-sm`}
          >
            <SoftIcon
              icon={Check}
              tone={featured ? "sky" : "brand"}
              className="mt-px h-4 w-4 shrink-0 sm:h-5 sm:w-5"
            />
            <span className={featured ? "text-slate-200" : "text-slate-700"}>{perk}</span>
          </li>
        ))}
      </ul>

      <Link
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`group relative mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 sm:mt-9 sm:w-fit sm:py-3 sm:text-sm ${
          featured
            ? "bg-white text-[#0d1430] hover:bg-sky-50"
            : "bg-[#1d1d1f] text-white hover:bg-blue-600"
        }`}
      >
        {plan.cta}
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
        />
      </Link>
    </article>
  );
}

export function LandingPricing({ copy }: LandingPricingProps) {
  return (
    <section
      id="packages"
      aria-labelledby="packages-title"
      className="relative scroll-mt-4 overflow-hidden bg-[#f5f5f7] py-20 md:py-28"
    >
      <div className="landing-reveal mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading heading={copy.heading} id="packages-title" />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <PlanCard
            plan={copy.classic}
            href={PLAN_LINKS.classic}
            icon={Clapperboard}
            featured={false}
            recommended={copy.recommended}
            billing={copy.billing}
            price={PLAN_PRICES.classic}
          />
          <PlanCard
            plan={copy.professional}
            href={PLAN_LINKS.professional}
            icon={Gem}
            featured={true}
            recommended={copy.recommended}
            billing={copy.billing}
            price={PLAN_PRICES.professional}
          />
          <PlanCard
            plan={copy.ultimate}
            href={PLAN_LINKS.ultimate}
            icon={Crown}
            featured={false}
            recommended={copy.recommended}
            billing={copy.billing}
            price={PLAN_PRICES.ultimate}
          />
          <PlanCard
            plan={copy.enterprise}
            href={PLAN_LINKS.enterprise}
            icon={Building2}
            featured={false}
            recommended={copy.recommended}
            billing={copy.billing}
            external
          />
        </div>

        {/* Her pakette */}
        <div className="mx-auto mt-20 max-w-4xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-blue-600 uppercase">
            {copy.includedLabel}
          </p>
          <ul className="mt-9 grid gap-x-10 gap-y-8 text-start sm:grid-cols-2 lg:grid-cols-3">
            {copy.included.map((item, index) => {
              const Icon = INCLUDED_ICONS[index] ?? Check;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <SoftIcon icon={Icon} className="h-7 w-7" />
                  <div>
                    <p className="text-sm font-bold tracking-tight text-[#1d1d1f]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-slate-500">
                      {item.caption}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
