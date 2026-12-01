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
      welcomeEyebrow: "Message from Your Clinician",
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
    welcomeEyebrow: "Hekiminizden Mesaj",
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
  };
}
