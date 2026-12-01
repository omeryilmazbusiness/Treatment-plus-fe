import type { PdfLocale, PdfPalette, TemplateId } from "@/ui/pdf-templates/types";
import { getTemplateVisuals } from "@/ui/pdf-templates/wise-frame";

export interface WebTheme {
  templateId: TemplateId;
  primary: string;
  accent: string;
  pageBg: string;
  surfaceBg: string;
  cardBorder: string;
  bannerBg: string;
  bannerText: string;
  bannerMuted: string;
  isLightBanner: boolean;
  badgeBg: string;
  badgeText: string;
}

export function resolveWebTheme(
  rawTemplateId?: string,
  palette?: PdfPalette
): WebTheme {
  const v = getTemplateVisuals(rawTemplateId, palette);

  switch (v.templateId) {
    case "modern-geometric":
      return {
        templateId: v.templateId,
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#F8FAFC",
        surfaceBg: "#F1F5F9",
        cardBorder: "#E2E8F0",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#FFFFFF",
        bannerMuted: "rgba(255,255,255,0.72)",
        isLightBanner: false,
        badgeBg: "#FEF3C7",
        badgeText: "#92400E",
      };

    case "royal-gold": // TEKNO
      return {
        templateId: v.templateId,
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#F0F6FA",
        surfaceBg: "#E6F1F8",
        cardBorder: "#CBDCEB",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#FFFFFF",
        bannerMuted: "rgba(224,249,255,0.75)",
        isLightBanner: false,
        badgeBg: "#E0F7FA",
        badgeText: "#006064",
      };

    case "noir-gold": // PREMİUM
      return {
        templateId: v.templateId,
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#FAF8F4",
        surfaceBg: "#F4EFE6",
        cardBorder: "#E6DDD0",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#F7E7B4",
        bannerMuted: "rgba(247,231,180,0.72)",
        isLightBanner: false,
        badgeBg: "#F5ECD4",
        badgeText: "#7C5E14",
      };

    case "liquid-art": // SOFT
      return {
        templateId: v.templateId,
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#FDF8F7",
        surfaceBg: "#F8EEEC",
        cardBorder: "#EEDDD9",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#4A3441",
        bannerMuted: "rgba(74,52,65,0.72)",
        isLightBanner: true,
        badgeBg: "#F3E3E6",
        badgeText: "#6B4F5E",
      };

    case "botanical-serenity": // NATURE
      return {
        templateId: v.templateId,
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#F5F8F4",
        surfaceBg: "#ECF2EA",
        cardBorder: "#D8E4D5",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#263D2B",
        bannerMuted: "rgba(38,61,43,0.72)",
        isLightBanner: true,
        badgeBg: "#E3EFE0",
        badgeText: "#2D4A36",
      };

    case "klinik-minimal":
    default:
      return {
        templateId: "klinik-minimal",
        primary: v.primaryColor,
        accent: v.accentColor,
        pageBg: "#F8FAFC",
        surfaceBg: "#F1F5F9",
        cardBorder: "#E2E8F0",
        bannerBg: `linear-gradient(135deg, ${v.bandBg} 0%, ${v.bandBgSecondary} 100%)`,
        bannerText: "#FFFFFF",
        bannerMuted: "rgba(255,255,255,0.75)",
        isLightBanner: false,
        badgeBg: "#F1F5F9",
        badgeText: v.primaryColor,
      };
  }
}

export type ToothConditionKey =
  | "intact"
  | "planned"
  | "missing"
  | "filled"
  | "caries"
  | "root_canal"
  | "implant"
  | "crown"
  | "bridge";

export interface ToothStatusMeta {
  key: ToothConditionKey;
  label: string;
  dotColor: string;
  badgeClass: string;
  borderColor: string;
}

export function resolvePresentationLocale(
  planLocale?: string,
  clinicLocale?: string
): PdfLocale {
  const candidates = [planLocale, clinicLocale];
  for (const raw of candidates) {
    const norm = (raw || "").trim().toLowerCase();
    if (norm === "tr" || norm === "en" || norm === "ar" || norm === "ru") {
      return norm;
    }
  }
  return "tr";
}

const DEFAULT_SLOGAN_SUFFIX = " · Dijital Tedavi Planlama";

export function localizeClinicSlogan(
  raw: string | undefined,
  locale: PdfLocale
): string {
  if (!raw) return "";
  if (!raw.endsWith(DEFAULT_SLOGAN_SUFFIX)) return raw;
  switch (locale) {
    case "ar":
      return "تخطيط العلاج الرقمي";
    case "ru":
      return "Цифровое планирование лечения";
    case "en":
      return "Digital Treatment Planning";
    default:
      return "Dijital Tedavi Planlama";
  }
}

export function normalizeToothCondition(raw?: string): ToothConditionKey {
  const s = (raw || "").trim().toLowerCase();
  if (!s) return "intact";
  if (s === "missing" || s.includes("eksik")) return "missing";
  if (s === "caries" || s === "cavity" || s.includes("çürük") || s.includes("curuk")) return "caries";
  if (s === "filled" || s.includes("dolgu")) return "filled";
  if (s === "root_canal" || s.includes("kanal")) return "root_canal";
  if (s === "implant" || s.includes("implan")) return "implant";
  if (s === "crown" || s.includes("kuron") || s.includes("kron") || s.includes("kaplama")) return "crown";
  if (s === "bridge" || s.includes("köprü") || s.includes("kopru")) return "bridge";
  if (s === "planned" || s.includes("plan") || s.includes("restorasyon")) return "planned";
  return "intact";
}

export function getToothStatusMap(locale: PdfLocale): Record<ToothConditionKey, ToothStatusMeta> {
  const labels: Record<PdfLocale, Record<ToothConditionKey, string>> = {
    tr: {
      intact: "Sağlam",
      planned: "Planlandı",
      missing: "Eksik",
      filled: "Dolgulu",
      caries: "Çürük",
      root_canal: "Kanal Tedavili",
      implant: "İmplant",
      crown: "Kuron",
      bridge: "Köprü",
    },
    en: {
      intact: "Intact",
      planned: "Planned",
      missing: "Missing",
      filled: "Filled",
      caries: "Caries",
      root_canal: "Root Canal",
      implant: "Implant",
      crown: "Crown",
      bridge: "Bridge",
    },
    ar: {
      intact: "سليم",
      planned: "مخطط",
      missing: "مفقود",
      filled: "محشو",
      caries: "تسوس",
      root_canal: "علاج عصب",
      implant: "غرسة",
      crown: "تاج",
      bridge: "جسر",
    },
    ru: {
      intact: "Здоров",
      planned: "Запланировано",
      missing: "Отсутствует",
      filled: "Пломба",
      caries: "Кариес",
      root_canal: "Канал",
      implant: "Имплант",
      crown: "Коронка",
      bridge: "Мост",
    },
  };

  const l = labels[locale] || labels.tr;
  return {
    intact: {
      key: "intact",
      label: l.intact,
      dotColor: "#86efac",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      borderColor: "#cbd5e1",
    },
    planned: {
      key: "planned",
      label: l.planned,
      dotColor: "#0ea5e9",
      badgeClass: "bg-sky-50 text-sky-700 border-sky-200/70",
      borderColor: "#0ea5e9",
    },
    missing: {
      key: "missing",
      label: l.missing,
      dotColor: "#ef4444",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200/70",
      borderColor: "#ef4444",
    },
    filled: {
      key: "filled",
      label: l.filled,
      dotColor: "#3b82f6",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200/70",
      borderColor: "#3b82f6",
    },
    caries: {
      key: "caries",
      label: l.caries,
      dotColor: "#f59e0b",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200/70",
      borderColor: "#f59e0b",
    },
    root_canal: {
      key: "root_canal",
      label: l.root_canal,
      dotColor: "#a855f7",
      badgeClass: "bg-purple-50 text-purple-700 border-purple-200/70",
      borderColor: "#a855f7",
    },
    implant: {
      key: "implant",
      label: l.implant,
      dotColor: "#14b8a6",
      badgeClass: "bg-teal-50 text-teal-700 border-teal-200/70",
      borderColor: "#14b8a6",
    },
    crown: {
      key: "crown",
      label: l.crown,
      dotColor: "#1e293b",
      badgeClass: "bg-slate-100 text-slate-800 border-slate-300/80",
      borderColor: "#334155",
    },
    bridge: {
      key: "bridge",
      label: l.bridge,
      dotColor: "#6366f1",
      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
      borderColor: "#6366f1",
    },
  };
}

