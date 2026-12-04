import type { Locale } from "@/shared/locale";

export interface PanelViewsDictionary {
  readonly dashboardExtra: {
    readonly searchPlansPlaceholder: string;
    readonly missingCount: string;
    readonly edit: string;
    readonly noPackage: string;
    readonly noActivePackage: string;
    readonly noPackageBadge: string;
    readonly remainingCredits: string;
    readonly creditsLeft: string;
    readonly noCredits: string;
    readonly pdfPlan: string;
    readonly presentationLocked: string;
    readonly presentationActive: string;
    readonly selectAndUpgrade: string;
    readonly creditHint: string;
    readonly unlimited: string;
    readonly managePackage: string;
    readonly creditsUsed: string;
  };
  readonly clinic: {
    readonly stepProfile: string;
    readonly stepTemplate: string;
    readonly stepMedia: string;
    readonly clinicName: string;
    readonly slogan: string;
    readonly phone: string;
    readonly email: string;
    readonly website: string;
    readonly hours: string;
    readonly address: string;
    readonly mapUrl: string;
    readonly aboutTitle: string;
    readonly aboutPlaceholder: string;
    readonly welcomeTitle: string;
    readonly legalTitle: string;
    readonly upload: string;
    readonly change: string;
    readonly remove: string;
    readonly logo: string;
    readonly cover: string;
    readonly aboutImage: string;
    readonly coordinatorImage: string;
    readonly smileResultImage: string;
  };
  readonly doctors: {
    readonly listHeader: string;
    readonly primaryBadgeShort: string;
    readonly primaryBadge: string;
    readonly primaryDesc: string;
    readonly setAsPrimary: string;
    readonly deleteDoctor: string;
    readonly nameLabel: string;
    readonly titleLabel: string;
    readonly subtitleLabel: string;
    readonly signerTitleLabel: string;
    readonly bioLabel: string;
    readonly portraitTitle: string;
    readonly portraitDesc: string;
    readonly uploadPhoto: string;
    readonly changePhoto: string;
    readonly addNewDoctor: string;
    readonly emptyTitle: string;
    readonly emptyDesc: string;
  };
  readonly pricing: {
    readonly newTreatment: string;
    readonly treatmentNamePlaceholder: string;
    readonly code: string;
    readonly price: string;
    readonly add: string;
    readonly searchPlaceholder: string;
    readonly colCode: string;
    readonly colTreatment: string;
    readonly colPrice: string;
    readonly colStatus: string;
    readonly noResults: string;
  };
  readonly packages: {
    readonly addonsTab: string;
    readonly currentPackageLabel: string;
    readonly noPackageSelected: string;
    readonly noActivePackageBadge: string;
    readonly remainingCreditsLabel: string;
    readonly creditUnit: string;
    readonly pdfOnlyBadge: string;
    readonly pdfAndWebBadge: string;
    readonly commTitle: string;
    readonly commDesc: string;
    readonly proTitle: string;
    readonly proDesc: string;
    readonly perMonth: string;
    readonly perYear: string;
    readonly monthlyQuota30: string;
    readonly monthlyQuota60: string;
    readonly selectComm: string;
    readonly upgradePro: string;
    readonly activePlanBtn: string;
    readonly commFeatures: readonly string[];
    readonly commLocked: readonly string[];
    readonly proFeatures: readonly string[];
    readonly addonsTitle: string;
    readonly addonsSubtitle: string;
    readonly buyPack: string;
  };
}

