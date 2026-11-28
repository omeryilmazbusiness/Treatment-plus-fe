"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Palette as PaletteIcon,
  Tags,
  type LucideIcon,
} from "lucide-react";

import type { ClinicSettings, Locale } from "@/modules/clinic/domain/clinic";
import {
  buildSetupOverview,
  initialStep,
  isStepLocked,
  neighborStep,
  needsSetup,
  SETUP_STEPS,
  type SetupOverview,
  type SetupStepKey,
} from "@/modules/clinic/domain/setup";
import { Mark } from "@/ui/mark";

import { deferSetupAction, type SetupCatalog } from "./actions";
import {
  LiquidGlassTypewriter,
  type GlassWord,
} from "./liquid-glass-typewriter";
import { AppIcon, GlassGroup, PillButton, StepHero } from "./setup-glass";
import {
  ClinicStep,
  PricesStep,
  PrefsStep,
} from "./steps";

type Greeting = GlassWord & {
  locale: Locale;
  cta: string;
  hint: string;
  label: string;
};

/** Her dil kendi yazısıyla döner; tıklanan / ekrandaki dil seçilir (WODI pattern). */
const GREETINGS: readonly Greeting[] = [
  {
    text: "Hoş geldiniz",
    lang: "tr",
    dir: "ltr",
    locale: "tr",
    cta: "Devam et",
    hint: "Türkçe olarak kur",
    label: "Türkçe",
  },
  {
    text: "Welcome",
    lang: "en",
    dir: "ltr",
    locale: "en",
    cta: "Continue",
    hint: "Set up in English",
    label: "English",
  },
  {
    text: "أهلاً وسهلاً",
    lang: "ar",
    dir: "rtl",
    locale: "ar",
    cta: "متابعة",
    hint: "إعداد بالعربية",
    label: "العربية",
  },
  {
    text: "Добро пожаловать",
    lang: "ru",
    dir: "ltr",
    locale: "ru",
    cta: "Продолжить",
    hint: "Настроить на русском",
    label: "Русский",
  },
];

const FADE_OUT_MS = 480;

const STEP_META: Record<SetupStepKey, { icon: LucideIcon; label: string }> = {
  clinic: { icon: Building2, label: "Klinik" },
  prefs: { icon: PaletteIcon, label: "Tercihler" },
  prices: { icon: Tags, label: "Fiyatlar" },
};

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="setup-night relative isolate min-h-dvh text-white">
      <div aria-hidden className="setup-aurora fixed inset-0 -z-10" />
      {children}
    </div>
  );
}

export function SetupScreen({
  settings: initialSettings,
  catalog: initialCatalog,
}: {
  settings: ClinicSettings;
  catalog: SetupCatalog;
}) {
  // Her /setup ziyaretinde dil seçiminden başla.
  const [intro, setIntro] = useState(true);
  const [locale, setLocale] = useState<Locale>(initialSettings.locale);

  return (
    <Frame>
      {intro ? (
        <Intro
          clinicName={initialSettings.name}
          locale={locale}
          onLocale={setLocale}
          onDone={() => {
            window.scrollTo({ top: 0 });
            setIntro(false);
          }}
        />
      ) : (
        <div className="animate-setup-stage-in">
          <Flow
            initialSettings={initialSettings}
            initialCatalog={initialCatalog}
            locale={locale}
          />
        </div>
      )}
    </Frame>
  );
}

/* ── Karşılama (WODI dil typewriter) ──────────────────────────────────── */