const TOOTH_NAMES_BY_LOCALE: Record<PdfLocale, Record<string, string>> = {
  tr: {
    "18": "Sağ Üst 3. Azı (Akıl)",
    "17": "Sağ Üst 2. Azı",
    "16": "Sağ Üst 1. Azı",
    "15": "Sağ Üst 2. Küçük Azı",
    "14": "Sağ Üst 1. Küçük Azı",
    "13": "Sağ Üst Köpek (Kanin)",
    "12": "Sağ Üst Yan Kesici",
    "11": "Sağ Üst Orta Kesici",
    "21": "Sol Üst Orta Kesici",
    "22": "Sol Üst Yan Kesici",
    "23": "Sol Üst Köpek (Kanin)",
    "24": "Sol Üst 1. Küçük Azı",
    "25": "Sol Üst 2. Küçük Azı",
    "26": "Sol Üst 1. Azı",
    "27": "Sol Üst 2. Azı",
    "28": "Sol Üst 3. Azı (Akıl)",
    "48": "Sağ Alt 3. Azı (Akıl)",
    "47": "Sağ Alt 2. Azı",
    "46": "Sağ Alt 1. Azı",
    "45": "Sağ Alt 2. Küçük Azı",
    "44": "Sağ Alt 1. Küçük Azı",
    "43": "Sağ Alt Köpek (Kanin)",
    "42": "Sağ Alt Yan Kesici",
    "41": "Sağ Alt Orta Kesici",
    "31": "Sol Alt Orta Kesici",
    "32": "Sol Alt Yan Kesici",
    "33": "Sol Alt Köpek (Kanin)",
    "34": "Sol Alt 1. Küçük Azı",
    "35": "Sol Alt 2. Küçük Azı",
    "36": "Sol Alt 1. Azı",
    "37": "Sol Alt 2. Azı",
    "38": "Sol Alt 3. Azı (Akıl)",
  },
  en: {
    "18": "Upper Right 3rd Molar (Wisdom)",
    "17": "Upper Right 2nd Molar",
    "16": "Upper Right 1st Molar",
    "15": "Upper Right 2nd Premolar",
    "14": "Upper Right 1st Premolar",
    "13": "Upper Right Canine",
    "12": "Upper Right Lateral Incisor",
    "11": "Upper Right Central Incisor",
    "21": "Upper Left Central Incisor",
    "22": "Upper Left Lateral Incisor",
    "23": "Upper Left Canine",
    "24": "Upper Left 1st Premolar",
    "25": "Upper Left 2nd Premolar",
    "26": "Upper Left 1st Molar",
    "27": "Upper Left 2nd Molar",
    "28": "Upper Left 3rd Molar (Wisdom)",
    "48": "Lower Right 3rd Molar (Wisdom)",
    "47": "Lower Right 2nd Molar",
    "46": "Lower Right 1st Molar",
    "45": "Lower Right 2nd Premolar",
    "44": "Lower Right 1st Premolar",
    "43": "Lower Right Canine",
    "42": "Lower Right Lateral Incisor",
    "41": "Lower Right Central Incisor",
    "31": "Lower Left Central Incisor",
    "32": "Lower Left Lateral Incisor",
    "33": "Lower Left Canine",
    "34": "Lower Left 1st Premolar",
    "35": "Lower Left 2nd Premolar",
    "36": "Lower Left 1st Molar",
    "37": "Lower Left 2nd Molar",
    "38": "Lower Left 3rd Molar (Wisdom)",
  },
  ar: {
    "18": "الضرس الثالث العلوي الأيمن (ضرس العقل)",
    "17": "الضرس الثاني العلوي الأيمن",
    "16": "الضرس الأول العلوي الأيمن",
    "15": "الضاحك الثاني العلوي الأيمن",
    "14": "الضاحك الأول العلوي الأيمن",
    "13": "الناب العلوي الأيمن",
    "12": "القاطع الجانبي العلوي الأيمن",
    "11": "القاطع المركزي العلوي الأيمن",
    "21": "القاطع المركزي العلوي الأيسر",
    "22": "القاطع الجانبي العلوي الأيسر",
    "23": "الناب العلوي الأيسر",
    "24": "الضاحك الأول العلوي الأيسر",
    "25": "الضاحك الثاني العلوي الأيسر",
    "26": "الضرس الأول العلوي الأيسر",
    "27": "الضرس الثاني العلوي الأيسر",
    "28": "الضرس الثالث العلوي الأيسر (ضرس العقل)",
    "48": "الضرس الثالث السفلي الأيمن (ضرس العقل)",
    "47": "الضرس الثاني السفلي الأيمن",
    "46": "الضرس الأول السفلي الأيمن",
    "45": "الضاحك الثاني السفلي الأيمن",
    "44": "الضاحك الأول السفلي الأيمن",
    "43": "الناب السفلي الأيمن",
    "42": "القاطع الجانبي السفلي الأيمن",
    "41": "القاطع المركزي السفلي الأيمن",
    "31": "القاطع المركزي السفلي الأيسر",
    "32": "القاطع الجانبي السفلي الأيسر",
    "33": "الناب السفلي الأيسر",
    "34": "الضاحك الأول السفلي الأيسر",
    "35": "الضاحك الثاني السفلي الأيسر",
    "36": "الضرس الأول السفلي الأيسر",
    "37": "الضرس الثاني السفلي الأيسر",
    "38": "الضرس الثالث السفلي الأيسر (ضرس العقل)",
  },
  ru: {
    "18": "Верхний правый 3-й моляр (зуб мудрости)",
    "17": "Верхний правый 2-й моляр",
    "16": "Верхний правый 1-й моляр",
    "15": "Верхний правый 2-й премоляр",
    "14": "Верхний правый 1-й премоляр",
    "13": "Верхний правый клык",
    "12": "Верхний правый боковой резец",
    "11": "Верхний правый центральный резец",
    "21": "Верхний левый центральный резец",
    "22": "Верхний левый боковой резец",
    "23": "Верхний левый клык",
    "24": "Верхний левый 1-й премоляр",
    "25": "Верхний левый 2-й премоляр",
    "26": "Верхний левый 1-й моляр",
    "27": "Верхний левый 2-й моляр",
    "28": "Верхний левый 3-й моляр (зуб мудрости)",
    "48": "Нижний правый 3-й моляр (зуб мудрости)",
    "47": "Нижний правый 2-й моляр",
    "46": "Нижний правый 1-й моляр",
    "45": "Нижний правый 2-й премоляр",
    "44": "Нижний правый 1-й премоляр",
    "43": "Нижний правый клык",
    "42": "Нижний правый боковой резец",
    "41": "Нижний правый центральный резец",
    "31": "Нижний левый центральный резец",
    "32": "Нижний левый боковой резец",
    "33": "Нижний левый клык",
    "34": "Нижний левый 1-й премоляр",
    "35": "Нижний левый 2-й премоляр",
    "36": "Нижний левый 1-й моляр",
    "37": "Нижний левый 2-й моляр",
    "38": "Нижний левый 3-й моляр (зуб мудрости)",
  },
};

export function getToothName(tooth: string, locale: PdfLocale): string {
  const table = TOOTH_NAMES_BY_LOCALE[locale] || TOOTH_NAMES_BY_LOCALE.tr;
  if (table[tooth]) return table[tooth];
  switch (locale) {
    case "en":
      return "Selected Tooth";
    case "ar":
      return "السن المحدد";
    case "ru":
      return "Выбранный зуб";
    default:
      return "Belirtilen Diş";
  }
}

export function localizeVisitLabel(
  raw: string | undefined,
  index: number,
  kind: "visit" | "phase",
  locale: PdfLocale
): string {
  const num = index + 1;
  const trimmed = (raw || "").trim();

  const formatDefault = (n: number): string => {
    if (kind === "phase") {
      switch (locale) {
        case "en":
          return `Phase ${n}`;
        case "ar":
          return `المرحلة ${n}`;
        case "ru":
          return `Этап ${n}`;
        default:
          return `${n}. Aşama`;
      }
    }
    switch (locale) {
      case "en":
        return `Visit ${n}`;
      case "ar":
        return `الزيارة ${n}`;
      case "ru":
        return `Визит ${n}`;
      default:
        return `${n}. Seans`;
    }
  };

  if (!trimmed) return formatDefault(num);

  // If the stored value is just a standard default Turkish label like "1. Seans" or "1. Aşama",
  // localize it into the patient's selected language.
  if (kind === "visit") {
    const m = /^(\d+)\.\s*(seans|ziyaret)$/i.exec(trimmed);
    if (m) return formatDefault(Number(m[1]));
  } else {
    const m = /^(\d+)\.\s*(aşama|asama|faz)$/i.exec(trimmed);
    if (m) return formatDefault(Number(m[1]));
  }

  return trimmed;
}

