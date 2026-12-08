import type { Locale } from "@/shared/locale";
import type { ToothCondition } from "@/ui/treatment-studio/types";

export interface StudioUiCopy {
  readonly header: {
    readonly general: string;
    readonly visitsCount: (n: number) => string;
    readonly itemsCount: (n: number) => string;
    readonly unlockToEdit: string;
    readonly unlocking: string;
    readonly saving: string;
    readonly saved: string;
    readonly save: string;
  };
  readonly odontogram: {
    readonly upperJaw: string;
    readonly lowerJaw: string;
    readonly rightQ1: string;
    readonly leftQ2: string;
    readonly rightQ4: string;
    readonly leftQ3: string;
    readonly occlusalPlane: string;
    readonly conditionFull: Record<ToothCondition, string>;
    readonly conditionShort: Record<ToothCondition, string>;
  };
  readonly diagnosis: {
    readonly title: string;
    readonly selectTooth: string;
    readonly selectedTeethCount: (n: number) => string;
    readonly done: string;
    readonly xray: string;
    readonly generalNotes: string;
    readonly notesPlaceholder: string;
    readonly upperPrefix: string;
    readonly lowerPrefix: string;
  };
  readonly treatments: {
    readonly title: string;
    readonly clearTreatment: string;
    readonly selectTooth: string;
    readonly selectedTeethCount: (n: number) => string;
    readonly searchPlaceholder: string;
    readonly done: string;
    readonly treatmentPlan: string;
    readonly addedTreatments: string;
    readonly qtyUnit: string;
    readonly emptyAdded: string;
    readonly noCatalogMatch: string;
  };
  readonly sessions: {
    readonly selectDate: string;
    readonly subtotalPrefix: string;
    readonly colProcedure: string;
    readonly colVisit: string;
    readonly colTooth: string;
    readonly colQty: string;
    readonly colUnitPrice: string;
    readonly colTotal: string;
    readonly visitNotePlaceholder: string;
    readonly discountsTitle: string;
    readonly noDiscounts: string;
    readonly addDiscount: string;
    readonly addVisit: string;
    readonly invoiceSummaryTitle: string;
    readonly invoiceSummarySubtitle: string;
    readonly itemsBadge: (n: number) => string;
    readonly colService: string;
    readonly toothPrefix: string;
    readonly qtyUnit: string;
    readonly subtotalLabel: string;
    readonly totalDiscountLabel: string;
    readonly grandTotalLabel: string;
  };
  readonly simulation: {
    readonly scheduleTitle: string;
    readonly noSteps: string;
  };
  readonly document: {
    readonly responsibleDoctors: (n: number) => string;
    readonly noDoctors: string;
    readonly documentSettings: string;
    readonly documentSettingsHint: string;
    readonly documentLockedHint: string;
    readonly documentLanguage: string;
    readonly currency: string;
    readonly theme: string;
  };
  readonly presentation: {
    readonly comprehensiveTitle: string;
    readonly comprehensiveDesc: string;
    readonly downloadPdf: string;
    readonly preparingPdf: string;
    readonly interactiveWebTitle: string;
    readonly directAccessBadge: string;
    readonly interactiveWebDesc: string;
    readonly share: string;
    readonly createLink: string;
    readonly copied: string;
    readonly viewsCount: (n: number) => string;
    readonly lastViewedPrefix: string;
    readonly clinicWelcomeTitle: string;
    readonly responsibleDoctor: string;
    readonly clinicName: string;
    readonly contactPhone: string;
    readonly totalBudget: string;
    readonly webTab: string;
    readonly pdfTab: string;
  };
}

