"use client";

import { useEffect, useRef, useState } from "react";

import { useTypewriter } from "./use-typewriter";

export type GlassWord = { text: string; lang: string; dir: "ltr" | "rtl" };

type Props = {
  words: readonly GlassWord[];
  className?: string;
  paused?: boolean;
  onWordChange?: (index: number) => void;
};

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * WODI-style greeting: each word is typed in frosted liquid-glass lettering,
 * held, erased, then the next language cycles in.
 */
export function LiquidGlassTypewriter({
  words,
  className,
  paused = false,
  onWordChange,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const { text, word, phase } = useTypewriter(
    words.map((w) => w.text),
    { instant: reduceMotion, enabled: visible && !paused }
  );
  const current = words[word];

  useEffect(() => {
    onWordChange?.(word);
  }, [word, onWordChange]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting))
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cx("relative flex items-center justify-center", className)}
    >
      <span className="sr-only">{words.map((w) => w.text).join(" · ")}</span>
      <span
        aria-hidden
        lang={current?.lang}
        dir={current?.dir}
        data-testid="glass-greeting"
        data-word={word}
        data-phase={phase}
        className={cx(
          "setup-title inline-flex min-h-[1.2em] items-center whitespace-nowrap leading-[1.15]",
          current?.dir === "rtl"
            ? "font-semibold tracking-normal"
            : "font-semibold tracking-[-0.045em]"
        )}
      >
        {text}
        <span className="setup-glass-caret ms-[0.06em] inline-block h-[0.82em] w-[0.06em] rounded-full" />
      </span>
    </div>
  );
}