export interface PresentationCopy {
  nav: {
    overview: string;
    odontogram: string;
    simulation: string;
    visits: string;
    guide: string;
    clinic: string;
    investment: string;
    contact: string;
  };
  verified: string;
  whatsappCta: string;
  personalizedBadge: string;
  planAcceptedBadge: string;
  dearPrefix: string;
  heroSubtitle: string;
  kpiVisits: string;
  kpiProcedures: string;
  kpiDoctor: string;
  kpiTotal: string;
  planning: string;
  inReview: string;
  sessionsUnit: string;
  proceduresUnit: string;
  welcomeEyebrow: string;
  coordinatorBadge: string;
  coordinatorSub: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutDefault: string;
  highlightsTitle: string;
  defaultHighlights: Array<{ value: string; label: string }>;
  diagnosisEyebrow: string;
  diagnosisTitle: string;
  diagnosisSummaryLabel: string;
  dentalMapTitle: string;
  dentalMapSubtitle: string;
  currentDiagnosisTab: string;
  allPlannedTab: string;
  rightSideLabel: string;
  leftSideLabel: string;
  upperJaw: string;
  lowerJaw: string;
  allTeethToggleShow: string;
  allTeethToggleHide: string;
  allIntactSummary: string;
  xrayLabel: string;
  xrayArchive: string;
  xrayZoomHint: string;
  guideEyebrow: string;
  guideTitle: string;
  guideSubtitle: string;
  careNoteLabel: string;
  allOn4Title: string;
  allOn4Badge: string;
  allOn4Points: Array<{ title: string; desc: string }>;
  bridgeTitle: string;
  bridgeSubtitle: string;
  checkupItems: Array<{ title: string; desc: string }>;
  materialsTitle: string;
  materialsBody: string;
  aftercareTitle: string;
  aftercareBody: string;
  smileEyebrow: string;
  smileTitle: string;
  smileSubtitle: string;
  smilePillars: Array<{ title: string; desc: string }>;
  smileFooter: string;
  experienceEyebrow: string;
  experienceTitle: string;
  tabLab: string;
  tabAwards: string;
  tabHotel: string;
  labDefault: string;
  defaultLabStats: Array<{ value: string; label: string }>;
  awardsDefault: string;
  awardsPerks: Array<{ value: string; label: string }>;
  hotelDefaultTitle: string;
  hotelDefaultText: string;
  hotelPerks: Array<{ value: string; label: string }>;
  visitSubtotalLabel: string;
  unitPriceLabel: string;
  acceptBtn: string;
  acceptedBtn: string;
  acceptModalTitle: string;
  acceptModalDesc: string;
  acceptInputLabel: string;
  acceptConfirmBtn: string;
  acceptCancelBtn: string;
  contactEyebrow: string;
  contactTitle: string;
  addressLabel: string;
  phoneLabel: string;
  emailLabel: string;
  websiteLabel: string;
  hoursLabel: string;
  openMapLabel: string;
  legalLabel: string;
  // Additional UI labels (doctors, odontogram inspector, visits, 3D, before/after, investment, reviews, modals)
  defaultPatientName: string;
  clinicFallbackName: string;
  leadCliniciansLabel: string;
  leadDoctorBadge: string;
  dentistFallback: string;
  doctorAltFallback: string;
  toothPrefix: string;
  noActiveTreatmentForTooth: string;
  selectToothHint: string;
  visitsSectionTitle: string;
  visitsSectionSubtitle: string;
  stagedSessionsUnit: string;
  procedureListTitle: string;
  noItemsInPlan: string;
  noItemsInVisit: string;
  treatmentFallback: string;
  qtyUnit: string;
  packageIncludedBadge: string;
  packageIncludedPrice: string;
  grandSummaryTitle: string;
  subtotalLabel: string;
  specialDiscountLabel: string;
  grandTotalLabel: string;
  simBadge: string;
  simTitle: string;
  simSubtitle: string;
  simTagAnatomy: string;
  simTagMoves: string;
  simTagControl: string;
  simPlannedMovesUnit: string;
  simLaunchBtn: string;
  simModalTitle: string;
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  caseResultFallback: string;
  beforeLabel: string;
  beforePhotoPlaceholder: string;
  afterLabel: string;
  afterPhotoPlaceholder: string;
  investmentTitle: string;
  vatIncludedBadge: string;
  grandTotalVatLabel: string;
  downloadOfficialPdf: string;
  previewPdfTemplate: string;
  reviewsTitle: string;
  closeLabel: string;
  acceptErrorDefault: string;
  whatsappGreetingTemplate: (clinic: string, patient: string) => string;
}

