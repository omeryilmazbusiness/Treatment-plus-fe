"use client";

import React, { useRef, useState } from "react";

type Chapter = { t: number; label: string };

const CHAPTERS: Record<string, Chapter[]> = {
  tr: [
    { t: 0, label: "İmplant" },
    { t: 3, label: "Geçici köprü" },
    { t: 6, label: "Kaynaşma" },
    { t: 9, label: "Kalıcı köprü" },
    { t: 15, label: "Dayanak" },
    { t: 18, label: "Kontrol" },
  ],
  en: [
    { t: 0, label: "Implant" },
    { t: 3, label: "Temporary bridge" },
    { t: 6, label: "Healing" },
    { t: 9, label: "Final bridge" },
    { t: 15, label: "Abutment" },
    { t: 18, label: "Follow-up" },
  ],
  ar: [
    { t: 0, label: "الزرعة" },
    { t: 3, label: "جسر مؤقت" },
    { t: 6, label: "الالتئام" },
    { t: 9, label: "جسر دائم" },
    { t: 15, label: "الدعامة" },
    { t: 18, label: "المتابعة" },
  ],
  ru: [
    { t: 0, label: "Имплант" },
    { t: 3, label: "Временный мост" },
    { t: 6, label: "Приживление" },
    { t: 9, label: "Постоянный мост" },
    { t: 15, label: "Абатмент" },
    { t: 18, label: "Контроль" },
  ],
};

/** Framed, auto-playing 3D treatment animation with chapter chips. */
export function TreatmentShowcase({
  locale,
  onView,
}: {
  locale: string;
  onView?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const chapters = CHAPTERS[locale] ?? CHAPTERS.en!;
  const [active, setActive] = useState(0);
  const [reported, setReported] = useState(false);

  const onTime = () => {
    const v = ref.current;
    if (!v) return;
    let idx = 0;
    chapters.forEach((c, i) => {
      if (v.currentTime >= c.t - 0.05) idx = i;
    });
    setActive(idx);
  };

  const seek = (i: number) => {
    const v = ref.current;
    const c = chapters[i];
    if (!v || !c) return;
    v.currentTime = c.t;
    void v.play();
    setActive(i);
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-[28px] bg-gradient-to-b from-white/20 to-white/5 p-[1.5px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
        <div className="relative overflow-hidden rounded-[27px] bg-[#050d1c]">
          <video
            ref={ref}
            src="/sim/tedavi-3d.mp4"
            poster="/sim/tedavi-3d.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onTimeUpdate={onTime}
            onPlay={() => {
              if (!reported) {
                setReported(true);
                onView?.();
              }
            }}
            className="block aspect-[3/2] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
            <div
              className="h-full bg-[#F28C38] transition-[width] duration-300"
              style={{ width: `${((active + 1) / chapters.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {chapters.map((c, i) => (
          <button
            key={c.t}
            type="button"
            onClick={() => seek(i)}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
              i === active
                ? "border-[#F28C38] bg-[#F28C38] text-[#0B1F3F]"
                : "border-white/20 text-white/70 hover:border-white/50 hover:text-white"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
