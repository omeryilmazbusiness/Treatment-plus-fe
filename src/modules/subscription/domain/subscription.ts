import type { Locale } from "@/shared/locale";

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

export function intervalLabel(interval: BillingInterval, locale: Locale = "tr"): string {
  switch (locale) {
    case "en":
      return interval === "year" ? "Yearly" : "Monthly";
    case "ru":
      return interval === "year" ? "Ежегодно" : "Ежемесячно";
    case "ar":
      return interval === "year" ? "سنوي" : "شهري";
    default:
      return interval === "year" ? "Yıllık" : "Aylık";
  }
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

export function statusLabel(status: SubscriptionStatus, locale: Locale = "tr"): string {
  const labels: Record<Locale, Record<SubscriptionStatus, string>> = {
    tr: {
      active: "Aktif",
      trialing: "Deneme",
      past_due: "Ödeme Gecikti",
      canceled: "İptal Edildi",
      paused: "Duraklatıldı",
    },
    en: {
      active: "Active",
      trialing: "Trial",
      past_due: "Past Due",
      canceled: "Canceled",
      paused: "Paused",
    },
    ru: {
      active: "Активна",
      trialing: "Пробный",
      past_due: "Просрочен",
      canceled: "Отменена",
      paused: "Приостановлена",
    },
    ar: {
      active: "نشط",
      trialing: "تجريبي",
      past_due: "متأخر الدفع",
      canceled: "ملغي",
      paused: "متوقف مؤقتاً",
    },
  };
  return labels[locale]?.[status] ?? labels.tr[status];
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

/** Localizes built-in subscription plan names, descriptions, and feature bullets on the client. */
export function localizePlanCatalogItem(plan: PlanCatalogItem, locale: Locale): PlanCatalogItem {
  const quota = plan.quota > 0 ? plan.quota : 0;
  switch (plan.id) {
    case "classic_monthly":
    case "classic_yearly": {
      const yearly = plan.id === "classic_yearly";
      const copy: Record<Locale, { name: string; description: string; features: string[] }> = {
        tr: {
          name: yearly ? "Communication (Yıllık)" : "Communication (Aylık)",
          description: `Kurumsal PDF tedavi planları ve 3D simülasyon. Aylık ${quota} kredi.`,
          features: [
            `Aylık ${quota}+ PDF tedavi planı`,
            "Premium PDF Sunumu",
            "Klinik Markası ve Hekim Özgeçmişi",
            "Klinik Bulgular ve Odontogram",
            "Maliyet ve İşlem Tabloları",
            "Aylık ek kredi paketleri",
          ],
        },
        en: {
          name: yearly ? "Communication (Yearly)" : "Communication (Monthly)",
          description: `Corporate PDF treatment plans and 3D simulation. ${quota} credits per month.`,
          features: [
            `${quota}+ PDFs per month`,
            "Premium PDF Presentation",
            "Clinic Brand & Doctor Bio",
            "Clinical Findings & Odontogram",
            "Cost & Procedure Tables",
            "Extra PDF packs available monthly",
          ],
        },
        ru: {
          name: yearly ? "Communication (Ежегодно)" : "Communication (Ежемесячно)",
          description: `Корпоративные PDF-планы лечения и 3D-симуляция. ${quota} кредитов в месяц.`,
          features: [
            `${quota}+ PDF-планов в месяц`,
            "Премиальная PDF-презентация",
            "Брендинг клиники и профиль врача",
            "Клинические данные и одонтограмма",
            "Таблицы процедур и стоимости",
            "Доступны дополнительные пакеты кредитов",
          ],
        },
        ar: {
          name: yearly ? "Communication (سنوي)" : "Communication (شهري)",
          description: `خطط علاج PDF احترافية ومحاكاة ثلاثية الأبعاد. ${quota} رصيد شهرياً.`,
          features: [
            `${quota}+ خطة PDF شهرياً`,
            "عرض PDF احترافي",
            "هوية العيادة والسيرة الذاتية للطبيب",
            "النتائج السريرية ومخطط الأسنان",
            "جداول الإجراءات والتكاليف",
            "باقات رصيد إضافية متاحة شهرياً",
          ],
        },
      };
      return { ...plan, ...copy[locale] };
    }
    case "ultimate_monthly": {
      const copy: Record<Locale, { name: string; description: string; features: string[] }> = {
        tr: {
          name: "Professional (Aylık)",
          description: `Kurumsal PDF, 3D simülasyon ve interaktif web sunumu. Aylık ${quota} kredi.`,
          features: [
            `Aylık ${quota}+ PDF tedavi planı`,
            "Communication paketindeki her şey",
            "İnteraktif Mobil Web Deneyimi (/p/{token})",
            "3D Dental Simülasyon Klipleri",
            "Kişiselleştirilmiş Video ve Karşılama Mektubu",
            "Öncesi ve Sonrası İnteraktif Karşılaştırma",
            "Gerçek Zamanlı Hasta Etkileşim Takibi",
            "Tek Tıkla Dijital Onay ve İmza",
            "Doğrudan WhatsApp ve Arama Merkezi",
            "Aylık ek kredi paketleri",
          ],
        },
        en: {
          name: "Professional (Monthly)",
          description: `Corporate PDF, 3D simulation, and interactive web presentation. ${quota} credits per month.`,
          features: [
            `${quota}+ PDFs per month`,
            "Everything in Communication",
            "Interactive Mobile Web Experience (/p/{token})",
            "3D Dental Simulation Clips",
            "Personalized Video & Welcome Letter",
            "Before & After Interactive Slider",
            "Real-Time Patient Engagement Telemetry",
            "One-Click Digital Acceptance & Signature",
            "Direct WhatsApp & Call Hub",
            "Extra PDF packs available monthly",
          ],
        },
        ru: {
          name: "Professional (Ежемесячно)",
          description: `Корпоративный PDF, 3D-симуляция и интерактивная веб-презентация. ${quota} кредитов в месяц.`,
          features: [
            `${quota}+ PDF-планов в месяц`,
            "Всё из тарифа Communication",
            "Интерактивный мобильный веб-портал (/p/{token})",
            "3D-клипы стоматологической симуляции",
            "Персональное видео и приветственное письмо",
            "Интерактивный слайдер «До и После»",
            "Аналитика просмотров пациента в реальном времени",
            "Цифровое подтверждение и подпись в один клик",
            "Прямая связь через WhatsApp и звонок",
            "Доступны дополнительные пакеты кредитов",
          ],
        },
        ar: {
          name: "Professional (شهري)",
          description: `ملفات PDF احترافية ومحاكاة ثلاثية الأبعاد وعرض ويب تفاعلي. ${quota} رصيد شهرياً.`,
          features: [
            `${quota}+ خطة PDF شهرياً`,
            "كل مزايا باقة Communication",
            "تجربة ويب تفاعلية للجوال (/p/{token})",
            "مقاطع محاكاة أسنان ثلاثية الأبعاد",
            "فيديو مخصص ورسالة ترحيب",
            "مقارنة تفاعلية قبل وبعد العلاج",
            "تحليلات تفاعل المريض في الوقت الفعلي",
            "موافقة وتوقيع رقمي بنقرة واحدة",
            "تواصل مباشر عبر واتساب والمكالمات",
            "باقات رصيد إضافية متاحة شهرياً",
          ],
        },
      };
      return { ...plan, ...copy[locale] };
    }
    case "ultimate_yearly": {
      const copy: Record<Locale, { name: string; description: string; features: string[] }> = {
        tr: {
          name: "Professional (Yıllık)",
          description: `Kurumsal PDF, 3D simülasyon ve interaktif web sunumu. Aylık ${quota} kredi.`,
          features: [
            "Professional Aylık paketindeki her şey",
            "2 Ay Ücretsiz",
            `Aylık ${quota}+ PDF tedavi planı`,
            "2 Saatlik Birebir Kurulum ve Eğitim Oturumu",
            "Özel Şablon ve Fiyat Listesi Kurulumu",
            "VIP Destek",
            "Aylık ek kredi paketleri",
          ],
        },
        en: {
          name: "Professional (Yearly)",
          description: `Corporate PDF, 3D simulation, and interactive web presentation. ${quota} credits per month.`,
          features: [
            "Everything in Professional Monthly",
            "2 Months Free",
            `${quota}+ PDFs per month`,
            "2-Hour Dedicated 1-on-1 Onboarding Session",
            "Custom Template & Pricing List Setup",
            "VIP Support",
            "Extra PDF packs available monthly",
          ],
        },
        ru: {
          name: "Professional (Ежегодно)",
          description: `Корпоративный PDF, 3D-симуляция и интерактивная веб-презентация. ${quota} кредитов в месяц.`,
          features: [
            "Всё из тарифа Professional (Ежемесячно)",
            "2 месяца бесплатно",
            `${quota}+ PDF-планов в месяц`,
            "2-часовая индивидуальная сессия внедрения",
            "Настройка шаблонов и прайс-листа под клинику",
            "VIP-поддержка",
            "Доступны дополнительные пакеты кредитов",
          ],
        },
        ar: {
          name: "Professional (سنوي)",
          description: `ملفات PDF احترافية ومحاكاة ثلاثية الأبعاد وعرض ويب تفاعلي. ${quota} رصيد شهرياً.`,
          features: [
            "كل مزايا باقة Professional الشهرية",
            "شهران مجاناً",
            `${quota}+ خطة PDF شهرياً`,
            "جلسة تدريب وإعداد فردية لمدة ساعتين",
            "إعداد القوالب وقائمة الأسعار الخاصة بالعيادة",
            "دعم VIP",
            "باقات رصيد إضافية متاحة شهرياً",
          ],
        },
      };
      return { ...plan, ...copy[locale] };
    }
    default:
      return plan;
  }
}

export function localizeAddonPackItem(pack: CreditAddonPack, locale: Locale): CreditAddonPack {
  const labels: Record<Locale, string> = {
    tr: `+${pack.credits} Ek Kredi`,
    en: `+${pack.credits} Extra Credits`,
    ru: `+${pack.credits} доп. кредитов`,
    ar: `+${pack.credits} رصيد إضافي`,
  };
  const descs: Record<string, Record<Locale, string>> = {
    addon_10: {
      tr: "Yoğun haftalar için hızlı tek seferlik kredi takviyesi.",
      en: "Quick one-time credit top-up for busy weeks.",
      ru: "Быстрое разовое пополнение кредитов для загруженных недель.",
      ar: "تعبئة رصيد سريعة لمرة واحدة للأسابيع المزدحمة.",
    },
    addon_30: {
      tr: "Aylık artışlar için en çok tercih edilen ek kredi paketi.",
      en: "Most popular credit pack for monthly demand spikes.",
      ru: "Самый популярный пакет кредитов при росте месячного потока.",
      ar: "باقة الرصيد الأكثر طلباً لفترات الزيادة الشهرية.",
    },
    addon_60: {
      tr: "Yüksek hacimli dönemler için en avantajlı birim maliyet.",
      en: "Best unit value for high-volume periods.",
      ru: "Самая выгодная стоимость за кредит для периодов высокой нагрузки.",
      ar: "أفضل تكلفة للوحدة في فترات العمل الكثيف.",
    },
  };
  return {
    ...pack,
    label: labels[locale],
    description: descs[pack.id]?.[locale] ?? pack.description,
  };
}
