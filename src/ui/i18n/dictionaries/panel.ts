import type { Locale } from "@/shared/locale";

export interface PanelDictionary {
  readonly common: {
    readonly save: string;
    readonly saving: string;
    readonly saved: string;
    readonly cancel: string;
    readonly close: string;
    readonly delete: string;
    readonly edit: string;
    readonly add: string;
    readonly create: string;
    readonly search: string;
    readonly all: string;
    readonly loading: string;
    readonly retry: string;
    readonly back: string;
    readonly next: string;
    readonly copy: string;
    readonly copied: string;
    readonly open: string;
    readonly download: string;
    readonly active: string;
    readonly inactive: string;
    readonly yes: string;
    readonly no: string;
    readonly errorGeneric: string;
  };
  readonly nav: {
    readonly overview: string;
    readonly overviewShort: string;
    readonly plans: string;
    readonly plansShort: string;
    readonly settings: string;
    readonly settingsShort: string;
    readonly clinic: string;
    readonly doctors: string;
    readonly staff: string;
    readonly pricing: string;
    readonly packages: string;
    readonly complaints: string;
    readonly logout: string;
    readonly logoutLong: string;
  };
  readonly dashboard: {
    readonly goodMorning: string;
    readonly goodAfternoon: string;
    readonly goodEvening: string;
    readonly newPlan: string;
    readonly newPatient: string;
    readonly tabPlans: string;
    readonly tabPatients: string;
    readonly tabDoctors: string;
    readonly searchPlaceholder: string;
    readonly filterAll: string;
    readonly filterDraft: string;
    readonly filterReady: string;
    readonly filterSent: string;
    readonly filterViewed: string;
    readonly filterAccepted: string;
    readonly noPlans: string;
    readonly noPatients: string;
    readonly noDoctors: string;
    readonly createFirstPlan: string;
    readonly addFirstPatient: string;
    readonly patientModalTitle: string;
    readonly patientNameLabel: string;
    readonly patientNamePlaceholder: string;
    readonly patientContactLabel: string;
    readonly patientContactPlaceholder: string;
    readonly patientCountryLabel: string;
    readonly createPatientCta: string;
    readonly setupChipLabel: string;
    readonly planQuotaTitle: string;
    readonly planQuotaUsed: string;
    readonly upgradeCta: string;
    readonly openStudio: string;
  };
  readonly plans: {
    readonly title: string;
    readonly subtitle: string;
    readonly newPlan: string;
    readonly searchPlaceholder: string;
    readonly status: {
      readonly draft: string;
      readonly ready: string;
      readonly sent: string;
      readonly viewed: string;
      readonly accepted: string;
      readonly expired: string;
    };
    readonly createModal: {
      readonly title: string;
      readonly subtitle: string;
      readonly selectPatient: string;
      readonly newPatientTab: string;
      readonly existingPatientTab: string;
      readonly patientName: string;
      readonly patientPhone: string;
      readonly patientCountry: string;
      readonly planTitle: string;
      readonly planTitlePlaceholder: string;
      readonly planLocale: string;
      readonly planCurrency: string;
      readonly submit: string;
      readonly creating: string;
    };
    readonly shareModal: {
      readonly title: string;
      readonly subtitle: string;
      readonly createLink: string;
      readonly creating: string;
      readonly copyLink: string;
      readonly copied: string;
      readonly openPreview: string;
      readonly revoke: string;
      readonly views: string;
      readonly accepted: string;
      readonly activeLinks: string;
      readonly noLinks: string;
    };
  };
  readonly pages: {
    readonly clinicTitle: string;
    readonly clinicSubtitle: string;
    readonly doctorsTitle: string;
    readonly doctorsSubtitle: string;
    readonly addDoctor: string;
    readonly pricingTitle: string;
    readonly pricingSubtitle: string;
    readonly addTreatment: string;
    readonly templateTitle: string;
    readonly templateSubtitle: string;
    readonly packagesTitle: string;
    readonly packagesSubtitle: string;
    readonly currentPlan: string;
    readonly monthly: string;
    readonly yearly: string;
    readonly settingsTitle: string;
    readonly settingsSubtitle: string;
  };
}