export function getPresentationCopy(locale: PdfLocale): PresentationCopy {
  if (locale === "en") {
    return {
      nav: {
        overview: "Overview",
        odontogram: "Dental Map",
        simulation: "3D View",
        visits: "Visits",
        guide: "Guide",
        clinic: "Clinic",
        investment: "Summary",
        contact: "Contact",
      },
      verified: "Verified",
      whatsappCta: "WhatsApp",
      personalizedBadge: "Personalized Treatment Plan",
      planAcceptedBadge: "Plan Approved",
      dearPrefix: "Dear",
      heroSubtitle:
        "Your interactive clinical roadmap, tooth-by-tooth assessment, 3D simulation, and transparent investment summary.",
      kpiVisits: "Timeline",
      kpiProcedures: "Procedures",
      kpiDoctor: "Lead Clinician",
      kpiTotal: "Total Investment",
      planning: "Planned",
      inReview: "In review",
      sessionsUnit: "Visits",
      proceduresUnit: "Items",
      welcomeEyebrow: "Message from Our Clinic",
      coordinatorBadge: "Patient Care Coordinator",
      coordinatorSub: "Dedicated guidance throughout every stage of your treatment",
      aboutEyebrow: "Clinical Standards",
      aboutTitle: "About the Clinic & In Numbers",
      aboutDefault:
        "Our clinic combines advanced 3D digital diagnostics, CAD/CAM restorative precision, and a dedicated specialist team in full compliance with international sterilization protocols.",
      highlightsTitle: "In Numbers",
      defaultHighlights: [
        { value: "15+", label: "Years of Experience" },
        { value: "99.4%", label: "Patient Satisfaction" },
        { value: "12,000+", label: "Successful Treatments" },
        { value: "3D CAD/CAM", label: "Digital Smile Design" },
        { value: "Class A+", label: "Sterilization Protocol" },
        { value: "24/7", label: "Post-Care Support" },
      ],
      diagnosisEyebrow: "Tooth-by-Tooth Assessment",
      diagnosisTitle: "Clinical Diagnosis Overview",
      diagnosisSummaryLabel: "General Clinical Note",
      dentalMapTitle: "Interactive Anatomical Dental Chart (FDI)",
      dentalMapSubtitle:
        "Switch between your current diagnosis and each planned visit to see how your teeth progress step by step.",
      currentDiagnosisTab: "Current Diagnosis",
      allPlannedTab: "All Planned",
      rightSideLabel: "RIGHT (R)",
      leftSideLabel: "LEFT (L)",
      upperJaw: "Upper Jaw",
      lowerJaw: "Lower Jaw",
      allTeethToggleShow: "Show all 32 teeth",
      allTeethToggleHide: "Show affected teeth only",
      allIntactSummary: "All 32 teeth in upper and lower jaws were clinically evaluated as intact.",
      xrayLabel: "Panoramic Radiograph",
      xrayArchive: "Clinical Archive",
      xrayZoomHint: "Click to expand",
      guideEyebrow: "Patient Education",
      guideTitle: "Treatment Guide, Materials & Care",
      guideSubtitle:
        "Concise clinical overview of the procedures in your plan, materials selected, and post-treatment care.",
      careNoteLabel: "Care note:",
      allOn4Title: "All-on-4© Immediate Load Architecture",
      allOn4Badge: "Biomechanical Protocol",
      allOn4Points: [
        {
          title: "Immediate Stability",
          desc: "Angled implants designed to receive controlled biting and chewing loads from day one.",
        },
        {
          title: "Same-Day Fixed Provisional",
          desc: "A screw-retained temporary bridge lets you smile and eat comfortably during healing.",
        },
      ],
      bridgeTitle: "Permanent Bridge & Check-up Protocol",
      bridgeSubtitle:
        "After 4–6 months of bone integration, your permanent zirconia bridge is crafted without additional surgery.",
      checkupItems: [
        { title: "Implant Stability", desc: "Verifying complete osseointegration and secure fixation." },
        { title: "Gum & Bone Health", desc: "Checking surrounding tissues for inflammation or bone loss." },
        { title: "Bridge Integrity", desc: "Assessing occlusion balance, fit, and wear." },
        { title: "Oral Hygiene Care", desc: "Professional cleaning to prevent plaque around implants." },
      ],
      materialsTitle: "Biocompatible Materials",
      materialsBody:
        "We prefer high-strength monolithic zirconia and lithium disilicate ceramics: biocompatible, color-stable, and gentle on opposing teeth.",
      aftercareTitle: "Post-Treatment Aftercare",
      aftercareBody:
        "Follow your written hygiene and soft-diet guidance during the initial days, and attend your scheduled review visits. Contact us immediately if discomfort increases.",
      smileEyebrow: "Digital Smile Design",
      smileTitle: "Target Smile Architecture",
      smileSubtitle:
        "Planned in harmony with your facial symmetry, lip dynamics, and natural enamel translucency.",
      smilePillars: [
        { title: "Golden Proportion", desc: "Aesthetic alignment tuned to your lip curve and facial balance." },
        { title: "Vital Texture & Shade", desc: "High-translucency ceramics mimicking natural enamel reflection." },
        { title: "Functional Occlusion", desc: "Balanced bite dynamics for lasting comfort and durability." },
      ],
      smileFooter:
        "Our clinical team is committed to realizing this targeted smile design across each sequenced visit.",
      experienceEyebrow: "Beyond the Chair",
      experienceTitle: "Laboratory, Standards & Hospitality",
      tabLab: "Dental Lab",
      tabAwards: "Awards & Standards",
      tabHotel: "Stay & VIP Transfer",
      labDefault:
        "Our in-house and partner CAD/CAM laboratories craft biocompatible zirconia and ceramic restorations with micron-level precision and rapid turnaround.",
      defaultLabStats: [
        { value: "Micron", label: "CAD/CAM Precision" },
        { value: "Class A+", label: "Biocompatible Zirconia" },
        { value: "100%", label: "Digital Workflow" },
      ],
      awardsDefault:
        "Backed by international accreditation and strict Class A+ sterilization protocols, every step of your care meets global safety and quality benchmarks.",
      awardsPerks: [
        { value: "ISO", label: "Quality Management" },
        { value: "Class A+", label: "Sterilization" },
        { value: "Certified", label: "Premium Materials" },
      ],
      hotelDefaultTitle: "Accommodation & VIP Transfer",
      hotelDefaultText:
        "For out-of-town and international patients, we coordinate 4 & 5-star partner hotel stays, private VIP airport-clinic transfers, and a personal patient guide.",
      hotelPerks: [
        { value: "VIP", label: "Airport & Clinic Transfer" },
        { value: "4 & 5★", label: "Partner Hotels" },
        { value: "Concierge", label: "Personal Guide" },
      ],
      visitSubtotalLabel: "Visit Subtotal",
      unitPriceLabel: "Unit",
      acceptBtn: "Approve Plan Digitally",
      acceptedBtn: "Plan Approved",
      acceptModalTitle: "Digital Treatment Plan Approval",
      acceptModalDesc:
        "Enter your full name below to confirm that you have reviewed and approved this treatment plan.",
      acceptInputLabel: "Full Name (Digital Signature)",
      acceptConfirmBtn: "Confirm Approval",
      acceptCancelBtn: "Cancel",
      contactEyebrow: "Clinic Contact",
      contactTitle: "Reach Us Anytime",
      addressLabel: "Address",
      phoneLabel: "Phone",
      emailLabel: "Email",
      websiteLabel: "Website",
      hoursLabel: "Opening Hours",
      openMapLabel: "Open in Maps",
      legalLabel: "Clinical Notice",
      defaultPatientName: "Valued Patient",
      clinicFallbackName: "Our Clinic",
      leadCliniciansLabel: "Lead Clinicians",
      leadDoctorBadge: "Lead Clinician & Medical Director",
      dentistFallback: "Dentist",
      doctorAltFallback: "Doctor",
      toothPrefix: "Tooth",
      noActiveTreatmentForTooth: "No active procedure is planned for this tooth.",
      selectToothHint: "Click any tooth on the dental chart to view its details.",
      visitsSectionTitle: "Planned Treatment Phases & Visits",
      visitsSectionSubtitle:
        "Session-by-session schedule of planned procedures, unit prices, and subtotals",
      stagedSessionsUnit: "Staged Visits",
      procedureListTitle: "Procedure List",
      noItemsInPlan: "No treatment items have been added to this plan yet.",
      noItemsInVisit: "No procedure details are listed for this visit.",
      treatmentFallback: "Treatment",
      qtyUnit: "Qty",
      packageIncludedBadge: "Included in Package",
      packageIncludedPrice: "Included in Package",
      grandSummaryTitle: "Grand Total Summary",
      subtotalLabel: "Subtotal",
      specialDiscountLabel: "Special Clinic Discount",
      grandTotalLabel: "Grand Total",
      simBadge: "3D Interactive Jaw & Dental Simulation",
      simTitle: "Experience Your Treatment in 3D",
      simSubtitle:
        "Rotate, zoom, and visualize your planned treatment stages step by step on a 32-tooth anatomical jaw model in 360°.",
      simTagAnatomy: "32-Tooth Jaw Anatomy",
      simTagMoves: "Step-by-Step Steps",
      simTagControl: "360° Free Control",
      simPlannedMovesUnit: "Planned Steps",
      simLaunchBtn: "Launch 3D Simulation",
      simModalTitle: "3D Parametric Jaw & Dental Simulation",
      beforeAfterTitle: "Clinical Case Transformations (Before & After)",
      beforeAfterSubtitle:
        "Successful treatment and aesthetic smile outcomes in similar clinical indications",
      caseResultFallback: "Case Outcome",
      beforeLabel: "Before",
      beforePhotoPlaceholder: "Before Photo",
      afterLabel: "After",
      afterPhotoPlaceholder: "After Photo",
      investmentTitle: "Treatment Investment Summary",
      vatIncludedBadge: "Official Total (VAT Included)",
      grandTotalVatLabel: "Grand Total (VAT Included)",
      downloadOfficialPdf: "Download Official PDF Proposal",
      previewPdfTemplate: "Preview PDF Template",
      reviewsTitle: "Verified Patient Reviews",
      closeLabel: "Close",
      acceptErrorDefault: "Could not save approval.",
      whatsappGreetingTemplate: (clinic, patient) =>
        `Hello ${clinic}, this is ${patient}. I have reviewed my treatment plan and would like to get in touch.`,
    };
  }

  if (locale === "ar") {
    return {
      nav: {
        overview: "نظرة عامة",
        odontogram: "خريطة الأسنان",
        simulation: "عرض 3D",
        visits: "الجلسات",
        guide: "الدليل",
        clinic: "العيادة",
        investment: "الملخص",
        contact: "التواصل",
      },
      verified: "موثّق",
      whatsappCta: "واتساب",
      personalizedBadge: "خطة علاج مخصصة",
      planAcceptedBadge: "تمت الموافقة على الخطة",
      dearPrefix: "عزيزي",
      heroSubtitle:
        "خارطة الطريق السريرية التفاعلية، التقييم لكل سن على حدة، المحاكاة ثلاثية الأبعاد، وملخص التكلفة الشفاف.",
      kpiVisits: "الجدول الزمني",
      kpiProcedures: "الإجراءات",
      kpiDoctor: "الطبيب المسؤول",
      kpiTotal: "إجمالي التكلفة",
      planning: "مخطط",
      inReview: "قيد المراجعة",
      sessionsUnit: "جلسات",
      proceduresUnit: "إجراء",
      welcomeEyebrow: "رسالة من عيادتنا",
      coordinatorBadge: "منسق رعاية المرضى",
      coordinatorSub: "إرشاد مخصص لك في كل مرحلة من مراحل علاجك",
      aboutEyebrow: "المعايير السريرية",
      aboutTitle: "عن العيادة وبالأرقام",
      aboutDefault:
        "تجمع عيادتنا بين التشخيص الرقمي ثلاثي الأبعاد وتقنيات CAD/CAM وفريق متخصص وفق أعلى معايير التعقيم الدولية.",
      highlightsTitle: "العيادة بالأرقام",
      defaultHighlights: [
        { value: "+15", label: "سنوات من الخبرة" },
        { value: "%99.4", label: "رضا المرضى" },
        { value: "+12,000", label: "علاج ناجح" },
        { value: "3D CAD/CAM", label: "تصميم الابتسامة الرقمي" },
        { value: "الفئة A+", label: "بروتوكول التعقيم" },
        { value: "24/7", label: "دعم ما بعد العلاج" },
      ],
      diagnosisEyebrow: "تقييم لكل سن",
      diagnosisTitle: "ملخص التشخيص السريري",
      diagnosisSummaryLabel: "ملاحظة سريرية عامة",
      dentalMapTitle: "خريطة الأسنان التشريحية التفاعلية (FDI)",
      dentalMapSubtitle:
        "تنقل بين التشخيص الحالي وكل جلسة مخططة لمشاهدة تطور أسنانك خطوة بخطوة.",
      currentDiagnosisTab: "التشخيص الحالي",
      allPlannedTab: "كامل الخطة",
      rightSideLabel: "يمين (R)",
      leftSideLabel: "يسار (L)",
      upperJaw: "الفك العلوي",
      lowerJaw: "الفك السفلي",
      allTeethToggleShow: "عرض جميع الـ 32 سنًا",
      allTeethToggleHide: "عرض الأسنان المتأثرة فقط",
      allIntactSummary: "تم تقييم جميع الـ 32 سنًا في الفكين العلوي والسفلي على أنها سليمة سريريًا.",
      xrayLabel: "الأشعة البانورامية",
      xrayArchive: "الأرشيف السريري",
      xrayZoomHint: "اضغط للتكبير",
      guideEyebrow: "تثقيف المريض",
      guideTitle: "دليل العلاج والمواد والعناية",
      guideSubtitle:
        "نظرة سريرية موجزة على الإجراءات في خطتك والمواد المختارة وتعليمات العناية بعد العلاج.",
      careNoteLabel: "ملاحظة العناية:",
      allOn4Title: "نظام All-on-4© للتحميل الفوري",
      allOn4Badge: "البروتوكول الميكانيكي الحيوي",
      allOn4Points: [
        {
          title: "ثبات فوري",
          desc: "غرسات مائلة مصممة لتحمل قوى المضغ بشكل متوازن منذ اليوم الأول.",
        },
        {
          title: "تركيبة مؤقتة ثابتة في نفس اليوم",
          desc: "جسر مؤقت مثبت يتيح لك الابتسام وتناول الطعام براحة أثناء فترة الشفاء.",
        },
      ],
      bridgeTitle: "الجسر الدائم وبروتوكول المتابعة",
      bridgeSubtitle:
        "بعد 4 إلى 6 أشهر من اندماج العظم، يتم تصنيع الجسر الدائم من الزيركون دون جراحة إضافية.",
      checkupItems: [
        { title: "ثبات الغرسات", desc: "التحقق من الاندماج العظمي الكامل والثبات الآمن." },
        { title: "صحة اللثة والعظم", desc: "فحص الأنسجة المحيطة للتأكد من خلوها من الالتهاب." },
        { title: "سلامة الجسر والإطباق", desc: "تقييم توازن الإطباق ودقة التلاؤم." },
        { title: "العناية بنظافة الفم", desc: "تنظيف احترافي لمنع تراكم البلاك حول الغرسات." },
      ],
      materialsTitle: "مواد متوافقة حيويًا",
      materialsBody:
        "نعتمد الزيركون المتجانس عالي المتانة وخزف الإيماكس المتوافق حيويًا وثابت اللون واللطيف على الأسنان المقابلة.",
      aftercareTitle: "العناية بعد العلاج",
      aftercareBody:
        "اتبع تعليمات النظافة والنظام الغذائي اللين خلال الأيام الأولى والتزم بمواعيد المراجعة. تواصل معنا فورًا عند زيادة الانزعاج.",
      smileEyebrow: "تصميم الابتسامة الرقمي",
      smileTitle: "هندسة الابتسامة المستهدفة",
      smileSubtitle:
        "مخططة بتناغم مع تناسق الوجه وحركة الشفاه وشفافية مينا الأسنان الطبيعية.",
      smilePillars: [
        { title: "النسبة الذهبية", desc: "تناسق جمالي مضبوط مع خط الشفاه وتوازن الوجه." },
        { title: "الملمس واللون الطبيعي", desc: "خزف عالي الشفافية يحاكي انعكاس المينا الطبيعية." },
        { title: "الإطباق الوظيفي", desc: "توازن مريح في المضغ وثبات طويل الأمد." },
      ],
      smileFooter:
        "يلتزم فريقنا السريري بتحقيق تصميم الابتسامة المستهدف عبر كل مرحلة من مراحل العلاج.",
      experienceEyebrow: "تجربة العيادة",
      experienceTitle: "المختبر والمعايير والضيافة",
      tabLab: "المختبر الرقمي",
      tabAwards: "الجوائز والمعايير",
      tabHotel: "الإقامة والنقل VIP",
      labDefault:
        "تصنع مختبرات CAD/CAM الخاصة بنا تركيبات الزيركون والخزف بدقة ميكرونية عالية وتوافق حيوي تام.",
      defaultLabStats: [
        { value: "ميكرون", label: "دقة CAD/CAM" },
        { value: "الفئة A+", label: "زيركون متوافق حيويًا" },
        { value: "%100", label: "سير عمل رقمي" },
      ],
      awardsDefault:
        "بدعم من الاعتمادات الدولية وبروتوكولات التعقيم الصارمة من الفئة A+، تلتزم كل خطوة بأعلى معايير السلامة والجودة.",
      awardsPerks: [
        { value: "ISO", label: "إدارة الجودة" },
        { value: "الفئة A+", label: "التعقيم" },
        { value: "معتمد", label: "مواد فاخرة" },
      ],
      hotelDefaultTitle: "الإقامة والنقل VIP",
      hotelDefaultText:
        "للمرضى القادمين من خارج المدينة أو من الخارج، ننسق الإقامة في فنادق 4 و5 نجوم والنقل الخاص VIP من المطار وإلى العيادة.",
      hotelPerks: [
        { value: "VIP", label: "نقل المطار والعيادة" },
        { value: "4 و5★", label: "فنادق شريكة" },
        { value: "مرافق", label: "مرشد شخصي" },
      ],
      visitSubtotalLabel: "المجموع الفرعي للجلسة",
      unitPriceLabel: "سعر الوحدة",
      acceptBtn: "الموافقة الرقمية على الخطة",
      acceptedBtn: "تمت الموافقة على الخطة",
      acceptModalTitle: "الموافقة الرقمية على خطة العلاج",
      acceptModalDesc:
        "أدخل اسمك الكامل أدناه لتأكيد مراجعتك وموافقتك على خطة العلاج هذه.",
      acceptInputLabel: "الاسم الكامل (التوقيع الرقمي)",
      acceptConfirmBtn: "تأكيد الموافقة",
      acceptCancelBtn: "إلغاء",
      contactEyebrow: "التواصل مع العيادة",
      contactTitle: "تواصل معنا في أي وقت",
      addressLabel: "العنوان",
      phoneLabel: "الهاتف",
      emailLabel: "البريد الإلكتروني",
      websiteLabel: "الموقع الإلكتروني",
      hoursLabel: "ساعات العمل",
      openMapLabel: "فتح في الخرائط",
      legalLabel: "ملاحظة سريرية",
      defaultPatientName: "مريضنا العزيز",
      clinicFallbackName: "عيادتنا",
      leadCliniciansLabel: "الأطباء المسؤولون",
      leadDoctorBadge: "الطبيب المسؤول والمدير الطبي",
      dentistFallback: "طبيب أسنان",
      doctorAltFallback: "طبيب",
      toothPrefix: "سن",
      noActiveTreatmentForTooth: "لا يوجد إجراء نشط مخطط لهذا السن.",
      selectToothHint: "اضغط على أي سن في خريطة الأسنان لعرض التفاصيل.",
      visitsSectionTitle: "مراحل وجلسات العلاج المخططة",
      visitsSectionSubtitle:
        "الجدول الزمني للإجراءات حسب الجلسات وأسعار الوحدات والمجاميع الفرعية",
      stagedSessionsUnit: "جلسات مرحلية",
      procedureListTitle: "قائمة الإجراءات",
      noItemsInPlan: "لم تتم إضافة تفاصيل علاجية لهذه الخطة بعد.",
      noItemsInVisit: "لا توجد تفاصيل إجراءات لهذه الجلسة.",
      treatmentFallback: "علاج",
      qtyUnit: "عدد",
      packageIncludedBadge: "مشمول في الباقة",
      packageIncludedPrice: "مشمول في الباقة",
      grandSummaryTitle: "ملخص الإجمالي العام",
      subtotalLabel: "المجموع الفرعي",
      specialDiscountLabel: "خصم خاص من العيادة",
      grandTotalLabel: "الإجمالي العام",
      simBadge: "محاكاة تفاعلية ثلاثية الأبعاد للفك والأسنان",
      simTitle: "اختبر علاجك بتقنية ثلاثية الأبعاد",
      simSubtitle:
        "قم بتدوير وتكبير واستعراض مراحل علاجك المخططة خطوة بخطوة على نموذج تشريحي من 32 سنًا بزاوية 360 درجة.",
      simTagAnatomy: "تشريح 32 سنًا",
      simTagMoves: "خطوات تفصيلية",
      simTagControl: "تحكم حر 360°",
      simPlannedMovesUnit: "خطوة مخططة",
      simLaunchBtn: "تشغيل المحاكاة ثلاثية الأبعاد",
      simModalTitle: "المحاكاة ثلاثية الأبعاد للفك والأسنان",
      beforeAfterTitle: "نتائج الحالات السريرية (قبل وبعد)",
      beforeAfterSubtitle: "نتائج علاجية وتجميلية ناجحة في حالات مشابهة",
      caseResultFallback: "نتيجة الحالة",
      beforeLabel: "قبل",
      beforePhotoPlaceholder: "صورة قبل",
      afterLabel: "بعد",
      afterPhotoPlaceholder: "صورة بعد",
      investmentTitle: "ملخص تكلفة العلاج",
      vatIncludedBadge: "السعر الرسمي شامل الضريبة",
      grandTotalVatLabel: "الإجمالي العام (شامل الضريبة)",
      downloadOfficialPdf: "تحميل عرض PDF الرسمي",
      previewPdfTemplate: "معاينة قالب PDF",
      reviewsTitle: "تقييمات المرضى الموثّقة",
      closeLabel: "إغلاق",
      acceptErrorDefault: "تعذر حفظ الموافقة.",
      whatsappGreetingTemplate: (clinic, patient) =>
        `مرحبًا ${clinic}، أنا ${patient}. لقد اطلعت على خطة العلاج الخاصة بي وأود التواصل معكم.`,
    };
  }

  if (locale === "ru") {
    return {
      nav: {
        overview: "Обзор",
        odontogram: "Карта зубов",
        simulation: "3D-обзор",
        visits: "Визиты",
        guide: "Гид",
        clinic: "Клиника",
        investment: "Итого",
        contact: "Контакты",
      },
      verified: "Проверено",
      whatsappCta: "WhatsApp",
      personalizedBadge: "Персональный план лечения",
      planAcceptedBadge: "План подтвержден",
      dearPrefix: "Уважаемый(ая)",
      heroSubtitle:
        "Ваш интерактивный клинический маршрут, оценка каждого зуба, 3D-симуляция и прозрачный расчет стоимости.",
      kpiVisits: "График",
      kpiProcedures: "Процедуры",
      kpiDoctor: "Лечащий врач",
      kpiTotal: "Итоговая стоимость",
      planning: "Планируется",
      inReview: "На рассмотрении",
      sessionsUnit: "Визиты",
      proceduresUnit: "Процедур",
      welcomeEyebrow: "Обращение клиники",
      coordinatorBadge: "Координатор пациентов",
      coordinatorSub: "Персональное сопровождение на каждом этапе вашего лечения",
      aboutEyebrow: "Клинические стандарты",
      aboutTitle: "О клинике в цифрах",
      aboutDefault:
        "Наша клиника объединяет 3D-диагностику, технологии CAD/CAM и команду опытных специалистов в полном соответствии с международными стандартами стерилизации.",
      highlightsTitle: "В цифрах",
      defaultHighlights: [
        { value: "15+", label: "Лет опыта" },
        { value: "99.4%", label: "Удовлетворенность" },
        { value: "12 000+", label: "Успешных лечений" },
        { value: "3D CAD/CAM", label: "Цифровой дизайн улыбки" },
        { value: "Класс A+", label: "Стерилизация" },
        { value: "24/7", label: "Поддержка после лечения" },
      ],
      diagnosisEyebrow: "Оценка по каждому зубу",
      diagnosisTitle: "Обзор клинической диагностики",
      diagnosisSummaryLabel: "Общее клиническое заключение",
      dentalMapTitle: "Интерактивная анатомическая карта зубов (FDI)",
      dentalMapSubtitle:
        "Переключайтесь между текущей диагностикой и запланированными визитами, чтобы увидеть изменения шаг за шагом.",
      currentDiagnosisTab: "Текущий диагноз",
      allPlannedTab: "Весь план",
      rightSideLabel: "ПРАВАЯ (R)",
      leftSideLabel: "ЛЕВАЯ (L)",
      upperJaw: "Верхняя челюсть",
      lowerJaw: "Нижняя челюсть",
      allTeethToggleShow: "Показать все 32 зуба",
      allTeethToggleHide: "Только зубы с находками",
      allIntactSummary: "Все 32 зуба верхней и нижней челюсти клинически оценены как здоровые.",
      xrayLabel: "Панорамный рентген-снимок",
      xrayArchive: "Клинический архив",
      xrayZoomHint: "Нажмите для увеличения",
      guideEyebrow: "Памятка пациента",
      guideTitle: "Руководство по лечению, материалы и уход",
      guideSubtitle:
        "Краткое описание запланированных процедур, выбранных материалов и рекомендаций по уходу.",
      careNoteLabel: "Рекомендация:",
      allOn4Title: "Протокол немедленной нагрузки All-on-4©",
      allOn4Badge: "Биомеханический протокол",
      allOn4Points: [
        {
          title: "Немедленная стабильность",
          desc: "Импланты под углом равномерно распределяют жевательную нагрузку с первого дня.",
        },
        {
          title: "Временный протез в тот же день",
          desc: "Фиксированный временный мост обеспечивает комфорт улыбки и питания в период заживления.",
        },
      ],
      bridgeTitle: "Постоянный мост и протокол контроля",
      bridgeSubtitle:
        "Через 4–6 месяцев после остеоинтеграции изготавливается постоянный циркониевый мост без дополнительной операции.",
      checkupItems: [
        { title: "Стабильность имплантов", desc: "Подтверждение полной остеоинтеграции и надежной фиксации." },
        { title: "Здоровье десен и кости", desc: "Контроль окружающих тканей на отсутствие воспаления." },
        { title: "Целостность и прикус", desc: "Проверка баланса окклюзии и точной посадки." },
        { title: "Профессиональная гигиена", desc: "Профилактическая чистка вокруг имплантов." },
      ],
      materialsTitle: "Биосовместимые материалы",
      materialsBody:
        "Мы используем высокопрочный монолитный цирконий и керамику E-max: биосовместимые, цветостойкие и бережные к зубам-антагонистам.",
      aftercareTitle: "Уход после лечения",
      aftercareBody:
        "Соблюдайте рекомендации по гигиене и щадящей диете в первые дни и приходите на контрольные осмотры. При усилении дискомфорта свяжитесь с нами.",
      smileEyebrow: "Цифровой дизайн улыбки",
      smileTitle: "Целевая архитектура улыбки",
      smileSubtitle:
        "Спланирована с учетом пропорций лица, динамики губ и естественной прозрачности эмали.",
      smilePillars: [
        { title: "Золотое сечение", desc: "Эстетическая гармония с линией губ и симметрией лица." },
        { title: "Естественный оттенок", desc: "Керамика с прозрачностью натуральной зубной эмали." },
        { title: "Функциональный прикус", desc: "Сбалансированное смыкание и долговечный комфорт." },
      ],
      smileFooter:
        "Наша команда стремится точно реализовать этот дизайн улыбки на каждом этапе лечения.",
      experienceEyebrow: "Сервис клиники",
      experienceTitle: "Лаборатория, стандарты и размещение",
      tabLab: "Зубная лаборатория",
      tabAwards: "Награды и стандарты",
      tabHotel: "Отель и VIP-трансфер",
      labDefault:
        "Собственная и партнерская CAD/CAM-лаборатории изготавливают реставрации из циркония и керамики с микронной точностью.",
      defaultLabStats: [
        { value: "Микрон", label: "Точность CAD/CAM" },
        { value: "Класс A+", label: "Биосовместимый цирконий" },
        { value: "100%", label: "Цифровой процесс" },
      ],
      awardsDefault:
        "Международная аккредитация и строгие протоколы стерилизации класса A+ гарантируют безопасность на каждом этапе.",
      awardsPerks: [
        { value: "ISO", label: "Контроль качества" },
        { value: "Класс A+", label: "Стерилизация" },
        { value: "Сертиф.", label: "Премиум-материалы" },
      ],
      hotelDefaultTitle: "Проживание и VIP-трансфер",
      hotelDefaultText:
        "Для иногородних и иностранных пациентов мы организуем проживание в отелях 4–5★, VIP-трансфер и личное сопровождение.",
      hotelPerks: [
        { value: "VIP", label: "Трансфер аэропорт-клиника" },
        { value: "4–5★", label: "Отели-партнеры" },
        { value: "Консьерж", label: "Личный гид" },
      ],
      visitSubtotalLabel: "Промежуточный итог",
      unitPriceLabel: "За ед.",
      acceptBtn: "Подтвердить план онлайн",
      acceptedBtn: "План подтвержден",
      acceptModalTitle: "Цифровое подтверждение плана лечения",
      acceptModalDesc:
        "Введите ваше полное имя ниже, чтобы подтвердить ознакомление и согласие с планом лечения.",
      acceptInputLabel: "Полное имя (цифровая подпись)",
      acceptConfirmBtn: "Подтвердить",
      acceptCancelBtn: "Отмена",
      contactEyebrow: "Контакты клиники",
      contactTitle: "Свяжитесь с нами в любое время",
      addressLabel: "Адрес",
      phoneLabel: "Телефон",
      emailLabel: "Эл. почта",
      websiteLabel: "Веб-сайт",
      hoursLabel: "Часы работы",
      openMapLabel: "Открыть на карте",
      legalLabel: "Клиническое уведомление",
      defaultPatientName: "Уважаемый пациент",
      clinicFallbackName: "Наша клиника",
      leadCliniciansLabel: "Лечащие врачи",
      leadDoctorBadge: "Лечащий врач и главный специалист",
      dentistFallback: "Стоматолог",
      doctorAltFallback: "Врач",
      toothPrefix: "Зуб",
      noActiveTreatmentForTooth: "Для этого зуба активные процедуры не запланированы.",
      selectToothHint: "Нажмите на любой зуб на карте, чтобы увидеть подробности.",
      visitsSectionTitle: "Запланированные этапы и визиты",
      visitsSectionSubtitle:
        "Пошаговый график процедур по визитам, цены за единицу и промежуточные итоги",
      stagedSessionsUnit: "Этапных визитов",
      procedureListTitle: "Список процедур",
      noItemsInPlan: "В этот план лечения еще не добавлены процедуры.",
      noItemsInVisit: "Для этого визита процедуры не указаны.",
      treatmentFallback: "Процедура",
      qtyUnit: "шт.",
      packageIncludedBadge: "Включено в пакет",
      packageIncludedPrice: "Включено в пакет",
      grandSummaryTitle: "Сводка итоговой стоимости",
      subtotalLabel: "Промежуточный итог",
      specialDiscountLabel: "Специальная скидка клиники",
      grandTotalLabel: "Общая сумма",
      simBadge: "Интерактивная 3D-симуляция челюсти и зубов",
      simTitle: "Оцените свое лечение в 3D",
      simSubtitle:
        "Вращайте, приближайте и просматривайте этапы лечения шаг за шагом на анатомической модели из 32 зубов в 360°.",
      simTagAnatomy: "Анатомия 32 зубов",
      simTagMoves: "Пошаговые этапы",
      simTagControl: "Свободный обзор 360°",
      simPlannedMovesUnit: "Запланированных шагов",
      simLaunchBtn: "Запустить 3D-симуляцию",
      simModalTitle: "3D-симуляция челюсти и лечения",
      beforeAfterTitle: "Клинические результаты (До и После)",
      beforeAfterSubtitle: "Успешные результаты лечения и эстетики улыбки в схожих случаях",
      caseResultFallback: "Результат лечения",
      beforeLabel: "До",
      beforePhotoPlaceholder: "Фото до",
      afterLabel: "После",
      afterPhotoPlaceholder: "Фото после",
      investmentTitle: "Сводка стоимости лечения",
      vatIncludedBadge: "Официальная сумма (с НДС)",
      grandTotalVatLabel: "Общая сумма (с НДС)",
      downloadOfficialPdf: "Скачать официальный PDF",
      previewPdfTemplate: "Посмотреть шаблон PDF",
      reviewsTitle: "Проверенные отзывы пациентов",
      closeLabel: "Закрыть",
      acceptErrorDefault: "Не удалось сохранить подтверждение.",
      whatsappGreetingTemplate: (clinic, patient) =>
        `Здравствуйте, ${clinic}! Я ${patient}. Я ознакомился(ась) с планом лечения и хотел(а) бы связаться с вами.`,
    };
  }

  return {
    nav: {
      overview: "Özet",
      odontogram: "Diş Haritası",
      simulation: "3D Simülasyon",
      visits: "Seanslar",
      guide: "Rehber",
      clinic: "Klinik",
      investment: "Maliyet",
      contact: "İletişim",
    },
    verified: "Doğrulandı",
    whatsappCta: "WhatsApp İletişim",
    personalizedBadge: "Kişiye Özel Tedavi Planı",
    planAcceptedBadge: "Plan Onaylandı",
    dearPrefix: "Sayın",
    heroSubtitle:
      "Ağız ve diş sağlığınız için hazırlanan dijital tanı özeti, interaktif diş haritası, 3D simülasyon ve şeffaf tedavi planınız.",
    kpiVisits: "Tedavi Süreci",
    kpiProcedures: "İşlem Adedi",
    kpiDoctor: "Sorumlu Hekim",
    kpiTotal: "Toplam Tutar",
    planning: "Planlanıyor",
    inReview: "İncelemede",
    sessionsUnit: "Seans",
    proceduresUnit: "Prosedür",
    welcomeEyebrow: "Kliniğimizden Mesaj",
    coordinatorBadge: "Hasta Danışmanı & Koordinasyon",
    coordinatorSub: "Tedavi sürecinizin her adımında size özel birebir rehberlik",
    aboutEyebrow: "Klinik Standartlarımız",
    aboutTitle: "Kliniğimiz & Rakamlarla",
    aboutDefault:
      "Kliniğimiz; 3D tomografi, dijital ölçü ve CAD/CAM sistemleriyle ileri dental teknolojileri uzman hekim kadrosuyla bir araya getirir. Uluslararası sterilizasyon standartlarına tam uyum içinde sağlıklı ve kalıcı gülüşler tasarlıyoruz.",
    highlightsTitle: "Rakamlarla Kliniğimiz",
    defaultHighlights: [
      { value: "15+", label: "Yıllık Klinik Deneyim" },
      { value: "%99.4", label: "Hasta Memnuniyeti" },
      { value: "12.000+", label: "Başarılı Tedavi" },
      { value: "3D CAD/CAM", label: "Dijital Tasarım" },
      { value: "A+ Sınıfı", label: "Sterilizasyon" },
      { value: "7/24", label: "Tedavi Sonrası Destek" },
    ],
    diagnosisEyebrow: "Diş Bazlı Klinik Değerlendirme",
    diagnosisTitle: "Mevcut Ağız Durumu & Teşhis Özeti",
    diagnosisSummaryLabel: "Genel Klinik Değerlendirme",
    dentalMapTitle: "Anatomik FDI Diş Haritanız",
    dentalMapSubtitle:
      "Mevcut hekim teşhisi ile planlanan seanslar arasında geçiş yaparak dişlerinizdeki adım adım dönüşümü inceleyin.",
    currentDiagnosisTab: "Mevcut Durum (Teşhis)",
    allPlannedTab: "Tüm Tedavi",
    rightSideLabel: "SAĞ (R)",
    leftSideLabel: "SOL (L)",
    upperJaw: "Üst Çene",
    lowerJaw: "Alt Çene",
    allTeethToggleShow: "Tüm 32 Dişi Göster",
    allTeethToggleHide: "Sadece Bulgulu Dişleri Göster",
    allIntactSummary: "Üst ve alt çenedeki tüm dişler klinik olarak sağlam değerlendirilmiştir.",
    xrayLabel: "Panoramik Röntgen Radyografisi",
    xrayArchive: "Klinik Arşiv Kaydı",
    xrayZoomHint: "Büyütmek için tıklayın",
    guideEyebrow: "Hasta Bilgilendirme",
    guideTitle: "Tedavi Rehberi, Malzeme & Bakım",
    guideSubtitle:
      "Planınızda yer alan işlemlerin kısa klinik özeti, kullanılan materyaller ve tedavi sonrası bakım önerileri.",
    careNoteLabel: "Bakım önerisi:",
    allOn4Title: "All-on-4© Anında Yükleme Mimarisi",
    allOn4Badge: "Biyomekanik Protokol",
    allOn4Points: [
      {
        title: "Anında Stabilite",
        desc: "Özel açılarla yerleştirilen implantlar, çiğneme kuvvetlerini ilk günden dengeli biçimde karşılar.",
      },
      {
        title: "Aynı Gün Sabit Geçici Protez",
        desc: "İyileşme döneminde sabit geçici dişlerinizle günlük yaşamınıza ve beslenme konforunuza devam edersiniz.",
      },
    ],
    bridgeTitle: "Kalıcı Köprü & Kontrol Protokolü",
    bridgeSubtitle:
      "4–6 aylık kemik kaynaşması sonrası ek cerrahiye gerek kalmadan kalıcı zirkonyum köprünüz uygulanır.",
    checkupItems: [
      { title: "İmplant Stabilitesi", desc: "Çene kemiğiyle tam kaynaşma ve sabitliğin doğrulanması." },
      { title: "Diş Eti & Kemik Sağlığı", desc: "Enflamasyon veya kemik kaybına karşı doku kontrolü." },
      { title: "Köprü & Kapanış Uyumu", desc: "Oklüzyon dengesi, aşınma ve hassas temas ayarı." },
      { title: "Profesyonel Hijyen", desc: "İmplant çevresinde plak birikimini önleyen klinik bakım." },
    ],
    materialsTitle: "Biyouyumlu Materyal Seçimi",
    materialsBody:
      "İmplant üstü ve estetik restorasyonlarda yüksek dayanımlı monolitik zirkonyum ve E-max seramikler tercih edilir: biyouyumlu, renk sabit ve karşıt dişe naziktir.",
    aftercareTitle: "Tedavi Sonrası Bakım",
    aftercareBody:
      "İlk günlerde hekiminizin paylaştığı hijyen ve yumuşak beslenme önerilerine uyun, kontrol randevularınızı aksatmayın. Artan şişlik veya ağrıda kliniğimizle iletişime geçin.",
    smileEyebrow: "Dijital Gülüş Tasarımı",
    smileTitle: "Hedeflenen Gülüş Mimarisi",
    smileSubtitle:
      "Yüz oranlarınız, dudak dinamiğiniz ve doğal mine ışık geçirgenliği temel alınarak planlanmıştır.",
    smilePillars: [
      { title: "Altın Oran & Simetri", desc: "Gülüş hattı, dudak kavisi ve yüz morfolojisi ile estetik denge." },
      { title: "Doğal Doku & Renk", desc: "Doğal diş minesinin ışık yansımasını taklit eden seramik yüzey." },
      { title: "Fonksiyonel Uyum", desc: "Konforlu çiğneme, dengeli kapanış ve uzun ömürlü stabilite." },
    ],
    smileFooter:
      "Kliniğimiz, planlanan tedavi aşamalarında bu hedeflenen gülüş mimarisini eksiksiz uygulamayı taahhüt eder.",
    experienceEyebrow: "Klinik Deneyimi",
    experienceTitle: "Laboratuvar, Standartlar & Konaklama",
    tabLab: "Dijital Laboratuvar",
    tabAwards: "Ödüller & Standartlar",
    tabHotel: "Konaklama & VIP",
    labDefault:
      "Klinik içi ve anlaşmalı yüksek teknolojili CAD/CAM laboratuvarlarımızda restorasyonlarınız mikron düzeyinde hassasiyetle, biyouyumlu zirkonyum ve E-max bloklardan üretilir.",
    defaultLabStats: [
      { value: "Mikron", label: "CAD/CAM Hassasiyeti" },
      { value: "A+ Kalite", label: "Biyouyumlu Zirkonyum" },
      { value: "%100", label: "Dijital İş Akışı" },
    ],
    awardsDefault:
      "Kliniğimiz; uluslararası hasta güvenliği, A+ sınıfı sterilizasyon protokolleri ve klinik mükemmeliyet standartlarına tam uyumla hizmet vermektedir.",
    awardsPerks: [
      { value: "ISO", label: "Kalite Yönetimi" },
      { value: "A+ Sınıfı", label: "Sterilizasyon" },
      { value: "Sertifikalı", label: "1. Sınıf Materyal" },
    ],
    hotelDefaultTitle: "Konaklama & VIP Transfer",
    hotelDefaultText:
      "Şehir dışından ve yurt dışından gelen hastalarımız için anlaşmalı 4 ve 5 yıldızlı otellerde konaklama, VIP havalimanı-klinik transferi ve kişisel hasta danışmanı hizmeti sunulur.",
    hotelPerks: [
      { value: "VIP", label: "Havalimanı & Klinik Transferi" },
      { value: "4 & 5★", label: "Anlaşmalı Oteller" },
      { value: "Rehber", label: "Kişisel Tedavi Rehberi" },
    ],
    visitSubtotalLabel: "Seans Ara Toplamı",
    unitPriceLabel: "Birim",
    acceptBtn: "Planı Dijital Olarak Onayla",
    acceptedBtn: "Tedavi Planı Onaylandı",
    acceptModalTitle: "Tedavi Planı Dijital Onayı",
    acceptModalDesc:
      "Tedavi planını incelediğinizi ve onayladığınızı doğrulamak için adınızı ve soyadınızı girin.",
    acceptInputLabel: "Ad Soyad (Dijital İmza)",
    acceptConfirmBtn: "Onayı Tamamla",
    acceptCancelBtn: "Vazgeç",
    contactEyebrow: "Klinik İletişim",
    contactTitle: "Bize Dilediğiniz Zaman Ulaşın",
    addressLabel: "Adres",
    phoneLabel: "Telefon",
    emailLabel: "E-posta",
    websiteLabel: "Web Sitesi",
    hoursLabel: "Çalışma Saatleri",
    openMapLabel: "Haritada Aç",
    legalLabel: "Klinik Bilgilendirme",
    defaultPatientName: "Değerli Hastamız",
    clinicFallbackName: "Kliniğimiz",
    leadCliniciansLabel: "Sorumlu Hekimler",
    leadDoctorBadge: "Tedavi Sorumlusu & Başhekim",
    dentistFallback: "Diş Hekimi",
    doctorAltFallback: "Hekim",
    toothPrefix: "Diş",
    noActiveTreatmentForTooth: "Bu diş için aktif bir işlem planlanmamıştır.",
    selectToothHint: "Detayları görmek için diş haritasından herhangi bir dişe tıklayabilirsiniz.",
    visitsSectionTitle: "Planlanan Tedavi Aşamaları & Seanslar",
    visitsSectionSubtitle:
      "Uygulanacak prosedürlerin seans bazlı takvimi, birim fiyatları ve ara toplamları",
    stagedSessionsUnit: "Aşamalı Seans",
    procedureListTitle: "İşlem Listesi",
    noItemsInPlan: "Bu tedavi planına henüz işlem detayı eklenmemiş.",
    noItemsInVisit: "Bu seans için işlem detayı bulunmuyor.",
    treatmentFallback: "Tedavi",
    qtyUnit: "Adet",
    packageIncludedBadge: "Paket Dahili",
    packageIncludedPrice: "Paket Dahili",
    grandSummaryTitle: "Genel Toplam Özeti",
    subtotalLabel: "Ara Toplam",
    specialDiscountLabel: "Özel Klinik İndirimi",
    grandTotalLabel: "Genel Toplam",
    simBadge: "3D İnteraktif Çene & Diş Simülasyonu",
    simTitle: "Tedavinizi 3 Boyutlu Olarak Deneyimleyin",
    simSubtitle:
      "Planlanan tedavi aşamalarınızı 32 dişli çene anatomisi üzerinde 360 derece serbest açıyla döndürün, yakınlaştırın ve adım adım görselleştirin.",
    simTagAnatomy: "32 Dişli Çene Anatomisi",
    simTagMoves: "Adım Adım Hamleler",
    simTagControl: "360° Serbest Kontrol",
    simPlannedMovesUnit: "Planlanmış Hamle",
    simLaunchBtn: "3D Simülasyonu Başlat",
    simModalTitle: "3D Parametrik Çene & Diş Simülasyonu",
    beforeAfterTitle: "Klinik Vaka Dönüşümleri (Öncesi & Sonrası)",
    beforeAfterSubtitle:
      "Benzer endikasyonlardaki başarılı tedavi ve estetik gülüş sonuçlarımız",
    caseResultFallback: "Vaka Sonucu",
    beforeLabel: "Öncesi",
    beforePhotoPlaceholder: "Öncesi Fotoğraf",
    afterLabel: "Sonrası",
    afterPhotoPlaceholder: "Sonrası Fotoğraf",
    investmentTitle: "Tedavi Yatırım Özeti",
    vatIncludedBadge: "KDV Dahil Resmi Tutar",
    grandTotalVatLabel: "Genel Toplam (KDV Dahil)",
    downloadOfficialPdf: "Resmi PDF Teklifini İndir",
    previewPdfTemplate: "PDF Şablonunu İncele",
    reviewsTitle: "Doğrulanmış Hasta Değerlendirmeleri",
    closeLabel: "Kapat",
    acceptErrorDefault: "Onay kaydedilemedi.",
    whatsappGreetingTemplate: (clinic, patient) =>
      `Merhaba ${clinic}, ben ${patient}. Bana iletilen tedavi planımı inceledim, görüşmek istiyorum.`,
  };
}
