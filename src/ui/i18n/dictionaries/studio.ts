import type { Locale } from "@/shared/locale";

export interface StudioDictionary {
  readonly steps: {
    readonly diagnosis: string;
    readonly treatments: string;
    readonly sessions: string;
    readonly animation: string;
    readonly ai_summary: string;
    readonly overview: string;
  };
  readonly continueTo: {
    readonly diagnosis: string;
    readonly treatments: string;
    readonly sessions: string;
    readonly animation: string;
    readonly ai_summary: string;
  };
  readonly actions: {
    readonly save: string;
    readonly saving: string;
    readonly saved: string;
    readonly share: string;
    readonly downloadPdf: string;
    readonly backToPlans: string;
    readonly undo: string;
    readonly redo: string;
  };
  readonly simulation: {
    readonly restart: string;
    readonly previous: string;
    readonly play: string;
    readonly pause: string;
    readonly next: string;
    readonly exportVideoTitle: string;
    readonly planTab: string;
    readonly tourTab: string;
  };
}

export const STUDIO_DICT: Readonly<Record<Locale, StudioDictionary>> = {
  tr: {
    steps: {
      diagnosis: "Teşhis",
      treatments: "Tedavi",
      sessions: "Seanslar",
      animation: "3D",
      ai_summary: "Belge Ayarları",
      overview: "Sunum",
    },
    continueTo: {
      diagnosis: "Tedavi Planına Geç",
      treatments: "Seanslara Geç",
      sessions: "3D Simülasyona Geç",
      animation: "Belge Ayarlarına Geç",
      ai_summary: "Hasta Sunumuna Geç",
    },
    actions: {
      save: "Kaydet",
      saving: "Kaydediliyor...",
      saved: "Kaydedildi",
      share: "Paylaş",
      downloadPdf: "PDF İndir",
      backToPlans: "Planlara Dön",
      undo: "Geri Al",
      redo: "İleri Al",
    },
    simulation: {
      restart: "Başa dön",
      previous: "Önceki",
      play: "Oynat",
      pause: "Duraklat",
      next: "Sonraki",
      exportVideoTitle: "1080p video indir",
      planTab: "Plan",
      tourTab: "Tur",
    },
  },
  en: {
    steps: {
      diagnosis: "Diagnosis",
      treatments: "Treatments",
      sessions: "Visits",
      animation: "3D",
      ai_summary: "Document",
      overview: "Presentation",
    },
    continueTo: {
      diagnosis: "Continue to Treatments",
      treatments: "Continue to Visits",
      sessions: "Continue to 3D Simulation",
      animation: "Continue to Document Settings",
      ai_summary: "Continue to Presentation",
    },
    actions: {
      save: "Save",
      saving: "Saving...",
      saved: "Saved",
      share: "Share",
      downloadPdf: "Download PDF",
      backToPlans: "Back to Plans",
      undo: "Undo",
      redo: "Redo",
    },
    simulation: {
      restart: "Restart",
      previous: "Previous",
      play: "Play",
      pause: "Pause",
      next: "Next",
      exportVideoTitle: "Download 1080p video",
      planTab: "Plan",
      tourTab: "Tour",
    },
  },
  ar: {
    steps: {
      diagnosis: "التشخيص",
      treatments: "العلاجات",
      sessions: "الجلسات",
      animation: "ثلاثي الأبعاد",
      ai_summary: "إعدادات المستند",
      overview: "العرض",
    },
    continueTo: {
      diagnosis: "المتابعة إلى العلاجات",
      treatments: "المتابعة إلى الجلسات",
      sessions: "المتابعة إلى المحاكاة ثلاثية الأبعاد",
      animation: "المتابعة إلى إعدادات المستند",
      ai_summary: "المتابعة إلى عرض المريض",
    },
    actions: {
      save: "حفظ",
      saving: "جارٍ الحفظ...",
      saved: "تم الحفظ",
      share: "مشاركة",
      downloadPdf: "تنزيل PDF",
      backToPlans: "العودة إلى الخطط",
      undo: "تراجع",
      redo: "إعادة",
    },
    simulation: {
      restart: "إعادة التشغيل",
      previous: "السابق",
      play: "تشغيل",
      pause: "إيقاف مؤقت",
      next: "التالي",
      exportVideoTitle: "تنزيل فيديو 1080p",
      planTab: "الخطة",
      tourTab: "جولة",
    },
  },
  ru: {
    steps: {
      diagnosis: "Диагностика",
      treatments: "Лечение",
      sessions: "Визиты",
      animation: "3D",
      ai_summary: "Документ",
      overview: "Презентация",
    },
    continueTo: {
      diagnosis: "Перейти к лечению",
      treatments: "Перейти к визитам",
      sessions: "Перейти к 3D-симуляции",
      animation: "Перейти к настройкам документа",
      ai_summary: "Перейти к презентации",
    },
    actions: {
      save: "Сохранить",
      saving: "Сохранение...",
      saved: "Сохранено",
      share: "Поделиться",
      downloadPdf: "Скачать PDF",
      backToPlans: "К планам",
      undo: "Отменить",
      redo: "Повторить",
    },
    simulation: {
      restart: "Сначала",
      previous: "Назад",
      play: "Воспроизвести",
      pause: "Пауза",
      next: "Далее",
      exportVideoTitle: "Скачать видео 1080p",
      planTab: "План",
      tourTab: "Тур",
    },
  },
};