function Intro({
  clinicName,
  onLocale,
  onDone,
}: {
  clinicName: string;
  locale: Locale;
  onLocale: (l: Locale) => void;
  onDone: () => void;
}) {
  const [word, setWord] = useState(0);
  const [holding, setHolding] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const onWordChange = useCallback((index: number) => setWord(index), []);
  const current = GREETINGS[word] ?? GREETINGS[0]!;

  function proceed(nextLocale: Locale = current.locale) {
    if (leaving) return;
    onLocale(nextLocale);
    setLeaving(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onDone, still ? 0 : FADE_OUT_MS);
  }

  return (
    <div
      data-testid="setup-intro"
      data-leaving={leaving || undefined}
      className={cx(
        "transition-[opacity,filter,transform] duration-500 ease-out motion-reduce:transition-opacity",
        leaving && "pointer-events-none scale-[1.03] opacity-0 blur-md"
      )}
    >
      <section className="relative z-10 mx-auto flex min-h-[42dvh] max-w-3xl flex-col items-center justify-end px-6 pb-6 pt-16 text-center sm:min-h-[38dvh]">
        <span className="setup-glass mb-6 inline-flex size-14 items-center justify-center rounded-[18px] sm:size-16 sm:rounded-[20px]">
          <Mark light className="size-8 sm:size-9" />
        </span>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/55 sm:text-[13px]">
          Treatment Plus
        </p>
        <h1 className="setup-title mt-3 text-balance text-[28px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[40px]">
          {clinicName ? clinicName : "Klinik kurulumu"}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-[14px] leading-relaxed text-white/55 sm:text-[16px]">
          Dil seçin — yazı her dilde sırayla yazılır. Ekrandaki dile veya
          dil adına tıklayınca o dilde devam ederiz.
        </p>
      </section>

      <section
        aria-label={GREETINGS.map((g) => g.hint).join(" / ")}
        className="relative z-20 flex min-h-[58dvh] flex-col items-center justify-center gap-12 overflow-hidden px-6 pb-20 pt-4 text-center sm:gap-14"
        data-testid="setup-language"
      >
        <button
          type="button"
          onClick={() => proceed(current.locale)}
          className="cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70"
          aria-label={current.hint}
          data-testid="setup-lang-typewriter"
        >
          <LiquidGlassTypewriter
            words={GREETINGS}
            paused={holding || leaving}
            onWordChange={onWordChange}
            className="text-[clamp(48px,11vw,140px)]"
          />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-7">
          {GREETINGS.map((g, i) => {
            const active = i === word;
            return (
              <button
                key={g.locale}
                type="button"
                lang={g.lang}
                dir={g.dir}
                onClick={() => proceed(g.locale)}
                onPointerEnter={() => setHolding(true)}
                onPointerLeave={() => setHolding(false)}
                className={cx(
                  "cursor-pointer bg-transparent px-0.5 py-1 text-[14px] font-semibold tracking-[-0.01em] transition duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                  active
                    ? "text-white"
                    : "text-white/40 hover:text-white/75"
                )}
                data-testid={`setup-lang-${g.locale}`}
                aria-current={active ? "true" : undefined}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            lang={current.lang}
            dir={current.dir}
            onClick={() => proceed(current.locale)}
            onPointerEnter={() => setHolding(true)}
            onPointerLeave={() => setHolding(false)}
            onFocus={() => setHolding(true)}
            onBlur={() => setHolding(false)}
            disabled={leaving}
            aria-label={current.hint}
            aria-busy={leaving || undefined}
            data-testid="setup-continue"
            data-lang={current.lang}
            className={cx(
              "group relative flex h-14 min-w-[220px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/20 bg-white/[0.12] px-8 text-[17px] font-semibold tracking-[-0.01em] text-white backdrop-blur-2xl transition-all duration-300",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_24px_48px_-24px_rgba(56,189,248,0.55)]",
              "hover:border-white/35 hover:bg-white/[0.18] active:scale-[0.97] disabled:opacity-70",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
            )}
          >
            <span
              key={current.lang}
              className="animate-setup-lang-in flex items-center gap-2.5"
            >
              {current.cta}
              {leaving ? (
                <span
                  aria-hidden
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent motion-reduce:animate-none"
                />
              ) : (
                <ArrowRight
                  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden
                />
              )}
            </span>
          </button>
          <p
            key={current.lang}
            lang={current.lang}
            dir={current.dir}
            className="animate-setup-lang-in text-[13px] font-medium text-white/50"
            aria-hidden
          >
            {current.hint}
          </p>
        </div>
      </section>
    </div>
  );
}

/* ── Adım dock'u ──────────────────────────────────────────────────────── */

function StepDock({
  overview,
  active,
  onSelect,
}: {
  overview: SetupOverview;
  active: SetupStepKey | null;
  onSelect: (key: SetupStepKey) => void;
}) {
  const count = overview.steps.length;
  const activeIndex = active
    ? Math.max(0, overview.steps.findIndex((s) => s.key === active))
    : count - 1;
  // Çizgi daire merkezleri arasında; aktif (veya tamam) adıma kadar dolar.
  const fill = count > 1 ? activeIndex / (count - 1) : 0;
  // n sütunda ilk/son daire merkezleri: 50/n % … 100−50/n %
  const railInset = `${50 / Math.max(count, 1)}%`;

  return (
    <nav aria-label="Kurulum adımları" className="relative mx-auto w-full max-w-[520px]">
      <div
        aria-hidden
        className="absolute top-[22px] h-[2px] overflow-hidden rounded-full bg-white/[0.12]"
        style={{ left: railInset, right: railInset }}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-300 via-white to-violet-200 transition-[width] duration-700 ease-out"
          style={{ width: `${fill * 100}%` }}
        />
      </div>
      <ol
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {overview.steps.map((step, i) => {
          const meta = STEP_META[step.key];
          const Icon = meta.icon;
          const isActive = step.key === active;
          const disabled = isStepLocked(overview, step.key);
          return (
            <li key={step.key} className="flex justify-center">
              <button
                type="button"
                onClick={() => onSelect(step.key)}
                disabled={disabled}
                aria-current={isActive ? "step" : undefined}
                data-testid={`setup-dock-${step.key}`}
                className="group flex cursor-pointer flex-col items-center gap-2 transition active:scale-95 disabled:cursor-not-allowed"
              >
                <span
                  className={cx(
                    "relative flex h-11 w-11 items-center justify-center rounded-full transition duration-300",
                    step.status === "done"
                      ? "bg-white text-zinc-950 shadow-[0_8px_18px_-10px_rgba(15,23,42,0.8)]"
                      : "bg-[#151a31] text-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_0_0.5px_rgba(255,255,255,0.16)]",
                    isActive && "ring-[3px] ring-sky-300/55 ring-offset-0"
                  )}
                >
                  {step.status === "done" ? (
                    <Check className="h-[18px] w-[18px]" strokeWidth={2.5} />
                  ) : (
                    <Icon
                      className={cx("h-[18px] w-[18px]", isActive && "text-white")}
                      strokeWidth={1.9}
                    />
                  )}
                </span>
                <span className="flex flex-col items-center leading-tight">
                  <span className="text-[10px] font-medium tabular-nums text-white/40">
                    {i + 1}
                  </span>
                  <span
                    className={cx(
                      "text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-300",
                      isActive ? "text-white" : "text-white/55"
                    )}
                  >
                    {meta.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ── Akış ─────────────────────────────────────────────────────────────── */

function Flow({
  initialSettings,
  initialCatalog,
  locale,
}: {
  initialSettings: ClinicSettings;
  initialCatalog: SetupCatalog;
  locale: Locale;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [prefsConfirmed, setPrefsConfirmed] = useState(
    !needsSetup(initialSettings, initialCatalog.treatments.length)
  );
  const [leaving, setLeaving] = useState(false);

  const overview = useMemo(
    () =>
      buildSetupOverview(settings, {
        treatmentCount: catalog.treatments.length,
        prefsConfirmed,
      }),
    [settings, catalog.treatments.length, prefsConfirmed]
  );

  // Katalog hiç yoksa klinik yeni kurulmuş demektir: bilgileri baştan gözden geçirtelim.
  const [step, setStep] = useState<SetupStepKey | null>(() =>
    initialCatalog.treatments.length === 0 ? SETUP_STEPS[0] : initialStep(overview)
  );

  const back = step ? neighborStep(overview, step, -1) : null;
  const goBack = back ? () => setStep(back) : null;
  const position = step ? SETUP_STEPS.indexOf(step) + 1 : SETUP_STEPS.length;

  function advance(from: SetupStepKey) {
    setStep(neighborStep(overview, from, 1));
  }

  async function later() {
    setLeaving(true);
    if (!overview.completed) await deferSetupAction();
    // Tam yükleme: istemci yönlendirme önbelleği /app'in eski "/setup'a git" yanıtını tutabilir.
    window.location.replace("/app");
  }

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <span className="inline-flex items-center gap-2.5 text-[14px] font-semibold tracking-tight text-white/90">
          <Mark light className="size-6" />
          Treatment+
        </span>
        <PillButton
          variant="glass"
          className="h-10 px-4 text-[13px]"
          onClick={() => void later()}
          disabled={leaving}
          data-testid="setup-later"
        >
          {overview.completed ? "Panele Git" : "Daha Sonra"}
        </PillButton>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <div className="mb-8 space-y-2 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/55">
            {step ? `Adım ${position} / ${overview.totalSteps}` : "Kurulum tamamlandı"}
          </p>
          <h1 className="setup-title text-[34px] font-semibold leading-[1.15] tracking-[-0.035em] sm:text-[44px]">
            Klinik Kurulumu
          </h1>
        </div>

        <StepDock overview={overview} active={step} onSelect={setStep} />

        <section
          key={step ?? "done"}
          className="setup-glass animate-setup-card-in mt-10 w-full max-w-[600px] rounded-[32px] p-5 sm:p-8"
          data-testid={`setup-card-${step ?? "done"}`}
        >
          {step === "clinic" ? (
            <ClinicStep
              settings={settings}
              locale={locale}
              onBack={goBack}
              onSaved={(next) => {
                setSettings(next);
                advance("clinic");
              }}
            />
          ) : step === "prefs" ? (
            <PrefsStep
              settings={settings}
              onBack={goBack}
              onSaved={(next) => {
                setSettings(next);
                setPrefsConfirmed(true);
                advance("prefs");
              }}
            />
          ) : step === "prices" ? (
            <PricesStep
              catalog={catalog}
              currency={settings.currency}
              onBack={goBack}
              onCatalog={setCatalog}
              onDone={(next) => {
                setCatalog(next);
                setPrefsConfirmed(true);
                setStep(null);
              }}
            />
          ) : (
            <Done overview={overview} onEdit={setStep} onFinish={() => void later()} />
          )}
        </section>
      </main>
    </>
  );
}

/* ── Özet ─────────────────────────────────────────────────────────────── */

function Done({
  overview,
  onEdit,
  onFinish,
}: {
  overview: SetupOverview;
  onEdit: (step: SetupStepKey) => void;
  onFinish: () => void;
}) {
  return (
    <div className="space-y-6">
      <StepHero
        icon={Check}
        tint="done"
        title="Kliniğiniz hazır"
        subtitle="Artık hasta ekleyip tedavi planı hazırlayabilirsiniz. Ayarları istediğiniz zaman değiştirebilirsiniz."
      />
      <GlassGroup title="Özet">
        {overview.steps.map((step) => {
          const meta = STEP_META[step.key];
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onEdit(step.key)}
              data-testid={`setup-summary-${step.key}`}
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-white/[0.08]"
            >
              <AppIcon icon={meta.icon} tint={step.key} size="sm" />
              <span className="min-w-0 flex-1 text-[14px] font-semibold text-white">
                {meta.label}
              </span>
              <span
                className={cx(
                  "text-[12px] font-medium",
                  step.status === "done" ? "text-emerald-300" : "text-white/40"
                )}
              >
                {step.status === "done" ? "Tamam" : "Bekliyor"}
              </span>
              <ChevronRight className="h-4 w-4 text-white/30" />
            </button>
          );
        })}
      </GlassGroup>
      <PillButton className="w-full" onClick={onFinish} data-testid="setup-go-dashboard">
        Panele Git
      </PillButton>
    </div>
  );
}
