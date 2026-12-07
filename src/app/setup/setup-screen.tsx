"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Globe,
  Palette as PaletteIcon,
  type LucideIcon,
} from "lucide-react";

import type { ClinicSettings, Locale } from "@/modules/clinic/domain/clinic";
import {
  buildSetupOverview,
  isPlaceholderClinicName,
  isStepLocked,
  neighborStep,
  needsSetup,
  SETUP_STEPS,
  type SetupOverview,
  type SetupStepKey,
} from "@/modules/clinic/domain/setup";
import { AUTH_DICT } from "@/ui/i18n/dictionaries/auth";
import { PanelDocumentLocale, useUiLocale } from "@/ui/i18n/locale-provider";
import { PanelLanguageSwitcher } from "@/ui/i18n/panel-language-switcher";
import { Mark } from "@/ui/mark";

import { deferSetupAction, type SetupCatalog } from "./actions";
import type { GlassWord } from "./liquid-glass-typewriter";
import { AppIcon, GlassGroup, PillButton, StepHero } from "./setup-glass";
import {
  ClinicStep,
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

const STEP_META: Record<SetupStepKey, { icon: LucideIcon; label: string }> = {
  language: { icon: Globe, label: "Dil" },
  clinic: { icon: Building2, label: "Klinik" },
  prefs: { icon: PaletteIcon, label: "Tercihler" },
};

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="setup-night relative isolate min-h-dvh text-white">
      <PanelDocumentLocale />
      <div className="fixed top-4 right-4 z-50">
        <PanelLanguageSwitcher tone="dark" />
      </div>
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
  return (
    <Frame>
      <div className="animate-setup-stage-in">
        <Flow
          initialSettings={initialSettings}
          initialCatalog={initialCatalog}
        />
      </div>
    </Frame>
  );
}

/* ── Adım 1: Dil Seçimi ───────────────────────────────────────────────── */

function LanguageStep({
  clinicName,
  locale,
  onSelect,
  onNext,
}: {
  clinicName: string;
  locale: Locale;
  onSelect: (l: Locale) => void;
  onNext: () => void;
}) {
  const { setLocale: setUiLocale } = useUiLocale();
  const current =
    GREETINGS.find((g) => g.locale === locale) ?? GREETINGS[0]!;
  const setupDict = AUTH_DICT[locale].setup;

  return (
    <div className="space-y-6" data-testid="setup-language">
      <div className="text-center">
        <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          {current.text}
          {clinicName && !isPlaceholderClinicName(clinicName) ? `, ${clinicName}` : ""}
        </h2>
        <p className="mt-1.5 text-sm text-white/55">
          {setupDict.languageSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {GREETINGS.map((g) => {
          const active = g.locale === locale;
          return (
            <button
              key={g.locale}
              type="button"
              lang={g.lang}
              dir={g.dir}
              onClick={() => {
                onSelect(g.locale);
                setUiLocale(g.locale);
              }}
              data-testid={`setup-lang-${g.locale}`}
              aria-pressed={active}
              className={cx(
                "flex cursor-pointer items-center justify-between rounded-2xl border px-3 py-3.5 text-sm font-semibold transition sm:px-4",
                active
                  ? "border-white/40 bg-white/15 text-white shadow-sm"
                  : "border-white/10 bg-white/[0.04] text-white/65 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              )}
            >
              <span>{g.label}</span>
              {active && (
                <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0b1f4d]">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <PillButton
        type="button"
        className="w-full"
        onClick={onNext}
        data-testid="setup-continue"
        data-lang={current.lang}
      >
        <span>{current.cta}</span>
        <ArrowRight className="size-4" strokeWidth={2.4} aria-hidden />
      </PillButton>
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
}: {
  initialSettings: ClinicSettings;
  initialCatalog: SetupCatalog;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [locale, setLocale] = useState<Locale>(initialSettings.locale || "tr");
  const [languageConfirmed, setLanguageConfirmed] = useState(false);
  const [prefsConfirmed, setPrefsConfirmed] = useState(
    !needsSetup(initialSettings, initialCatalog.treatments.length)
  );
  const [leaving, setLeaving] = useState(false);

  const overview = useMemo(
    () =>
      buildSetupOverview(settings, {
        treatmentCount: initialCatalog.treatments.length,
        prefsConfirmed,
        languageConfirmed,
      }),
    [settings, initialCatalog.treatments.length, prefsConfirmed, languageConfirmed]
  );

  // Her /setup ziyaretinde 1. adım (Dil) ile başla.
  const [step, setStep] = useState<SetupStepKey | null>(SETUP_STEPS[0]);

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
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 sm:pt-7">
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
          {step === "language" ? (
            <LanguageStep
              clinicName={settings.name}
              locale={locale}
              onSelect={setLocale}
              onNext={() => {
                setLanguageConfirmed(true);
                advance("language");
              }}
            />
          ) : step === "clinic" ? (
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
                window.location.replace("/app");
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
