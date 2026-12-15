import React from "react";
import { Box } from "lucide-react";

import type { LandingDictionary } from "./i18n";
import { InteractiveToothModel } from "./interactive-tooth-model";

export interface LandingToothStageProps {
  readonly copy: LandingDictionary["features"];
}

/**
 * Hero'nun hemen altında, aynı koyu zeminin devamı olan 3D diş sahnesi.
 * Sayfa kaydırılır kaydırılmaz görünür; model sayfa açılırken önceden yüklenir.
 */
export function LandingToothStage({ copy }: LandingToothStageProps) {
  return (
    <section
      id="tooth-stage"
      aria-labelledby="tooth-stage-title"
      className="relative isolate -mt-px overflow-hidden bg-[#070a14] [background-image:linear-gradient(to_bottom,#0b122c_0%,#070a14_38%)] pb-20 text-white sm:pb-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-1/2 top-[42%] -z-10 h-[420px] w-[680px] max-w-full -translate-x-1/2 rounded-full bg-blue-500/25 blur-[110px] rtl:translate-x-1/2"
      />

      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold text-slate-200 ring-1 ring-white/15 backdrop-blur-xl">
          <Box aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
          3D
        </span>
        <h2
          id="tooth-stage-title"
          className="mt-5 text-3xl leading-[1.1] font-extrabold tracking-[-0.03em] text-balance sm:text-4xl rtl:leading-[1.3]"
        >
          {copy.odontogram.title}
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-pretty text-slate-300">
          {copy.odontogram.description}
        </p>
      </div>

      <div className="mx-auto mt-4 w-full max-w-xl px-4 sm:mt-6">
        <InteractiveToothModel
          eager
          ariaLabel={copy.toothAriaLabel}
          fallbackAlt={copy.toothFallbackAlt}
          hint={copy.dragHint}
          className="h-[340px]! sm:h-[440px]! lg:h-[500px]!"
        />
      </div>
    </section>
  );
}
