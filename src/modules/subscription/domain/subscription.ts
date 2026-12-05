export const Tier = {
  CLASSIC: "classic",
  ULTIMATE: "ultimate",
  ENTERPRISE: "enterprise",
} as const;

export const PLAN_ID_FREE_ZERO = "free_zero";
export const PLAN_ID_FREE_TRIAL = "free_trial";

export function isFreeStarterPlan(planId: string): boolean {
  return planId === PLAN_ID_FREE_ZERO || planId === PLAN_ID_FREE_TRIAL;
}

export type Tier = (typeof Tier)[keyof typeof Tier];

export type BillingInterval = "month" | "year";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "paused";

/** -1 = sınırsız (backend sözleşmesi). */
export const UNLIMITED = -1;

/** Yükseltme kampanyası: Classic → Ultimate indirim yüzdesi. */
export const UPGRADE_DISCOUNT_PERCENT = 45;

/** Ek PDF paketleri: her ay satın alınır, tüm paketlerde geçerlidir (USD, cent). */
export type ExtraPdfPack = {
  pdfs: number;
  /** Liste fiyatı (cent). */
  listPriceMinor: number;
  /** Kampanya indirim yüzdesi. */
  discountPercent: number;
  currency: string;
};

export const EXTRA_PDF_PACKS: readonly ExtraPdfPack[] = [
  // %25 → $10 (liste $13,33); %50 → $20 (liste $40)
  { pdfs: 10, listPriceMinor: 1333, discountPercent: 25, currency: "USD" },
  { pdfs: 25, listPriceMinor: 4000, discountPercent: 50, currency: "USD" },
];

export type CreditAddonPackId = string;

/** Tek seferlik aylık ek kredi paketleri (tüm paketler için sabit fiyatlı, USD cent). */
export type CreditAddonPack = {
  id: CreditAddonPackId;
  credits: number;
  label: string;
  description: string;
  priceMinor: number;
  currency: string;
  popular?: boolean;
  sortOrder?: number;
  isActive?: boolean;
};

export const CREDIT_ADDON_PACKS: readonly CreditAddonPack[] = [
  {
    id: "addon_10",
    credits: 10,
    label: "+10 Ek Kredi",
    description: "Yoğun haftalar için hızlı tek seferlik kredi takviyesi.",
    priceMinor: 3000,
    currency: "USD",
  },
  {
    id: "addon_30",
    credits: 30,
    label: "+30 Ek Kredi",
    description: "Aylık artışlar için en çok tercih edilen ek kredi paketi.",
    priceMinor: 6000,
    currency: "USD",
    popular: true,
  },
  {
    id: "addon_60",
    credits: 60,
    label: "+60 Ek Kredi",
    description: "Yüksek hacimli dönemler için en avantajlı birim maliyet.",
    priceMinor: 9000,
    currency: "USD",
  },
];

export function findCreditAddonPack(packId: string): CreditAddonPack | undefined {
  return CREDIT_ADDON_PACKS.find((p) => p.id === packId);
}

export type ExtraWebPack = {
  count: number;
  /** Liste fiyatı (cent). */
  listPriceMinor: number;
  /** Kampanya indirim yüzdesi. */
  discountPercent: number;
  currency: string;
};

export const EXTRA_WEB_PACKS: readonly ExtraWebPack[] = [
  // %25 → $15 (liste $20); %50 → $30 (liste $60)
  { count: 10, listPriceMinor: 2000, discountPercent: 25, currency: "USD" },
  { count: 25, listPriceMinor: 6000, discountPercent: 50, currency: "USD" },
];

export function extraPackPriceMinor(pack: Pick<ExtraPdfPack, "listPriceMinor" | "discountPercent">): number {
  return Math.round((pack.listPriceMinor * (100 - pack.discountPercent)) / 100);
}

export function findExtraPdfPack(pdfs: number): ExtraPdfPack | undefined {
  return EXTRA_PDF_PACKS.find((p) => p.pdfs === pdfs);
}

export function findExtraWebPack(count: number): ExtraWebPack | undefined {
  return EXTRA_WEB_PACKS.find((p) => p.count === count);
}

export type PlanCatalogItem = {
  id: string;
  tier: Tier;
  name: string;
  description: string;
  interval: BillingInterval;
  /** Küçük para birimi (cent). */
  priceMinor: number;
  currency: string;
  quota: number;
  webQuota: number;
  has3dViz: boolean;
  hasPatientPortal: boolean;
  hasTelemetry: boolean;
  hasDigitalSignature: boolean;
  hasOnboardingSession: boolean;
  features: string[];
  isActive: boolean;
};

export type Subscription = {
  planId: string;
  planName?: string;
  tier: Tier;
  status: SubscriptionStatus;
  interval: BillingInterval;
  periodEnd: string;
  daysRemaining: number;
  cancelAtPeriodEnd: boolean;
  plansUsed: number;
  quota: number;
  baseQuota?: number;
  bonusQuota?: number;
  remaining: number;
  webUsed: number;
  webQuota: number;
  webRemaining: number;
  /** Aylık PDF hakkı penceresinin bitişi (ISO). */
  usagePeriodEnd: string;
  usageDaysRemaining: number;
  priceMinor: number;
  currency: string;
  has3dViz?: boolean;
  hasPatientPortal?: boolean;
};

export type UpgradeOffer = {
  target: PlanCatalogItem;
  discountPercent: number;
  /** İndirimli tutar (cent). */
  discountedMinor: number;
};

export function isUnlimited(quota: number): boolean {
  return quota < 0;
}

/** Communication (classic) dışındaki katmanlar "profesyonel" sayılır. */
export function isProfessionalTier(tier: Tier): boolean {
  return tier !== Tier.CLASSIC;
}

