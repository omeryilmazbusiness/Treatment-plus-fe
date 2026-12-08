import type { Locale } from "@/shared/locale";

export const STANDARD_TREATMENT_NAMES: Readonly<
  Record<string, Readonly<Record<Locale, string>>>
> = {
  TR01: {
    tr: "Kompozit Dolgu (Estetik)",
    en: "Composite Filling (Aesthetic)",
    ar: "حشوة كومبوزيت تجميلية",
    ru: "Композитная пломба (эстетическая)",
  },
  TR02: {
    tr: "Kanal Tedavisi (Endodonti)",
    en: "Root Canal Treatment (Endodontics)",
    ar: "علاج جذور الأسنان (عصب)",
    ru: "Лечение корневых каналов (эндодонтия)",
  },
  TR03: {
    tr: "Zirkonyum Porselen Kron",
    en: "Zirconia Porcelain Crown",
    ar: "تاج زيركون بورسلين",
    ru: "Циркониевая фарфоровая коронка",
  },
  TR04: {
    tr: "Dental İmplant Tedavisi",
    en: "Dental Implant Treatment",
    ar: "زراعة الأسنان",
    ru: "Дентальная имплантация",
  },
  TR05: {
    tr: "Panoramik Röntgen (Paket İçi)",
    en: "Panoramic X-Ray (Included)",
    ar: "أشعة بانورامية للأسنان",
    ru: "Панорамный рентген (ОПТГ)",
  },
  TR06: {
    tr: "Diş Çekimi (Cerrahi Ekstraksiyon)",
    en: "Tooth Extraction (Surgical)",
    ar: "خلع الأسنان الجراحي",
    ru: "Удаление зуба (хирургическое)",
  },
  TR07: {
    tr: "Multi-Unit Abutment & İyileşme Başlığı",
    en: "Multi-Unit Abutment & Healing Cap",
    ar: "دعامة متعددة الوحدات وغطاء التئام",
    ru: "Мультиюнит-абатмент и формирователь десны",
  },
  TR08: {
    tr: "Fissür Örtücü (Koruyucu Sealant)",
    en: "Fissure Sealant (Preventive)",
    ar: "حشوة وقائية للشقوق (سيلانت)",
    ru: "Герметизация фиссур",
  },
  TR09: {
    tr: "Lamina Veneer (Yaprak Porselen)",
    en: "Porcelain Laminate Veneer",
    ar: "عدسات الفينير (قشور الخزف)",
    ru: "Керамические виниры (ламинаты)",
  },
  TR10: {
    tr: "Kalıcı Zirkonyum Köprü Protezi",
    en: "Permanent Zirconia Bridge Prosthesis",
    ar: "جسر زيركون دائم",
    ru: "Постоянный циркониевый мостовидный протез",
  },
  TR11: {
    tr: "Diş Taşı Temizliği (Detertraj & Polisaj)",
    en: "Dental Scaling & Polishing",
    ar: "تنظيف الجير وتلميع الأسنان",
    ru: "Профессиональная чистка зубов (скейлинг и полировка)",
  },
  TR12: {
    tr: "Ofis Tipi Diş Beyazlatma (Bleaching)",
    en: "In-Office Teeth Whitening (Bleaching)",
    ar: "تبييض الأسنان بالعيادة",
    ru: "Кабинетное отбеливание зубов",
  },
  TR13: {
    tr: "Sinüs Lifting & Kemik Grefti",
    en: "Sinus Lifting & Bone Graft",
    ar: "رفع الجيب الفكي وتطعيم العظم",
    ru: "Синус-лифтинг и костная пластика",
  },
};

/**
 * Localizes standard seeded catalog treatment names (TR01–TR13) for display in
 * the active UI locale. Custom treatments or clinic-renamed treatments are
 * returned unchanged.
 */
export function localizeTreatmentName(
  code: string | undefined,
  name: string,
  locale: Locale
): string {
  const trimmed = (name ?? "").trim();
  const key = (code ?? "").trim().toUpperCase();
  const entry = STANDARD_TREATMENT_NAMES[key];
  if (entry) {
    // Preserve custom clinic renames; translate only when still matching a default label
    const isDefaultName =
      trimmed === entry.tr ||
      trimmed === entry.en ||
      trimmed === entry.ar ||
      trimmed === entry.ru;
    return isDefaultName ? entry[locale] : name;
  }
  // Fallback: match by exact default treatment name when catalog code isn't present on plan item
  for (const candidate of Object.values(STANDARD_TREATMENT_NAMES)) {
    if (
      trimmed === candidate.tr ||
      trimmed === candidate.en ||
      trimmed === candidate.ar ||
      trimmed === candidate.ru
    ) {
      return candidate[locale];
    }
  }
  return name;
}

/**
 * Localizes auto-generated default visit titles (e.g. "1. Seans: Muayene & Tedavi" or "1. Seans").
 * Custom user-edited visit titles are returned unchanged.
 */
export function localizeDefaultVisitTitle(title: string, locale: Locale): string {
  const trimmed = (title ?? "").trim();
  const examMatch = /^(\d+)\.\s*Seans:\s*Muayene\s*&\s*Tedavi$/i.exec(trimmed);
  if (examMatch) {
    const n = examMatch[1];
    switch (locale) {
      case "en":
        return `Visit ${n}: Exam & Treatment`;
      case "ru":
        return `Визит ${n}: Осмотр и лечение`;
      case "ar":
        return `الجلسة ${n}: الفحص والعلاج`;
      default:
        return `${n}. Seans: Muayene & Tedavi`;
    }
  }
  const simpleMatch = /^(\d+)\.\s*Seans$/i.exec(trimmed);
  if (simpleMatch) {
    const n = simpleMatch[1];
    switch (locale) {
      case "en":
        return `Visit ${n}`;
      case "ru":
        return `Визит ${n}`;
      case "ar":
        return `الجلسة ${n}`;
      default:
        return `${n}. Seans`;
    }
  }
  return title;
}