export const PANEL_VIEWS_DICT: Readonly<Record<Locale, PanelViewsDictionary>> = {
  tr: {
    dashboardExtra: {
      searchPlansPlaceholder: "Hasta, plan veya tarih ara...",
      missingCount: "eksik",
      edit: "Düzenle",
      noPackage: "Paket Seçili Değil",
      noActivePackage: "Henüz aktif paket yok",
      noPackageBadge: "Paket Yok",
      remainingCredits: "KALAN KREDİ",
      creditsLeft: "kredi kaldı",
      noCredits: "Krediniz bulunmuyor",
      pdfPlan: "PDF Planı",
      presentationLocked: "Sunum Kilitli",
      presentationActive: "Web Sunumu Aktif",
      selectAndUpgrade: "Paket Seç ve Yükselt",
      creditHint: "1 tedavi planı = 1 kredi",
      unlimited: "Sınırsız",
      managePackage: "Paketi Yönet",
      creditsUsed: "kullanıldı",
    },
    clinic: {
      stepProfile: "Profil",
      stepTemplate: "Şablon",
      stepMedia: "Medya",
      clinicName: "Klinik adı",
      slogan: "Slogan",
      phone: "Telefon",
      email: "E-posta",
      website: "Web sitesi",
      hours: "Çalışma saatleri",
      address: "Adres",
      mapUrl: "Harita bağlantısı",
      aboutTitle: "Klinik hakkında",
      aboutPlaceholder: "Kliniğinizi tanıtan kısa bir metin...",
      welcomeTitle: "Hoş geldiniz mektubu",
      legalTitle: "Yasal not",
      upload: "Yükle",
      change: "Değiştir",
      remove: "Kaldır",
      logo: "Klinik logosu",
      cover: "Kapak görseli",
      aboutImage: "Klinik fotoğrafı",
      coordinatorImage: "Koordinatör fotoğrafı",
      smileResultImage: "Gülüş sonucu görseli",
    },
    doctors: {
      listHeader: "KLİNİK HEKİMLERİ",
      primaryBadgeShort: "Ana",
      primaryBadge: "Ana Hekim",
      primaryDesc: "PDF raporlarında ve varsayılan imza alanında birincil hekim olarak görünür.",
      setAsPrimary: "Ana Hekim Yap",
      deleteDoctor: "Hekimi Sil",
      nameLabel: "Hekim adı",
      titleLabel: "Unvan",
      subtitleLabel: "Alt unvan",
      signerTitleLabel: "İmza başlığı",
      bioLabel: "Kısa biyografi",
      portraitTitle: "Portre fotoğrafı",
      portraitDesc: "Bu hekimin profil ve PDF hekim kartında görünür",
      uploadPhoto: "Yükle",
      changePhoto: "Değiştir",
      addNewDoctor: "Yeni Hekim Ekle",
      emptyTitle: "Henüz hekim eklenmemiş",
      emptyDesc: "Tedavi planlarında yer alacak hekimleri ekleyin.",
    },
    pricing: {
      newTreatment: "Yeni işlem",
      treatmentNamePlaceholder: "Tedavi adı",
      code: "Kod",
      price: "Fiyat",
      add: "Ekle",
      searchPlaceholder: "İşlem veya kod ara",
      colCode: "KOD",
      colTreatment: "İŞLEM",
      colPrice: "FİYAT",
      colStatus: "DURUM",
      noResults: "Sonuç bulunamadı",
    },
    packages: {
      addonsTab: "Ek Paketler",
      currentPackageLabel: "MEVCUT PAKETİNİZ",
      noPackageSelected: "Paket Seçili Değil",
      noActivePackageBadge: "Aktif Paket Yok",
      remainingCreditsLabel: "KALAN KREDİ",
      creditUnit: "kredi",
      pdfOnlyBadge: "Sadece PDF",
      pdfAndWebBadge: "PDF + Web Sunumu",
      commTitle: "Communication Paket",
      commDesc: "Kurumsal PDF tedavi planları oluşturmak isteyen klinikler için ideal başlangıç paketi.",
      proTitle: "Professional Paket",
      proDesc: "Hem kurumsal PDF hem de interaktif 3D web sunumu ile hasta dönüşümünü en üst düzeye çıkarın.",
      perMonth: "/ ay",
      perYear: "/ yıl",
      monthlyQuota30: "Aylık 30 tedavi planı kredisi",
      monthlyQuota60: "Aylık 60 tedavi planı kredisi",
      selectComm: "Communication Paketi Seç",
      upgradePro: "Professional Pakete Yükselt",
      activePlanBtn: "Aktif Paketiniz",
      commFeatures: [
        "24 Sayfa Kurumsal PDF Tedavi Planı oluşturma",
        "3D diş tedavisi simülasyonu",
        "Klinik markası, hekim biyografisi ve odontogram",
        "Seans planlaması ve fiyat dökümü tabloları",
      ],
      commLocked: [
        "İnteraktif Web Sunumu oluşturma (Kilitli)",
        "Hasta portalı & dijital onay takibi (Kilitli)",
      ],
      proFeatures: [
        "Communication Paketteki tüm PDF ve 3D özellikleri dahil",
        "İnteraktif Web Sunumu oluşturma ve link paylaşımı",
        "3D diş tedavisi simülasyonu ve mobil hasta deneyimi",
        "Canlı hasta görüntüleme takibi ve dijital imza onayı",
        "WhatsApp, QR kod ve tek tıkla sunum paylaşımı",
      ],
      addonsTitle: "Ek Plan Kredisi Paketleri",
      addonsSubtitle: "Aylık kotanız dolduğunda hesabınıza anında ek plan kredisi tanımlayın.",
      buyPack: "Paketi Ekle",
    },
  },
  en: {
    dashboardExtra: {
      searchPlansPlaceholder: "Search patient, plan, or date...",
      missingCount: "missing",
      edit: "Edit",
      noPackage: "No Plan Selected",
      noActivePackage: "No active subscription yet",
      noPackageBadge: "No Plan",
      remainingCredits: "REMAINING CREDITS",
      creditsLeft: "credits left",
      noCredits: "No credits remaining",
      pdfPlan: "PDF Plan",
      presentationLocked: "Web Locked",
      presentationActive: "Web Portal Active",
      selectAndUpgrade: "Choose & Upgrade Plan",
      creditHint: "1 treatment plan = 1 credit",
      unlimited: "Unlimited",
      managePackage: "Manage Plan",
      creditsUsed: "used",
    },
    clinic: {
      stepProfile: "Profile",
      stepTemplate: "Template",
      stepMedia: "Media",
      clinicName: "Clinic name",
      slogan: "Slogan",
      phone: "Phone",
      email: "Email",
      website: "Website",
      hours: "Working hours",
      address: "Address",
      mapUrl: "Map link",
      aboutTitle: "About clinic",
      aboutPlaceholder: "A short introduction to your clinic...",
      welcomeTitle: "Welcome letter",
      legalTitle: "Legal notice",
      upload: "Upload",
      change: "Change",
      remove: "Remove",
      logo: "Clinic logo",
      cover: "Cover image",
      aboutImage: "Clinic photo",
      coordinatorImage: "Coordinator photo",
      smileResultImage: "Smile result image",
    },
    doctors: {
      listHeader: "CLINIC DOCTORS",
      primaryBadgeShort: "Lead",
      primaryBadge: "Lead Doctor",
      primaryDesc: "Appears as the primary clinician on PDF reports and default signature blocks.",
      setAsPrimary: "Set as Lead",
      deleteDoctor: "Remove Doctor",
      nameLabel: "Doctor name",
      titleLabel: "Title",
      subtitleLabel: "Subtitle / Specialty",
      signerTitleLabel: "Signature title",
      bioLabel: "Short biography",
      portraitTitle: "Portrait photo",
      portraitDesc: "Shown on this doctor's profile and PDF clinician card",
      uploadPhoto: "Upload",
      changePhoto: "Change",
      addNewDoctor: "Add New Doctor",
      emptyTitle: "No doctors added yet",
      emptyDesc: "Add clinicians who will appear in your treatment plans.",
    },
    pricing: {
      newTreatment: "New treatment",
      treatmentNamePlaceholder: "Treatment name",
      code: "Code",
      price: "Price",
      add: "Add",
      searchPlaceholder: "Search treatment or code",
      colCode: "CODE",
      colTreatment: "TREATMENT",
      colPrice: "PRICE",
      colStatus: "STATUS",
      noResults: "No results found",
    },
    packages: {
      addonsTab: "Add-on Packs",
      currentPackageLabel: "CURRENT PLAN",
      noPackageSelected: "No Plan Selected",
      noActivePackageBadge: "No Active Plan",
      remainingCreditsLabel: "REMAINING CREDITS",
      creditUnit: "credits",
      pdfOnlyBadge: "PDF Only",
      pdfAndWebBadge: "PDF + Web Portal",
      commTitle: "Communication Plan",
      commDesc: "Ideal starter plan for clinics creating corporate PDF treatment plans.",
      proTitle: "Professional Plan",
      proDesc: "Maximize patient acceptance with both corporate PDFs and interactive 3D web presentations.",
      perMonth: "/ mo",
      perYear: "/ yr",
      monthlyQuota30: "30 treatment plan credits / month",
      monthlyQuota60: "60 treatment plan credits / month",
      selectComm: "Select Communication",
      upgradePro: "Upgrade to Professional",
      activePlanBtn: "Current Active Plan",
      commFeatures: [
        "24-Page Branded PDF Treatment Plan generation",
        "3D dental treatment simulation",
        "Clinic branding, doctor bio, and odontogram",
        "Visit scheduling and itemized cost tables",
      ],
      commLocked: [
        "Interactive Web Presentation & link sharing (Locked)",
        "Patient portal & digital acceptance tracking (Locked)",
      ],
      proFeatures: [
        "Everything in Communication (PDF & 3D) included",
        "Interactive Web Presentation & shareable link",
        "3D dental simulation & mobile patient experience",
        "Live patient view analytics & digital signature",
        "WhatsApp, QR code, and one-click sharing",
      ],
      addonsTitle: "Extra Plan Credit Packs",
      addonsSubtitle: "Top up your account with instant extra credits whenever your monthly quota runs out.",
      buyPack: "Add Pack",
    },
  },
  ar: {
    dashboardExtra: {
      searchPlansPlaceholder: "ابحث عن مريض أو خطة أو تاريخ...",
      missingCount: "ناقص",
      edit: "تعديل",
      noPackage: "لم يتم اختيار باقة",
      noActivePackage: "لا توجد باقة نشطة بعد",
      noPackageBadge: "بدون باقة",
      remainingCredits: "الرصيد المتبقي",
      creditsLeft: "رصيد متبقٍ",
      noCredits: "لا يوجد رصيد متاح",
      pdfPlan: "خطة PDF",
      presentationLocked: "العرض مقفل",
      presentationActive: "بوابة الويب نشطة",
      selectAndUpgrade: "اختر الباقة وقم بالترقية",
      creditHint: "1 خطة علاج = 1 رصيد",
      unlimited: "غير محدود",
      managePackage: "إدارة الباقة",
      creditsUsed: "مستخدم",
    },
    clinic: {
      stepProfile: "الملف",
      stepTemplate: "القالب",
      stepMedia: "الوسائط",
      clinicName: "اسم العيادة",
      slogan: "الشعار النصي",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      website: "الموقع الإلكتروني",
      hours: "ساعات العمل",
      address: "العنوان",
      mapUrl: "رابط الخريطة",
      aboutTitle: "عن العيادة",
      aboutPlaceholder: "نبذة مختصرة عن عيادتك...",
      welcomeTitle: "رسالة الترحيب",
      legalTitle: "ملاحظة قانونية",
      upload: "رفع",
      change: "تغيير",
      remove: "إزالة",
      logo: "شعار العيادة",
      cover: "صورة الغلاف",
      aboutImage: "صورة العيادة",
      coordinatorImage: "صورة المنسق",
      smileResultImage: "صورة نتيجة الابتسامة",
    },
    doctors: {
      listHeader: "أطباء العيادة",
      primaryBadgeShort: "رئيسي",
      primaryBadge: "الطبيب الرئيسي",
      primaryDesc: "يظهر كطبيب رئيسي في تقارير PDF وفي خانة التوقيع الافتراضية.",
      setAsPrimary: "تعيين كرئيسي",
      deleteDoctor: "حذف الطبيب",
      nameLabel: "اسم الطبيب",
      titleLabel: "اللقب",
      subtitleLabel: "التخصص الفرعي",
      signerTitleLabel: "صفة التوقيع",
      bioLabel: "نبذة مختصرة",
      portraitTitle: "الصورة الشخصية",
      portraitDesc: "تظهر في ملف هذا الطبيب وبطاقة الطبيب داخل PDF",
      uploadPhoto: "رفع",
      changePhoto: "تغيير",
      addNewDoctor: "إضافة طبيب جديد",
      emptyTitle: "لم تتم إضافة أطباء بعد",
      emptyDesc: "أضف الأطباء الذين سيظهرون في خطط العلاج.",
    },
    pricing: {
      newTreatment: "إجراء جديد",
      treatmentNamePlaceholder: "اسم العلاج",
      code: "الرمز",
      price: "السعر",
      add: "إضافة",
      searchPlaceholder: "ابحث عن إجراء أو رمز",
      colCode: "الرمز",
      colTreatment: "الإجراء",
      colPrice: "السعر",
      colStatus: "الحالة",
      noResults: "لا توجد نتائج",
    },
    packages: {
      addonsTab: "باقات إضافية",
      currentPackageLabel: "باقتك الحالية",
      noPackageSelected: "لم يتم اختيار باقة",
      noActivePackageBadge: "لا توجد باقة نشطة",
      remainingCreditsLabel: "الرصيد المتبقي",
      creditUnit: "رصيد",
      pdfOnlyBadge: "PDF فقط",
      pdfAndWebBadge: "PDF + عرض ويب",
      commTitle: "باقة Communication",
      commDesc: "باقة بداية مثالية للعيادات التي تنشئ خطط علاج PDF احترافية.",
      proTitle: "باقة Professional",
      proDesc: "ضاعف قبول المرضى عبر تقارير PDF الاحترافية وعروض الويب التفاعلية ثلاثية الأبعاد.",
      perMonth: "/ شهريًا",
      perYear: "/ سنويًا",
      monthlyQuota30: "30 رصيد خطة علاج شهريًا",
      monthlyQuota60: "60 رصيد خطة علاج شهريًا",
      selectComm: "اختر باقة Communication",
      upgradePro: "الترقية إلى Professional",
      activePlanBtn: "باقتك النشطة",
      commFeatures: [
        "إنشاء خطة علاج PDF احترافية من 24 صفحة",
        "محاكاة ثلاثية الأبعاد لعلاج الأسنان",
        "هوية العيادة وسيرة الطبيب ومخطط الأسنان",
        "جدولة الجلسات وجداول تفصيل الأسعار",
      ],
      commLocked: [
        "إنشاء عرض ويب تفاعلي ومشاركة الرابط (مقفل)",
        "بوابة المريض وتتبع الموافقة الرقمية (مقفل)",
      ],
      proFeatures: [
        "تشمل جميع مزايا PDF و3D في باقة Communication",
        "إنشاء عرض ويب تفاعلي ومشاركة الرابط",
        "محاكاة ثلاثية الأبعاد وتجربة جوال للمريض",
        "تتبع مشاهدات المريض المباشر والتوقيع الرقمي",
        "مشاركة بنقرة واحدة عبر واتساب ورمز QR",
      ],
      addonsTitle: "باقات رصيد إضافي",
      addonsSubtitle: "أضف رصيد خطط إضافيًا لحسابك فورًا عند نفاد حصتك الشهرية.",
      buyPack: "إضافة الباقة",
    },
  },
  ru: {
    dashboardExtra: {
      searchPlansPlaceholder: "Поиск по пациенту, плану или дате...",
      missingCount: "не заполнено",
      edit: "Изменить",
      noPackage: "Тариф не выбран",
      noActivePackage: "Активного тарифа пока нет",
      noPackageBadge: "Нет тарифа",
      remainingCredits: "ОСТАТОК КРЕДИТОВ",
      creditsLeft: "кредитов осталось",
      noCredits: "Нет доступных кредитов",
      pdfPlan: "PDF-план",
      presentationLocked: "Веб-доступ закрыт",
      presentationActive: "Веб-портал активен",
      selectAndUpgrade: "Выбрать и улучшить тариф",
      creditHint: "1 план лечения = 1 кредит",
      unlimited: "Безлимит",
      managePackage: "Управление тарифом",
      creditsUsed: "использовано",
    },
    clinic: {
      stepProfile: "Профиль",
      stepTemplate: "Шаблон",
      stepMedia: "Медиа",
      clinicName: "Название клиники",
      slogan: "Слоган",
      phone: "Телефон",
      email: "Эл. почта",
      website: "Веб-сайт",
      hours: "Часы работы",
      address: "Адрес",
      mapUrl: "Ссылка на карту",
      aboutTitle: "О клинике",
      aboutPlaceholder: "Краткое описание вашей клиники...",
      welcomeTitle: "Приветственное письмо",
      legalTitle: "Юридическое примечание",
      upload: "Загрузить",
      change: "Изменить",
      remove: "Удалить",
      logo: "Логотип клиники",
      cover: "Обложка",
      aboutImage: "Фото клиники",
      coordinatorImage: "Фото координатора",
      smileResultImage: "Фото результата улыбки",
    },
    doctors: {
      listHeader: "ВРАЧИ КЛИНИКИ",
      primaryBadgeShort: "Главный",
      primaryBadge: "Главный врач",
      primaryDesc: "Отображается как основной врач в PDF-отчетах и поле подписи по умолчанию.",
      setAsPrimary: "Сделать главным",
      deleteDoctor: "Удалить врача",
      nameLabel: "Имя врача",
      titleLabel: "Должность",
      subtitleLabel: "Специализация",
      signerTitleLabel: "Подпись в отчете",
      bioLabel: "Краткая биография",
      portraitTitle: "Портретное фото",
      portraitDesc: "Отображается в профиле врача и карточке врача в PDF",
      uploadPhoto: "Загрузить",
      changePhoto: "Изменить",
      addNewDoctor: "Добавить врача",
      emptyTitle: "Врачи еще не добавлены",
      emptyDesc: "Добавьте врачей, которые будут указаны в планах лечения.",
    },
    pricing: {
      newTreatment: "Новая процедура",
      treatmentNamePlaceholder: "Название процедуры",
      code: "Код",
      price: "Цена",
      add: "Добавить",
      searchPlaceholder: "Поиск процедуры или кода",
      colCode: "КОД",
      colTreatment: "ПРОЦЕДУРА",
      colPrice: "ЦЕНА",
      colStatus: "СТАТУС",
      noResults: "Ничего не найдено",
    },
    packages: {
      addonsTab: "Доп. пакеты",
      currentPackageLabel: "ВАШ ТЕКУЩИЙ ТАРИФ",
      noPackageSelected: "Тариф не выбран",
      noActivePackageBadge: "Нет активного тарифа",
      remainingCreditsLabel: "ОСТАТОК КРЕДИТОВ",
      creditUnit: "кредитов",
      pdfOnlyBadge: "Только PDF",
      pdfAndWebBadge: "PDF + Веб-презентация",
      commTitle: "Тариф Communication",
      commDesc: "Идеальный стартовый тариф для клиник, создающих фирменные PDF-планы лечения.",
      proTitle: "Тариф Professional",
      proDesc: "Максимизируйте согласие пациентов с фирменными PDF и интерактивными 3D веб-презентациями.",
      perMonth: "/ мес",
      perYear: "/ год",
      monthlyQuota30: "30 кредитов планов лечения в месяц",
      monthlyQuota60: "60 кредитов планов лечения в месяц",
      selectComm: "Выбрать Communication",
      upgradePro: "Перейти на Professional",
      activePlanBtn: "Текущий активный тариф",
      commFeatures: [
        "Создание 24-страничного фирменного PDF-плана лечения",
        "3D-симуляция стоматологического лечения",
        "Бренд клиники, биография врача и одонтограмма",
        "План визитов и таблицы расчета стоимости",
      ],
      commLocked: [
        "Интерактивная веб-презентация и ссылка (Закрыто)",
        "Портал пациента и цифровая подпись (Закрыто)",
      ],
      proFeatures: [
        "Все функции PDF и 3D тарифа Communication включены",
        "Интерактивная веб-презентация и отправка ссылки",
        "3D-симуляция и мобильный интерфейс для пациента",
        "Отслеживание просмотров и цифровая подпись",
        "Отправка в 1 клик через WhatsApp и QR-код",
      ],
      addonsTitle: "Дополнительные пакеты кредитов",
      addonsSubtitle: "Мгновенно пополняйте лимит планов при исчерпании месячной квоты.",
      buyPack: "Добавить пакет",
    },
  },
};