export function tierLabel(tier: Tier): string {
  switch (tier) {
    case Tier.CLASSIC:
      return "Communication";
    case Tier.ULTIMATE:
      return "Professional";
    case Tier.ENTERPRISE:
      return "Enterprise";
  }
}

export function subscriptionDisplayName(
  sub: Pick<Subscription, "planId" | "tier" | "planName">
): string {
  if (sub.planId === PLAN_ID_FREE_ZERO || sub.planId === PLAN_ID_FREE_TRIAL) {
    return "Paket Seçili Değil";
  }
  const customName = sub.planName?.trim();
  if (customName) {
    return customName;
  }
  switch (sub.tier) {
    case Tier.CLASSIC:
      return "Communication Paket";
    case Tier.ULTIMATE:
      return "Professional Paket";
    case Tier.ENTERPRISE:
      return "Enterprise Paket";
  }
}

/** Paket vitrin metni: Communication 30 / Professional 60 PDF aylık. */
export function tierPdfAllowanceLabel(tier: Tier): string {
  switch (tier) {
    case Tier.CLASSIC:
      return "30 PDF / ay";
    case Tier.ULTIMATE:
    case Tier.ENTERPRISE:
      return "60 PDF / ay";
  }
}

export function tierWebAllowanceLabel(tier: Tier): string | null {
  switch (tier) {
    case Tier.CLASSIC:
      return null;
    case Tier.ULTIMATE:
      return "20 Web";
    case Tier.ENTERPRISE:
      return "Sınırsız Web";
  }
}

/** Kart başlığı için tek satır, tekrarsız özet (ör. "60 PDF · 20 Web / ay"). */
export function tierSummaryAllowanceLabel(tier: Tier): string {
  switch (tier) {
    case Tier.CLASSIC:
      return "30 PDF / ay";
    case Tier.ULTIMATE:
      return "60 PDF · 20 Web / ay";
    case Tier.ENTERPRISE:
      return "Sınırsız PDF & Web";
  }
}

/** Yükseltme kartı / katalog için kısa vitrin (kota yerine). */
export function catalogPdfAllowanceLabel(tier: Tier): string {
  return tierPdfAllowanceLabel(tier);
}

export function intervalLabel(interval: BillingInterval): string {
  return interval === "year" ? "Yıllık" : "Aylık";
}

export function isSubscriptionExpired(
  sub: Pick<Subscription, "periodEnd">,
  nowMs: number = Date.now()
): boolean {
  if (!sub.periodEnd) return false;
  const endMs = Date.parse(sub.periodEnd);
  if (Number.isNaN(endMs)) return false;
  return endMs <= nowMs;
}

export function isSubscriptionActive(
  sub: Pick<Subscription, "status" | "periodEnd">,
  nowMs: number = Date.now()
): boolean {
  if (sub.status !== "active" && sub.status !== "trialing") {
    return false;
  }
  return !isSubscriptionExpired(sub, nowMs);
}

export function statusLabel(status: SubscriptionStatus): string {
  switch (status) {
    case "active":
      return "Aktif";
    case "trialing":
      return "Deneme";
    case "past_due":
      return "Ödeme Gecikti";
    case "canceled":
      return "İptal Edildi";
    case "paused":
      return "Duraklatıldı";
  }
}

export type UsageLevel = "ok" | "warn" | "full";

export type Usage = {
  used: number;
  quota: number;
  remaining: number;
  unlimited: boolean;
  /** 0..1; sınırsızda 0. */
  ratio: number;
  level: UsageLevel;
};

export function usageOf(sub: Pick<Subscription, "plansUsed" | "quota">): Usage {
  const unlimited = isUnlimited(sub.quota);
  if (unlimited) {
    return {
      used: sub.plansUsed,
      quota: UNLIMITED,
      remaining: UNLIMITED,
      unlimited: true,
      ratio: 0,
      level: "ok",
    };
  }
  const remaining = Math.max(0, sub.quota - sub.plansUsed);
  const ratio = sub.quota > 0 ? Math.min(1, sub.plansUsed / sub.quota) : 1;
  const level: UsageLevel = remaining === 0 ? "full" : ratio >= 0.8 ? "warn" : "ok";
  return { used: sub.plansUsed, quota: sub.quota, remaining, unlimited: false, ratio, level };
}

export function webUsageOf(sub: Pick<Subscription, "webUsed" | "webQuota">): Usage {
  const unlimited = isUnlimited(sub.webQuota);
  if (unlimited) {
    return {
      used: sub.webUsed,
      quota: UNLIMITED,
      remaining: UNLIMITED,
      unlimited: true,
      ratio: 0,
      level: "ok",
    };
  }
  const remaining = Math.max(0, sub.webQuota - sub.webUsed);
  const ratio = sub.webQuota > 0 ? Math.min(1, sub.webUsed / sub.webQuota) : 1;
  const level: UsageLevel = remaining === 0 ? "full" : ratio >= 0.8 ? "warn" : "ok";
  return { used: sub.webUsed, quota: sub.webQuota, remaining, unlimited: false, ratio, level };
}

export function discountedPrice(priceMinor: number, percent: number): number {
  const p = Math.min(100, Math.max(0, percent));
  return Math.round((priceMinor * (100 - p)) / 100);
}

/** Yükseltme için en uygun hedef: yıllık Ultimate, yoksa en ucuz Ultimate+. */
export function pickUpgradeTarget(plans: PlanCatalogItem[]): PlanCatalogItem | null {
  const pro = plans.filter((p) => isProfessionalTier(p.tier));
  return (
    pro.find((p) => p.tier === Tier.ULTIMATE && p.interval === "year") ??
    [...pro].sort((a, b) => a.priceMinor - b.priceMinor)[0] ??
    null
  );
}