export const STUDIO_UI_DICT: Readonly<Record<Locale, StudioUiCopy>> = {
  tr: {
    header: {
      general: "Genel",
      visitsCount: (n) => `${n} Seans`,
      itemsCount: (n) => `${n} Kalem`,
      unlockToEdit: "Kilidi Aç (Düzenle)",
      unlocking: "Açılıyor...",
      saving: "Kaydediliyor...",
      saved: "Kaydedildi",
      save: "Kaydet",
    },
    odontogram: {
      upperJaw: "ÜST ÇENE (MAKSİLLA)",
      lowerJaw: "ALT ÇENE (MANDİBULA)",
      rightQ1: "Sağ (Q1)",
      leftQ2: "Sol (Q2)",
      rightQ4: "Sağ (Q4)",
      leftQ3: "Sol (Q3)",
      occlusalPlane: "OKLÜZAL DÜZLEM",
      conditionFull: {
        intact: "Sağlam",
        missing: "Eksik Diş",
        filled: "Dolgulu",
        caries: "Çürük",
        root_canal: "Kanal Tedavili",
        implant: "İmplant",
        crown: "Kuron",
        bridge: "Köprü",
      },
      conditionShort: {
        intact: "",
        missing: "Eksik",
        filled: "Dolgu",
        caries: "Çürük",
        root_canal: "Kanal",
        implant: "İmplant",
        crown: "Kuron",
        bridge: "Köprü",
      },
    },
    diagnosis: {
      title: "Teşhis",
      selectTooth: "Diş seç",
      selectedTeethCount: (n) => `${n} diş seçili`,
      done: "Tamam",
      xray: "Röntgen",
      generalNotes: "Genel Notlar",
      notesPlaceholder: "Klinik gözlemler ve genel teşhis notları...",
      upperPrefix: "Üst",
      lowerPrefix: "Alt",
    },
    treatments: {
      title: "Tedavi",
      clearTreatment: "Tedavi Temizle",
      selectTooth: "Diş seç",
      selectedTeethCount: (n) => `${n} diş seçili`,
      searchPlaceholder: "Ara...",
      done: "Tamam",
      treatmentPlan: "Tedavi Planı",
      addedTreatments: "Eklenen Tedaviler",
      qtyUnit: "adet",
      emptyAdded: "Henüz tedavi eklenmedi.",
      noCatalogMatch: "Eşleşen tedavi bulunamadı.",
    },
    sessions: {
      selectDate: "Tarih seçin",
      subtotalPrefix: "Ara Toplam:",
      colProcedure: "İŞLEM / TEDAVİ",
      colVisit: "SEANS",
      colTooth: "DİŞ (FDI)",
      colQty: "ADET",
      colUnitPrice: "BİRİM FİYAT",
      colTotal: "TUTAR",
      visitNotePlaceholder: "Seans notu / hekim açıklaması ekleyin (opsiyonel)...",
      discountsTitle: "İNDİRİMLER & İSKONTOLAR",
      noDiscounts: "Bu plana henüz özel indirim uygulanmadı.",
      addDiscount: "İndirim Ekle",
      addVisit: "Seans Ekle",
      invoiceSummaryTitle: "Fatura & Hesap Özeti",
      invoiceSummarySubtitle: "Resmi kuruş hassasiyetli tutarlar",
      itemsBadge: (n) => `${n} Kalem`,
      colService: "HİZMET / İŞLEM",
      toothPrefix: "Diş:",
      qtyUnit: "Adet",
      subtotalLabel: "Ara Toplam:",
      totalDiscountLabel: "Toplam İndirim:",
      grandTotalLabel: "GENEL TOPLAM (KDV DAHİL)",
    },
    simulation: {
      scheduleTitle: "Takvim",
      noSteps: "Simülasyon için tedavi ekleyin.",
    },
    document: {
      responsibleDoctors: (n) => `SORUMLU HEKİMLER (${n})`,
      noDoctors: "Kayıtlı hekim bulunmuyor.",
      documentSettings: "Belge Ayarları",
      documentSettingsHint: "Yalnızca bu planın PDF ve web sunumuna yansır",
      documentLockedHint: "Belge kilitli; düzenlemek için kilidi açın.",
      documentLanguage: "Belge Dili",
      currency: "Para Birimi",
      theme: "Tema",
    },
    presentation: {
      comprehensiveTitle: "Kapsamlı Hasta Sunumu",
      comprehensiveDesc: "Kapak, klinik ve hekim tanıtımı, odontogram, seanslar, 3D görselleştirme, lab ve otel",
      downloadPdf: "PDF İndir",
      preparingPdf: "Hazırlanıyor...",
      interactiveWebTitle: "İnteraktif Web Sunumu",
      directAccessBadge: "Şifresiz Doğrudan Erişim",
      interactiveWebDesc: "Hastaya özel 3D tedavi simülasyonu ve mobil deneyim",
      share: "Paylaş",
      createLink: "Sunum Linki Oluştur",
      copied: "Kopyalandı",
      viewsCount: (n) => `${n} Görüntülenme`,
      lastViewedPrefix: "Son:",
      clinicWelcomeTitle: "Klinik & Karşılama Bilgileri",
      responsibleDoctor: "Sorumlu Hekim",
      clinicName: "Klinik Adı",
      contactPhone: "İletişim Tel",
      totalBudget: "Toplam Bütçe",
      webTab: "Web",
      pdfTab: "PDF",
    },
  },
  en: {
    header: {
      general: "General",
      visitsCount: (n) => `${n} ${n === 1 ? "Visit" : "Visits"}`,
      itemsCount: (n) => `${n} ${n === 1 ? "Item" : "Items"}`,
      unlockToEdit: "Unlock (Edit)",
      unlocking: "Unlocking...",
      saving: "Saving...",
      saved: "Saved",
      save: "Save",
    },
    odontogram: {
      upperJaw: "UPPER JAW (MAXILLA)",
      lowerJaw: "LOWER JAW (MANDIBLE)",
      rightQ1: "Right (Q1)",
      leftQ2: "Left (Q2)",
      rightQ4: "Right (Q4)",
      leftQ3: "Left (Q3)",
      occlusalPlane: "OCCLUSAL PLANE",
      conditionFull: {
        intact: "Intact",
        missing: "Missing Tooth",
        filled: "Filled",
        caries: "Caries",
        root_canal: "Root Canal",
        implant: "Implant",
        crown: "Crown",
        bridge: "Bridge",
      },
      conditionShort: {
        intact: "",
        missing: "Missing",
        filled: "Filled",
        caries: "Caries",
        root_canal: "Canal",
        implant: "Implant",
        crown: "Crown",
        bridge: "Bridge",
      },
    },
    diagnosis: {
      title: "Diagnosis",
      selectTooth: "Select tooth",
      selectedTeethCount: (n) => `${n} teeth selected`,
      done: "Done",
      xray: "X-Ray",
      generalNotes: "General Notes",
      notesPlaceholder: "Clinical observations and general diagnosis notes...",
      upperPrefix: "Upper",
      lowerPrefix: "Lower",
    },
    treatments: {
      title: "Treatment",
      clearTreatment: "Clear Treatment",
      selectTooth: "Select tooth",
      selectedTeethCount: (n) => `${n} teeth selected`,
      searchPlaceholder: "Search...",
      done: "Done",
      treatmentPlan: "Treatment Plan",
      addedTreatments: "Added Treatments",
      qtyUnit: "qty",
      emptyAdded: "No treatments added yet.",
      noCatalogMatch: "No matching treatments found.",
    },
    sessions: {
      selectDate: "Select date",
      subtotalPrefix: "Subtotal:",
      colProcedure: "PROCEDURE / TREATMENT",
      colVisit: "VISIT",
      colTooth: "TOOTH (FDI)",
      colQty: "QTY",
      colUnitPrice: "UNIT PRICE",
      colTotal: "AMOUNT",
      visitNotePlaceholder: "Add visit note / clinician remarks (optional)...",
      discountsTitle: "DISCOUNTS",
      noDiscounts: "No custom discounts applied to this plan yet.",
      addDiscount: "Add Discount",
      addVisit: "Add Visit",
      invoiceSummaryTitle: "Invoice & Account Summary",
      invoiceSummarySubtitle: "Exact cent-precision totals",
      itemsBadge: (n) => `${n} ${n === 1 ? "Item" : "Items"}`,
      colService: "SERVICE / PROCEDURE",
      toothPrefix: "Tooth:",
      qtyUnit: "Qty",
      subtotalLabel: "Subtotal:",
      totalDiscountLabel: "Total Discount:",
      grandTotalLabel: "GRAND TOTAL (VAT INCL.)",
    },
    simulation: {
      scheduleTitle: "Schedule",
      noSteps: "Add treatments to preview simulation.",
    },
    document: {
      responsibleDoctors: (n) => `RESPONSIBLE CLINICIANS (${n})`,
      noDoctors: "No registered clinicians found.",
      documentSettings: "Document Settings",
      documentSettingsHint: "Applies only to this plan's PDF and web presentation",
      documentLockedHint: "Document is locked; unlock to edit.",
      documentLanguage: "Document Language",
      currency: "Currency",
      theme: "Theme",
    },
    presentation: {
      comprehensiveTitle: "Comprehensive Patient Presentation",
      comprehensiveDesc: "Cover, clinic & clinician intro, odontogram, visits, 3D visualization, lab & hotel",
      downloadPdf: "Download PDF",
      preparingPdf: "Preparing...",
      interactiveWebTitle: "Interactive Web Presentation",
      directAccessBadge: "Direct Passwordless Access",
      interactiveWebDesc: "Personalized 3D treatment simulation and mobile experience",
      share: "Share",
      createLink: "Create Presentation Link",
      copied: "Copied",
      viewsCount: (n) => `${n} Views`,
      lastViewedPrefix: "Last:",
      clinicWelcomeTitle: "Clinic & Welcome Details",
      responsibleDoctor: "Responsible Clinician",
      clinicName: "Clinic Name",
      contactPhone: "Contact Phone",
      totalBudget: "Total Budget",
      webTab: "Web",
      pdfTab: "PDF",
    },
  },
  ru: {
    header: {
      general: "Общий",
      visitsCount: (n) => `${n} визит.`,
      itemsCount: (n) => `${n} поз.`,
      unlockToEdit: "Разблокировать (Ред.)",
      unlocking: "Открытие...",
      saving: "Сохранение...",
      saved: "Сохранено",
      save: "Сохранить",
    },
    odontogram: {
      upperJaw: "ВЕРХНЯЯ ЧЕЛЮСТЬ (МАКСИЛЛА)",
      lowerJaw: "НИЖНЯЯ ЧЕЛЮСТЬ (МАНДИБУЛА)",
      rightQ1: "Прав. (Q1)",
      leftQ2: "Лев. (Q2)",
      rightQ4: "Прав. (Q4)",
      leftQ3: "Лев. (Q3)",
      occlusalPlane: "ОККЛЮЗИОННАЯ ПЛОСКОСТЬ",
      conditionFull: {
        intact: "Здоров",
        missing: "Отсутствует",
        filled: "Пломба",
        caries: "Кариес",
        root_canal: "Канал",
        implant: "Имплант",
        crown: "Коронка",
        bridge: "Мост",
      },
      conditionShort: {
        intact: "",
        missing: "Нет",
        filled: "Пломба",
        caries: "Кариес",
        root_canal: "Канал",
        implant: "Имплант",
        crown: "Коронка",
        bridge: "Мост",
      },
    },
    diagnosis: {
      title: "Диагностика",
      selectTooth: "Выберите зуб",
      selectedTeethCount: (n) => `Выбрано зубов: ${n}`,
      done: "Готово",
      xray: "Рентген",
      generalNotes: "Общие заметки",
      notesPlaceholder: "Клинические наблюдения и общие заметки...",
      upperPrefix: "Верх",
      lowerPrefix: "Низ",
    },
    treatments: {
      title: "Лечение",
      clearTreatment: "Очистить лечение",
      selectTooth: "Выберите зуб",
      selectedTeethCount: (n) => `Выбрано зубов: ${n}`,
      searchPlaceholder: "Поиск...",
      done: "Готово",
      treatmentPlan: "План лечения",
      addedTreatments: "Добавленные процедуры",
      qtyUnit: "шт.",
      emptyAdded: "Процедуры ещё не добавлены.",
      noCatalogMatch: "Совпадающие процедуры не найдены.",
    },
    sessions: {
      selectDate: "Выберите дату",
      subtotalPrefix: "Подытог:",
      colProcedure: "ПРОЦЕДУРА / ЛЕЧЕНИЕ",
      colVisit: "ВИЗИТ",
      colTooth: "ЗУБ (FDI)",
      colQty: "КОЛ-ВО",
      colUnitPrice: "ЦЕНА ЗА ЕД.",
      colTotal: "СУММА",
      visitNotePlaceholder: "Добавьте заметку к визиту / комментарий врача (необязательно)...",
      discountsTitle: "СКИДКИ",
      noDiscounts: "К этому плану пока не применены скидки.",
      addDiscount: "Добавить скидку",
      addVisit: "Добавить визит",
      invoiceSummaryTitle: "Счёт и итоговый расчёт",
      invoiceSummarySubtitle: "Точный расчёт стоимости",
      itemsBadge: (n) => `${n} поз.`,
      colService: "УСЛУГА / ПРОЦЕДУРА",
      toothPrefix: "Зуб:",
      qtyUnit: "шт.",
      subtotalLabel: "Подытог:",
      totalDiscountLabel: "Итого скидка:",
      grandTotalLabel: "ИТОГО К ОПЛАТЕ (С НДС)",
    },
    simulation: {
      scheduleTitle: "График",
      noSteps: "Добавьте процедуры для 3D-симуляции.",
    },
    document: {
      responsibleDoctors: (n) => `ОТВЕТСТВЕННЫЕ ВРАЧИ (${n})`,
      noDoctors: "Зарегистрированные врачи не найдены.",
      documentSettings: "Настройки документа",
      documentSettingsHint: "Применяется только к PDF и веб-презентации этого плана",
      documentLockedHint: "Документ заблокирован; разблокируйте для редактирования.",
      documentLanguage: "Язык документа",
      currency: "Валюта",
      theme: "Тема",
    },
    presentation: {
      comprehensiveTitle: "Полная презентация для пациента",
      comprehensiveDesc: "Обложка, клиника и врач, одонтограмма, визиты, 3D-визуализация, лаборатория и отель",
      downloadPdf: "Скачать PDF",
      preparingPdf: "Подготовка...",
      interactiveWebTitle: "Интерактивная веб-презентация",
      directAccessBadge: "Прямой доступ без пароля",
      interactiveWebDesc: "Персональная 3D-симуляция лечения и мобильный формат",
      share: "Поделиться",
      createLink: "Создать ссылку",
      copied: "Скопировано",
      viewsCount: (n) => `${n} просмотров`,
      lastViewedPrefix: "Посл.:",
      clinicWelcomeTitle: "Информация о клинике",
      responsibleDoctor: "Ответственный врач",
      clinicName: "Название клиники",
      contactPhone: "Телефон",
      totalBudget: "Общий бюджет",
      webTab: "Веб",
      pdfTab: "PDF",
    },
  },
  ar: {
    header: {
      general: "عام",
      visitsCount: (n) => `${n} جلسات`,
      itemsCount: (n) => `${n} بنود`,
      unlockToEdit: "فتح القفل (تعديل)",
      unlocking: "جارٍ الفتح...",
      saving: "جارٍ الحفظ...",
      saved: "تم الحفظ",
      save: "حفظ",
    },
    odontogram: {
      upperJaw: "الفك العلوي (MAXILLA)",
      lowerJaw: "الفك السفلي (MANDIBLE)",
      rightQ1: "يمين (Q1)",
      leftQ2: "يسار (Q2)",
      rightQ4: "يمين (Q4)",
      leftQ3: "يسار (Q3)",
      occlusalPlane: "المستوى الإطباقي",
      conditionFull: {
        intact: "سليم",
        missing: "سن مفقود",
        filled: "حشوة",
        caries: "تسوس",
        root_canal: "علاج عصب",
        implant: "زراعة",
        crown: "تاج",
        bridge: "جسر",
      },
      conditionShort: {
        intact: "",
        missing: "مفقود",
        filled: "حشوة",
        caries: "تسوس",
        root_canal: "عصب",
        implant: "زراعة",
        crown: "تاج",
        bridge: "جسر",
      },
    },
    diagnosis: {
      title: "التشخيص",
      selectTooth: "اختر السن",
      selectedTeethCount: (n) => `تم اختيار ${n} أسنان`,
      done: "تم",
      xray: "الأشعة",
      generalNotes: "ملاحظات عامة",
      notesPlaceholder: "الملاحظات السريرية والتشخيص العام...",
      upperPrefix: "علوي",
      lowerPrefix: "سفلي",
    },
    treatments: {
      title: "العلاج",
      clearTreatment: "مسح العلاج",
      selectTooth: "اختر السن",
      selectedTeethCount: (n) => `تم اختيار ${n} أسنان`,
      searchPlaceholder: "بحث...",
      done: "تم",
      treatmentPlan: "خطة العلاج",
      addedTreatments: "العلاجات المضافة",
      qtyUnit: "عدد",
      emptyAdded: "لم تتم إضافة علاجات بعد.",
      noCatalogMatch: "لم يتم العثور على علاجات مطابقة.",
    },
    sessions: {
      selectDate: "اختر التاريخ",
      subtotalPrefix: "المجموع الفرعي:",
      colProcedure: "الإجراء / العلاج",
      colVisit: "الجلسة",
      colTooth: "السن (FDI)",
      colQty: "الكمية",
      colUnitPrice: "سعر الوحدة",
      colTotal: "المبلغ",
      visitNotePlaceholder: "أضف ملاحظة الجلسة / توضيح الطبيب (اختياري)...",
      discountsTitle: "الخصومات والتخفيضات",
      noDiscounts: "لم يتم تطبيق خصومات خاصة على هذه الخطة بعد.",
      addDiscount: "إضافة خصم",
      addVisit: "إضافة جلسة",
      invoiceSummaryTitle: "ملخص الفاتورة والحساب",
      invoiceSummarySubtitle: "مبالغ دقيقة ومعتمدة",
      itemsBadge: (n) => `${n} بنود`,
      colService: "الخدمة / الإجراء",
      toothPrefix: "السن:",
      qtyUnit: "عدد",
      subtotalLabel: "المجموع الفرعي:",
      totalDiscountLabel: "إجمالي الخصم:",
      grandTotalLabel: "الإجمالي النهائي (شامل الضريبة)",
    },
    simulation: {
      scheduleTitle: "الجدول",
      noSteps: "أضف علاجات لعرض المحاكاة ثلاثية الأبعاد.",
    },
    document: {
      responsibleDoctors: (n) => `الأطباء المسؤولون (${n})`,
      noDoctors: "لا يوجد أطباء مسجلون.",
      documentSettings: "إعدادات المستند",
      documentSettingsHint: "تنعكس فقط على ملف PDF والعرض الإلكتروني لهذه الخطة",
      documentLockedHint: "المستند مقفل؛ افتح القفل للتعديل.",
      documentLanguage: "لغة المستند",
      currency: "العملة",
      theme: "السمة",
    },
    presentation: {
      comprehensiveTitle: "عرض المريض الشامل",
      comprehensiveDesc: "الغلاف، العيادة والطبيب، مخطط الأسنان، الجلسات، المحاكاة ثلاثية الأبعاد، المختبر والفندق",
      downloadPdf: "تنزيل PDF",
      preparingPdf: "جارٍ التحضير...",
      interactiveWebTitle: "العرض التفاعلي على الويب",
      directAccessBadge: "وصول مباشر بدون كلمة مرور",
      interactiveWebDesc: "محاكاة علاج ثلاثية الأبعاد وتجربة مخصصة للجوال",
      share: "مشاركة",
      createLink: "إنشاء رابط العرض",
      copied: "تم النسخ",
      viewsCount: (n) => `${n} مشاهدة`,
      lastViewedPrefix: "آخر مشاهدة:",
      clinicWelcomeTitle: "معلومات العيادة والترحيب",
      responsibleDoctor: "الطبيب المسؤول",
      clinicName: "اسم العيادة",
      contactPhone: "هاتف التواصل",
      totalBudget: "إجمالي الميزانية",
      webTab: "ويب",
      pdfTab: "PDF",
    },
  },
};
