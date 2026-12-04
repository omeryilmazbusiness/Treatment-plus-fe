import React from "react";
import {
  BadgeCheck,
  Box,
  Building2,
  Coins,
  Globe,
  Languages,
  Layers,
  Link2,
  Palette,
  ShieldCheck,
  Smartphone,
  Smile,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import type { LandingDictionary } from "./i18n";
import { PlanCover } from "./landing-devices";
import { InteractiveToothModel } from "./interactive-tooth-model";
import { LandingDemoSimulation } from "./landing-demo-simulation";
import { SectionHeading, SoftIcon } from "./landing-ui";

export interface LandingFeaturesProps {
  readonly copy: LandingDictionary["features"];
  readonly coverTitle: string;
  readonly patientName: string;
}

const STRIP_ICONS: readonly [LucideIcon, LucideIcon, LucideIcon, LucideIcon] = [
  Languages,
  Layers,
  Link2,
  Palette,
];

/** Ana ikonun yanında anlatımı güçlendiren küçük ikonlar (yazı yerine). */
const STRIP_SATELLITES: readonly (readonly LucideIcon[])[] = [
  [Globe, Coins],
  [Stethoscope, Smile],
  [Smartphone, ShieldCheck],
  [Building2, BadgeCheck],
];

/** Kart üstü küçük rozet ("Treatment+ ile oluşturulur"). */
function CardBadge({
  children,
  dark = false,
}: {
  readonly children: React.ReactNode;
  readonly dark?: boolean;
}) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        dark ? "bg-white/10 text-slate-200" : "bg-slate-200/70 text-slate-600"
      }`}
    >
      {children}
    </span>
  );
}

export function LandingFeatures({ copy, coverTitle, patientName }: LandingFeaturesProps) {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="bg-white py-20 md:py-28"
    >
      <div className="landing-reveal mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading heading={copy.heading} id="features-title" />

        <div className="mt-14 grid gap-4 md:grid-cols-5">
          {/* 1) Etkileşimli 3D diş */}
          <article className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ece7fb] via-[#f1eefc] to-[#f6f4ff] p-5 sm:p-9 md:col-span-3">
            <div className="grid items-center gap-2 sm:grid-cols-2">
              <div className="relative z-10">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 ring-1 ring-white">
                  <Box aria-hidden="true" className="h-3.5 w-3.5 text-blue-600" />
                  3D
                </span>
                <h3 className="mt-5 text-3xl leading-[1.1] font-extrabold tracking-[-0.03em] text-[#1d1d1f] sm:text-[2rem] rtl:leading-[1.3]">
                  {copy.odontogram.title}
                </h3>
                <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-slate-500">
                  {copy.odontogram.description}
                </p>
              </div>
              <InteractiveToothModel
                ariaLabel={copy.toothAriaLabel}
                fallbackAlt={copy.toothFallbackAlt}
                hint={copy.dragHint}
                className="h-[300px]! sm:h-[320px]! lg:h-[340px]!"
              />
            </div>
          </article>

          {/* 2) Animasyonlu film (sağ üst) */}
          <article className="flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#16204a] to-[#0a1030] p-3 text-white md:col-span-2">
            <PlanCover
              title={coverTitle}
              patient={patientName}
              playable
              landscape
              className="aspect-[16/10] w-full rounded-[1.4rem]"
            />
            <div className="flex flex-col gap-2 px-4 pt-5 pb-4">
              <CardBadge dark>{copy.createdIn}</CardBadge>
              <h3 className="text-xl font-extrabold tracking-tight">{copy.movie.title}</h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {copy.movie.description}
              </p>
            </div>
          </article>

          {/* 3) Büyük örnek 3D model videosu */}
          <div className="md:col-span-5">
            <LandingDemoSimulation />
          </div>
        </div>

        {/* 5) Küçük özellik şeridi */}
        <ul className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] bg-slate-200/70 lg:grid-cols-4">
          {copy.strip.map((item, index) => {
            const Icon = STRIP_ICONS[index] ?? Layers;
            return (
              <li key={item} className="bg-[#f5f5f7] px-4 py-5 sm:px-6 sm:py-7">
                <SoftIcon icon={Icon} className="h-11 w-11" />
                <h3 className="mt-5 text-base font-extrabold tracking-tight text-[#1d1d1f]">
                  {item}
                </h3>
                <ul className="mt-3 flex items-center gap-3">
                  {STRIP_SATELLITES[index]?.map((Satellite, order) => (
                    <li key={order}>
                      <SoftIcon icon={Satellite} tone="sky" className="h-5 w-5 opacity-70" />
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