export const PANEL_DICT: Readonly<Record<Locale, PanelDictionary>> = {
  tr: {
    common: {
      save: "Kaydet",
      saving: "Kaydediliyor...",
      saved: "Kaydedildi",
      cancel: "İptal",
      close: "Kapat",
      delete: "Sil",
      edit: "Düzenle",
      add: "Ekle",
      create: "Oluştur",
      search: "Ara...",
      all: "Tümü",
      loading: "Yükleniyor...",
      retry: "Tekrar Dene",
      back: "Geri",
      next: "İleri",
      copy: "Kopyala",
      copied: "Kopyalandı",
      open: "Aç",
      download: "İndir",
      active: "Aktif",
      inactive: "Pasif",
      yes: "Evet",
      no: "Hayır",
      errorGeneric: "Bir hata oluştu. Lütfen tekrar deneyin.",
    },
    nav: {
      overview: "Genel Bakış",
      overviewShort: "Genel",
      plans: "Tedavi Planları",
      plansShort: "Planlar",
      settings: "Ayarlar",
      settingsShort: "Ayarlar",
      clinic: "Klinik",
      doctors: "Hekimler",
      staff: "Çalışanlar",
      pricing: "Fiyatlar",
      packages: "Paket",
      complaints: "Destek",
      logout: "Çıkış Yap",
      logoutLong: "Oturumu Kapat",
    },
    dashboard: {
      goodMorning: "Günaydın",
      goodAfternoon: "İyi Günler",
      goodEvening: "İyi Akşamlar",
      newPlan: "Yeni Plan",
      newPatient: "Yeni Hasta",
      tabPlans: "Tedavi Planları",
      tabPatients: "Hastalar",
      tabDoctors: "Hekimler",
      searchPlaceholder: "Hasta veya plan ara...",
      filterAll: "Tümü",
      filterDraft: "Taslak",
      filterReady: "Hazır",
      filterSent: "Gönderildi",
      filterViewed: "Görüntülendi",
      filterAccepted: "Onaylandı",
      noPlans: "Henüz tedavi planı oluşturulmamış.",
      noPatients: "Henüz kayıtlı hasta bulunmuyor.",
      noDoctors: "Henüz hekim eklenmemiş.",
      createFirstPlan: "İlk Planı Oluştur",
      addFirstPatient: "İlk Hastayı Ekle",
      patientModalTitle: "Yeni Hasta Ekle",
      patientNameLabel: "Hasta Adı Soyadı",
      patientNamePlaceholder: "Örn: Ayşe Yılmaz",
      patientContactLabel: "Telefon / E-posta",
      patientContactPlaceholder: "+90 555 000 00 00",
      patientCountryLabel: "Ülke",
      createPatientCta: "Hastayı Kaydet",
      setupChipLabel: "Kurulumu Tamamla",
      planQuotaTitle: "Aylık Plan Kotası",
      planQuotaUsed: "kullanıldı",
      upgradeCta: "Paketi Yükselt",
      openStudio: "Stüdyoda Aç",
    },
    plans: {
      title: "Tedavi Planları",
      subtitle: "Hastalarınız için hazırladığınız tüm dijital tedavi planları.",
      newPlan: "Yeni Tedavi Planı",
      searchPlaceholder: "Hasta adı veya plan başlığı ara...",
      status: {
        draft: "Taslak",
        ready: "Hazır",
        sent: "Gönderildi",
        viewed: "Görüntülendi",
        accepted: "Onaylandı",
        expired: "Süresi Doldu",
      },
      createModal: {
        title: "Yeni Tedavi Planı",
        subtitle: "Hasta seçin veya yeni hasta ekleyerek planı hemen başlatın.",
        selectPatient: "Hasta Seç",
        newPatientTab: "Yeni Hasta",
        existingPatientTab: "Kayıtlı Hasta",
        patientName: "Hasta Adı Soyadı",
        patientPhone: "Telefon / İletişim",
        patientCountry: "Ülke",
        planTitle: "Plan Başlığı",
        planTitlePlaceholder: "Örn: Üst Çene İmplant & Zirkonyum",
        planLocale: "Sunum Dili",
        planCurrency: "Para Birimi",
        submit: "Planı Oluştur",
        creating: "Oluşturuluyor...",
      },
      shareModal: {
        title: "Hasta Sunum Linki",
        subtitle: "Hastanızla güvenli mobil sunum ve 3D simülasyon bağlantısını paylaşın.",
        createLink: "Yeni Link Oluştur",
        creating: "Oluşturuluyor...",
        copyLink: "Linki Kopyala",
        copied: "Kopyalandı",
        openPreview: "Önizle",
        revoke: "İptal Et",
        views: "Görüntülenme",
        accepted: "Onaylandı",
        activeLinks: "Aktif Bağlantılar",
        noLinks: "Henüz paylaşım bağlantısı oluşturulmamış.",
      },
    },
    pages: {
      clinicTitle: "Klinik Profili",
      clinicSubtitle: "Marka, iletişim, logo ve PDF sunum ayarlarınızı yönetin.",
      doctorsTitle: "Hekim Kadrosu",
      doctorsSubtitle: "Tedavi planlarında yer alacak hekim profillerini düzenleyin.",
      addDoctor: "Yeni Hekim Ekle",
      pricingTitle: "Tedavi & Fiyat Listesi",
      pricingSubtitle: "Klinik katalog işlemlerinizi ve fiyat tarifelerinizi yönetin.",
      addTreatment: "Yeni İşlem Ekle",
      templateTitle: "Sunum Şablonları",
      templateSubtitle: "PDF ve dijital hasta sunumu tasarım temalarınızı seçin.",
      packagesTitle: "Abonelik & Paketler",
      packagesSubtitle: "Aktif abonelik planınızı, kotanızı ve ek paketleri yönetin.",
      currentPlan: "Mevcut Paket",
      monthly: "Aylık",
      yearly: "Yıllık",
      settingsTitle: "Ayarlar",
      settingsSubtitle: "Hesap ve klinik tercihlerinizi yönetin.",
    },
  },
  en: {
    common: {
      save: "Save",
      saving: "Saving...",
      saved: "Saved",
      cancel: "Cancel",
      close: "Close",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      create: "Create",
      search: "Search...",
      all: "All",
      loading: "Loading...",
      retry: "Try Again",
      back: "Back",
      next: "Next",
      copy: "Copy",
      copied: "Copied",
      open: "Open",
      download: "Download",
      active: "Active",
      inactive: "Inactive",
      yes: "Yes",
      no: "No",
      errorGeneric: "Something went wrong. Please try again.",
    },
    nav: {
      overview: "Overview",
      overviewShort: "Home",
      plans: "Treatment Plans",
      plansShort: "Plans",
      settings: "Settings",
      settingsShort: "Settings",
      clinic: "Clinic",
      doctors: "Doctors",
      staff: "Team",
      pricing: "Pricing",
      packages: "Billing",
      complaints: "Support",
      logout: "Sign Out",
      logoutLong: "Sign Out",
    },
    dashboard: {
      goodMorning: "Good Morning",
      goodAfternoon: "Good Afternoon",
      goodEvening: "Good Evening",
      newPlan: "New Plan",
      newPatient: "New Patient",
      tabPlans: "Treatment Plans",
      tabPatients: "Patients",
      tabDoctors: "Doctors",
      searchPlaceholder: "Search patient or plan...",
      filterAll: "All",
      filterDraft: "Draft",
      filterReady: "Ready",
      filterSent: "Sent",
      filterViewed: "Viewed",
      filterAccepted: "Accepted",
      noPlans: "No treatment plans created yet.",
      noPatients: "No registered patients yet.",
      noDoctors: "No doctors added yet.",
      createFirstPlan: "Create First Plan",
      addFirstPatient: "Add First Patient",
      patientModalTitle: "Add New Patient",
      patientNameLabel: "Patient Full Name",
      patientNamePlaceholder: "e.g. Sarah Johnson",
      patientContactLabel: "Phone / Email",
      patientContactPlaceholder: "+1 555 000 0000",
      patientCountryLabel: "Country",
      createPatientCta: "Save Patient",
      setupChipLabel: "Finish Setup",
      planQuotaTitle: "Monthly Plan Quota",
      planQuotaUsed: "used",
      upgradeCta: "Upgrade Plan",
      openStudio: "Open in Studio",
    },
    plans: {
      title: "Treatment Plans",
      subtitle: "All digital treatment plans prepared for your patients.",
      newPlan: "New Treatment Plan",
      searchPlaceholder: "Search patient name or plan title...",
      status: {
        draft: "Draft",
        ready: "Ready",
        sent: "Sent",
        viewed: "Viewed",
        accepted: "Accepted",
        expired: "Expired",
      },
      createModal: {
        title: "New Treatment Plan",
        subtitle: "Select an existing patient or create a new one to start planning.",
        selectPatient: "Select Patient",
        newPatientTab: "New Patient",
        existingPatientTab: "Existing Patient",
        patientName: "Patient Full Name",
        patientPhone: "Phone / Contact",
        patientCountry: "Country",
        planTitle: "Plan Title",
        planTitlePlaceholder: "e.g. Upper Arch Implants & Zirconia",
        planLocale: "Presentation Language",
        planCurrency: "Currency",
        submit: "Create Plan",
        creating: "Creating...",
      },
      shareModal: {
        title: "Patient Presentation Link",
        subtitle: "Share a secure mobile presentation and 3D simulation link with your patient.",
        createLink: "Create New Link",
        creating: "Creating...",
        copyLink: "Copy Link",
        copied: "Copied",
        openPreview: "Preview",
        revoke: "Revoke",
        views: "Views",
        accepted: "Accepted",
        activeLinks: "Active Links",
        noLinks: "No share links created yet.",
      },
    },
    pages: {
      clinicTitle: "Clinic Profile",
      clinicSubtitle: "Manage your brand, contact details, logo, and PDF presentation settings.",
      doctorsTitle: "Clinical Team",
      doctorsSubtitle: "Manage doctor profiles featured in your treatment plans.",
      addDoctor: "Add Doctor",
      pricingTitle: "Treatments & Pricing",
      pricingSubtitle: "Manage your clinical procedure catalog and fee schedules.",
      addTreatment: "Add Treatment",
      templateTitle: "Presentation Templates",
      templateSubtitle: "Choose design themes for your PDF and digital patient presentations.",
      packagesTitle: "Subscription & Plans",
      packagesSubtitle: "Manage your active subscription tier, quota, and add-on packs.",
      currentPlan: "Current Plan",
      monthly: "Monthly",
      yearly: "Yearly",
      settingsTitle: "Settings",
      settingsSubtitle: "Manage your account and clinic preferences.",
    },
  },
  ar: {
    common: {
      save: "حفظ",
      saving: "جارٍ الحفظ...",
      saved: "تم الحفظ",
      cancel: "إلغاء",
      close: "إغلاق",
      delete: "حذف",
      edit: "تعديل",
      add: "إضافة",
      create: "إنشاء",
      search: "بحث...",
      all: "الكل",
      loading: "جارٍ التحميل...",
      retry: "إعادة المحاولة",
      back: "رجوع",
      next: "التالي",
      copy: "نسخ",
      copied: "تم النسخ",
      open: "فتح",
      download: "تنزيل",
      active: "نشط",
      inactive: "غير نشط",
      yes: "نعم",
      no: "لا",
      errorGeneric: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    },
    nav: {
      overview: "نظرة عامة",
      overviewShort: "الرئيسية",
      plans: "خطط العلاج",
      plansShort: "الخطط",
      settings: "الإعدادات",
      settingsShort: "الإعدادات",
      clinic: "العيادة",
      doctors: "الأطباء",
      staff: "الموظفون",
      pricing: "الأسعار",
      packages: "الاشتراك",
      complaints: "الدعم",
      logout: "تسجيل الخروج",
      logoutLong: "تسجيل الخروج",
    },
    dashboard: {
      goodMorning: "صباح الخير",
      goodAfternoon: "مساء الخير",
      goodEvening: "مساء الخير",
      newPlan: "خطة جديدة",
      newPatient: "مريض جديد",
      tabPlans: "خطط العلاج",
      tabPatients: "المرضى",
      tabDoctors: "الأطباء",
      searchPlaceholder: "ابحث عن مريض أو خطة...",
      filterAll: "الكل",
      filterDraft: "مسودة",
      filterReady: "جاهز",
      filterSent: "مرسل",
      filterViewed: "تمت المشاهدة",
      filterAccepted: "مقبول",
      noPlans: "لم يتم إنشاء أي خطط علاج بعد.",
      noPatients: "لا يوجد مرضى مسجلون بعد.",
      noDoctors: "لم تتم إضافة أطباء بعد.",
      createFirstPlan: "إنشاء أول خطة",
      addFirstPatient: "إضافة أول مريض",
      patientModalTitle: "إضافة مريض جديد",
      patientNameLabel: "اسم المريض الكامل",
      patientNamePlaceholder: "مثال: أحمد محمد",
      patientContactLabel: "الهاتف / البريد الإلكتروني",
      patientContactPlaceholder: "+966 50 000 0000",
      patientCountryLabel: "الدولة",
      createPatientCta: "حفظ المريض",
      setupChipLabel: "إكمال الإعداد",
      planQuotaTitle: "حصة الخطط الشهرية",
      planQuotaUsed: "مستخدم",
      upgradeCta: "ترقية الباقة",
      openStudio: "فتح في الاستوديو",
    },
    plans: {
      title: "خطط العلاج",
      subtitle: "جميع خطط العلاج الرقمية المُعدة لمرضاك.",
      newPlan: "خطة علاج جديدة",
      searchPlaceholder: "ابحث باسم المريض أو عنوان الخطة...",
      status: {
        draft: "مسودة",
        ready: "جاهز",
        sent: "مرسل",
        viewed: "تمت المشاهدة",
        accepted: "مقبول",
        expired: "منتهي الصلاحية",
      },
      createModal: {
        title: "خطة علاج جديدة",
        subtitle: "اختر مريضًا مسجلاً أو أضف مريضًا جديدًا للبدء فورًا.",
        selectPatient: "اختر مريضًا",
        newPatientTab: "مريض جديد",
        existingPatientTab: "مريض مسجل",
        patientName: "اسم المريض الكامل",
        patientPhone: "الهاتف / التواصل",
        patientCountry: "الدولة",
        planTitle: "عنوان الخطة",
        planTitlePlaceholder: "مثال: زراعة الفك العلوي والزيركون",
        planLocale: "لغة العرض",
        planCurrency: "العملة",
        submit: "إنشاء الخطة",
        creating: "جارٍ الإنشاء...",
      },
      shareModal: {
        title: "رابط عرض المريض",
        subtitle: "شارك رابط العرض التفاعلي والمحاكاة ثلاثية الأبعاد بأمان مع المريض.",
        createLink: "إنشاء رابط جديد",
        creating: "جارٍ الإنشاء...",
        copyLink: "نسخ الرابط",
        copied: "تم النسخ",
        openPreview: "معاينة",
        revoke: "إلغاء",
        views: "المشاهدات",
        accepted: "تم القبول",
        activeLinks: "الروابط النشطة",
        noLinks: "لم يتم إنشاء روابط مشاركة بعد.",
      },
    },
    pages: {
      clinicTitle: "ملف العيادة",
      clinicSubtitle: "إدارة الهوية وبيانات التواصل والشعار وإعدادات عروض PDF.",
      doctorsTitle: "الفريق الطبي",
      doctorsSubtitle: "إدارة ملفات الأطباء التي تظهر في خطط العلاج.",
      addDoctor: "إضافة طبيب",
      pricingTitle: "العلاجات والأسعار",
      pricingSubtitle: "إدارة قائمة الإجراءات السنية وجداول الأسعار.",
      addTreatment: "إضافة إجراء",
      templateTitle: "قوالب العرض",
      templateSubtitle: "اختر تصاميم عروض PDF والعروض الرقمية للمرضى.",
      packagesTitle: "الاشتراك والباقات",
      packagesSubtitle: "إدارة باقة الاشتراك الحالية والحصة الشهرية والباقات الإضافية.",
      currentPlan: "الباقة الحالية",
      monthly: "شهري",
      yearly: "سنوي",
      settingsTitle: "الإعدادات",
      settingsSubtitle: "إدارة تفضيلات الحساب والعيادة.",
    },
  },
  ru: {
    common: {
      save: "Сохранить",
      saving: "Сохранение...",
      saved: "Сохранено",
      cancel: "Отмена",
      close: "Закрыть",
      delete: "Удалить",
      edit: "Изменить",
      add: "Добавить",
      create: "Создать",
      search: "Поиск...",
      all: "Все",
      loading: "Загрузка...",
      retry: "Повторить",
      back: "Назад",
      next: "Далее",
      copy: "Копировать",
      copied: "Скопировано",
      open: "Открыть",
      download: "Скачать",
      active: "Активен",
      inactive: "Неактивен",
      yes: "Да",
      no: "Нет",
      errorGeneric: "Произошла ошибка. Попробуйте еще раз.",
    },
    nav: {
      overview: "Обзор",
      overviewShort: "Обзор",
      plans: "Планы лечения",
      plansShort: "Планы",
      settings: "Настройки",
      settingsShort: "Настройки",
      clinic: "Клиника",
      doctors: "Врачи",
      staff: "Сотрудники",
      pricing: "Прайс-лист",
      packages: "Тариф",
      complaints: "Поддержка",
      logout: "Выйти",
      logoutLong: "Выйти из системы",
    },
    dashboard: {
      goodMorning: "Доброе утро",
      goodAfternoon: "Добрый день",
      goodEvening: "Добрый вечер",
      newPlan: "Новый план",
      newPatient: "Новый пациент",
      tabPlans: "Планы лечения",
      tabPatients: "Пациенты",
      tabDoctors: "Врачи",
      searchPlaceholder: "Поиск пациента или плана...",
      filterAll: "Все",
      filterDraft: "Черновик",
      filterReady: "Готов",
      filterSent: "Отправлен",
      filterViewed: "Просмотрен",
      filterAccepted: "Одобрен",
      noPlans: "Планы лечения еще не созданы.",
      noPatients: "Зарегистрированных пациентов пока нет.",
      noDoctors: "Врачи еще не добавлены.",
      createFirstPlan: "Создать первый план",
      addFirstPatient: "Добавить первого пациента",
      patientModalTitle: "Новый пациент",
      patientNameLabel: "ФИО пациента",
      patientNamePlaceholder: "Например: Анна Иванова",
      patientContactLabel: "Телефон / Email",
      patientContactPlaceholder: "+7 900 000 00 00",
      patientCountryLabel: "Страна",
      createPatientCta: "Сохранить пациента",
      setupChipLabel: "Завершить настройку",
      planQuotaTitle: "Месячный лимит планов",
      planQuotaUsed: "использовано",
      upgradeCta: "Улучшить тариф",
      openStudio: "Открыть в студии",
    },
    plans: {
      title: "Планы лечения",
      subtitle: "Все цифровые планы лечения, подготовленные для ваших пациентов.",
      newPlan: "Новый план лечения",
      searchPlaceholder: "Поиск по имени пациента или названию плана...",
      status: {
        draft: "Черновик",
        ready: "Готов",
        sent: "Отправлен",
        viewed: "Просмотрен",
        accepted: "Одобрен",
        expired: "Истек",
      },
      createModal: {
        title: "Новый план лечения",
        subtitle: "Выберите пациента или создайте нового, чтобы начать планирование.",
        selectPatient: "Выбрать пациента",
        newPatientTab: "Новый пациент",
        existingPatientTab: "Существующий",
        patientName: "ФИО пациента",
        patientPhone: "Телефон / Контакт",
        patientCountry: "Страна",
        planTitle: "Название плана",
        planTitlePlaceholder: "Напр.: Имплантация верхней челюсти и цирконий",
        planLocale: "Язык презентации",
        planCurrency: "Валюта",
        submit: "Создать план",
        creating: "Создание...",
      },
      shareModal: {
        title: "Ссылка для пациента",
        subtitle: "Отправьте пациенту защищенную ссылку на мобильную презентацию и 3D-симуляцию.",
        createLink: "Создать ссылку",
        creating: "Создание...",
        copyLink: "Копировать ссылку",
        copied: "Скопировано",
        openPreview: "Предпросмотр",
        revoke: "Отозвать",
        views: "Просмотры",
        accepted: "Одобрено",
        activeLinks: "Активные ссылки",
        noLinks: "Ссылки для обмена еще не созданы.",
      },
    },
    pages: {
      clinicTitle: "Профиль клиники",
      clinicSubtitle: "Управляйте брендом, контактами, логотипом и настройками PDF.",
      doctorsTitle: "Врачи клиники",
      doctorsSubtitle: "Настройте профили врачей для отображения в планах лечения.",
      addDoctor: "Добавить врача",
      pricingTitle: "Процедуры и цены",
      pricingSubtitle: "Управляйте каталогом процедур и прайс-листами клиники.",
      addTreatment: "Добавить процедуру",
      templateTitle: "Шаблоны презентаций",
      templateSubtitle: "Выберите дизайн-тему для PDF и цифровых презентаций пациентов.",
      packagesTitle: "Подписка и тарифы",
      packagesSubtitle: "Управляйте текущим тарифом, лимитами и дополнительными пакетами.",
      currentPlan: "Текущий тариф",
      monthly: "Ежемесячно",
      yearly: "Ежегодно",
      settingsTitle: "Настройки",
      settingsSubtitle: "Управляйте настройками аккаунта и клиники.",
    },
  },
};
