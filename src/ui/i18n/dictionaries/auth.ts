import type { Locale } from "@/shared/locale";

export interface AuthDictionary {
  readonly common: {
    readonly close: string;
    readonly retry: string;
    readonly backHome: string;
    readonly logout: string;
  };
  readonly tabs: {
    readonly login: string;
    readonly register: string;
  };
  readonly register: {
    readonly badge: string;
    readonly title: string;
    readonly socialLabel: string;
    readonly alertTitle: string;
    readonly namePlaceholder: string;
    readonly signerPlaceholder: string;
    readonly emailPlaceholder: string;
    readonly phonePlaceholder: string;
    readonly addressPlaceholder: string;
    readonly passwordPlaceholder: string;
    readonly submit: string;
    readonly submitting: string;
    readonly haveAccount: string;
    readonly goToLogin: string;
    readonly termsPrefix: string;
    readonly termsLink: string;
    readonly termsSuffix: string;
    readonly termsLoadError: string;
    readonly errors: {
      readonly nameRequired: string;
      readonly nameMin: string;
      readonly signerRequired: string;
      readonly emailRequired: string;
      readonly emailInvalid: string;
      readonly phoneRequired: string;
      readonly phoneInvalid: string;
      readonly addressRequired: string;
      readonly passwordRequired: string;
      readonly passwordMin: string;
      readonly termsRequired: string;
      readonly checkFields: string;
    };
  };
  readonly login: {
    readonly badge: string;
    readonly title: string;
    readonly socialLabel: string;
    readonly alertTitle: string;
    readonly emailPlaceholder: string;
    readonly passwordPlaceholder: string;
    readonly rememberMe: string;
    readonly forgotPassword: string;
    readonly submit: string;
    readonly submitting: string;
    readonly noAccount: string;
    readonly goToRegister: string;
    readonly errors: {
      readonly emailRequired: string;
      readonly emailInvalid: string;
      readonly passwordRequired: string;
      readonly fillAll: string;
    };
  };
  readonly overlay: {
    readonly leftTitle: string;
    readonly leftBody: string;
    readonly leftHint: string;
    readonly leftCta: string;
    readonly rightTitle: string;
    readonly rightBody: string;
    readonly rightHint: string;
    readonly rightCta: string;
  };
  readonly termsModal: {
    readonly fallbackTitle: string;
    readonly versionPrefix: string;
    readonly effectivePrefix: string;
    readonly loading: string;
    readonly loadError: string;
    readonly acceptLabel: string;
    readonly closeLabel: string;
  };
  readonly termsGate: {
    readonly badgePrefix: string;
    readonly subtitle: string;
    readonly checkboxPrefix: string;
    readonly checkboxSuffix: string;
    readonly errorUnchecked: string;
    readonly errorGeneric: string;
    readonly submitting: string;
    readonly submit: string;
  };
  readonly setup: {
    readonly steps: {
      readonly language: string;
      readonly clinic: string;
      readonly prefs: string;
    };
    readonly defer: string;
    readonly deferring: string;
    readonly back: string;
    readonly next: string;
    readonly finish: string;
    readonly saving: string;
    readonly languageSubtitle: string;
    readonly clinicTitle: string;
    readonly clinicSubtitle: string;
    readonly prefsTitle: string;
    readonly prefsSubtitle: string;
  };
}

export const AUTH_DICT: Readonly<Record<Locale, AuthDictionary>> = {
  tr: {
    common: {
      close: "Kapat",
      retry: "Tekrar Dene",
      backHome: "Ana sayfaya dön",
      logout: "Çıkış Yap",
    },
    tabs: {
      login: "Giriş Yap",
      register: "Kayıt Ol",
    },
    register: {
      badge: "Yeni Klinik Kaydı",
      title: "Hesap Oluşturun",
      socialLabel: "veya klinik e-postanız ile kayıt olun",
      alertTitle: "Kayıt Bilgilerini Kontrol Edin",
      namePlaceholder: "Klinik / Poliklinik Adı",
      signerPlaceholder: "Yetkili Hekim Adı",
      emailPlaceholder: "Kurumsal E-posta (klinik@ornek.com)",
      phonePlaceholder: "Telefon (+90 212...)",
      addressPlaceholder: "Şehir / İlçe (İstanbul)",
      passwordPlaceholder: "Şifre (En az 8 karakter)",
      submit: "Kayıt Ol",
      submitting: "Hesap Oluşturuluyor...",
      haveAccount: "Zaten bir klinik hesabınız var mı?",
      goToLogin: "Giriş Yapın",
      termsPrefix: "",
      termsLink: "Üyelik ve Kullanım Sözleşmesi",
      termsSuffix:
        "'ni (fikri mülkiyetin korunması ve yetkisiz/tekrarlı kullanımlarda hukuki yaptırım maddesi dahil) okudum, kabul ediyorum.",
      termsLoadError: "Sözleşme sürümü yüklenemedi.",
      errors: {
        nameRequired: "Klinik veya poliklinik adı zorunludur.",
        nameMin: "Klinik adı en az 2 karakter olmalıdır.",
        signerRequired: "Yetkili hekim adı zorunludur.",
        emailRequired: "Kurumsal e-posta adresi zorunludur.",
        emailInvalid: "Geçerli bir e-posta adresi giriniz (örn. klinik@ornek.com).",
        phoneRequired: "Telefon numarası zorunludur.",
        phoneInvalid: "Geçerli bir telefon numarası giriniz.",
        addressRequired: "Şehir / ilçe bilgisi zorunludur.",
        passwordRequired: "Şifre alanı zorunludur.",
        passwordMin: "Şifreniz en az 8 karakter olmalıdır.",
        termsRequired: "Üyelik ve Kullanım Sözleşmesi'ni onaylamanız zorunludur.",
        checkFields: "Lütfen işaretli alanları kontrol ederek tekrar deneyin.",
      },
    },
    login: {
      badge: "Klinik Girişi",
      title: "Giriş Yapın",
      socialLabel: "veya kayıtlı e-posta hesabınızı kullanın",
      alertTitle: "Giriş Yapılamadı",
      emailPlaceholder: "E-posta (klinik@ornek.com)",
      passwordPlaceholder: "Şifreniz",
      rememberMe: "Oturumu açık tut",
      forgotPassword: "Şifrenizi mi unuttunuz?",
      submit: "Giriş Yap",
      submitting: "Giriş Yapılıyor...",
      noAccount: "Henüz klinik hesabınız yok mu?",
      goToRegister: "Kayıt Olun",
      errors: {
        emailRequired: "E-posta adresi zorunludur.",
        emailInvalid: "Geçerli bir e-posta adresi giriniz.",
        passwordRequired: "Lütfen şifrenizi giriniz.",
        fillAll: "Lütfen giriş bilgilerinizi eksiksiz doldurun.",
      },
    },
    overlay: {
      leftTitle: "Tekrar Hoş Geldiniz!",
      leftBody:
        "Klinik çalışma alanınıza, hasta tedavi planlarınıza ve 3D odontogram sunumlarınıza kaldığınız yerden devam etmek için giriş yapın.",
      leftHint: "Güvenli klinik oturumu",
      leftCta: "Giriş Yap",
      rightTitle: "Treatment Plus'a Katılın",
      rightBody:
        "Premium tedavi planları, 3D diş simülasyonları ve çok dilli hasta sunumlarıyla kliniğinizin kabul oranını artırın.",
      rightHint: "Dakikalar içinde hazır",
      rightCta: "Kayıt Ol",
    },
    termsModal: {
      fallbackTitle: "Üyelik ve Kullanım Sözleşmesi",
      versionPrefix: "Sürüm",
      effectivePrefix: "Yürürlük:",
      loading: "Sözleşme metni yükleniyor...",
      loadError: "Sözleşme metni şu anda yüklenemedi. Lütfen sayfayı yenileyip tekrar deneyin.",
      acceptLabel: "Okudum, Kabul Ediyorum",
      closeLabel: "Kapat",
    },
    termsGate: {
      badgePrefix: "Güncel Sözleşme Onayı Gerekli · Sürüm",
      subtitle:
        "Platformu kullanmaya devam edebilmek için güncel üyelik ve fikri mülkiyet sözleşmesini inceleyip onaylamanız gerekmektedir.",
      checkboxPrefix: "",
      checkboxSuffix:
        "metnini, fikri mülkiyetin korunması ve yetkisiz/tekrarlı kullanımlarda hukuki yaptırımlar dahil tüm maddeleriyle okudum ve kabul ediyorum.",
      errorUnchecked: "Devam etmek için Üyelik ve Kullanım Sözleşmesi'ni onaylamanız gerekir.",
      errorGeneric: "Onay kaydedilemedi. Lütfen tekrar deneyin.",
      submitting: "Kaydediliyor...",
      submit: "Onayla ve Devam Et",
    },
    setup: {
      steps: {
        language: "Dil",
        clinic: "Klinik",
        prefs: "Tercihler",
      },
      defer: "Şimdilik geç",
      deferring: "Yönlendiriliyor...",
      back: "Geri",
      next: "Devam et",
      finish: "Panele geç",
      saving: "Kaydediliyor...",
      languageSubtitle: "Panel ve varsayılan hasta sunum dilinizi seçin.",
      clinicTitle: "Klinik bilgileri",
      clinicSubtitle: "PDF kapak ve iletişim sayfalarınızda yer alacak temel bilgiler.",
      prefsTitle: "Görünüm tercihleri",
      prefsSubtitle: "Para birimi ve renk paletinizi belirleyin.",
    },
  },
  en: {
    common: {
      close: "Close",
      retry: "Try Again",
      backHome: "Back to home",
      logout: "Sign Out",
    },
    tabs: {
      login: "Sign In",
      register: "Sign Up",
    },
    register: {
      badge: "New Clinic Registration",
      title: "Create Account",
      socialLabel: "or register with your clinic email",
      alertTitle: "Check Registration Details",
      namePlaceholder: "Clinic / Practice Name",
      signerPlaceholder: "Lead Clinician Name",
      emailPlaceholder: "Work Email (clinic@example.com)",
      phonePlaceholder: "Phone (+1 / +44 / +90...)",
      addressPlaceholder: "City / Address",
      passwordPlaceholder: "Password (min. 8 characters)",
      submit: "Create Account",
      submitting: "Creating Account...",
      haveAccount: "Already have a clinic account?",
      goToLogin: "Sign In",
      termsPrefix: "I have read and agree to the ",
      termsLink: "Membership & Terms of Use Agreement",
      termsSuffix:
        " (including intellectual property protection and legal remedies for unauthorized/repeated use).",
      termsLoadError: "Could not load agreement version.",
      errors: {
        nameRequired: "Clinic name is required.",
        nameMin: "Clinic name must be at least 2 characters.",
        signerRequired: "Lead clinician name is required.",
        emailRequired: "Work email is required.",
        emailInvalid: "Enter a valid email address (e.g. clinic@example.com).",
        phoneRequired: "Phone number is required.",
        phoneInvalid: "Enter a valid phone number.",
        addressRequired: "City / address is required.",
        passwordRequired: "Password is required.",
        passwordMin: "Password must be at least 8 characters.",
        termsRequired: "You must accept the Membership & Terms of Use Agreement.",
        checkFields: "Please review the highlighted fields and try again.",
      },
    },
    login: {
      badge: "Clinic Sign In",
      title: "Sign In",
      socialLabel: "or use your registered email",
      alertTitle: "Sign In Failed",
      emailPlaceholder: "Email (clinic@example.com)",
      passwordPlaceholder: "Password",
      rememberMe: "Keep me signed in",
      forgotPassword: "Forgot password?",
      submit: "Sign In",
      submitting: "Signing In...",
      noAccount: "Don't have a clinic account yet?",
      goToRegister: "Sign Up",
      errors: {
        emailRequired: "Email address is required.",
        emailInvalid: "Please enter a valid email address.",
        passwordRequired: "Please enter your password.",
        fillAll: "Please fill in your sign-in details.",
      },
    },
    overlay: {
      leftTitle: "Welcome Back!",
      leftBody:
        "Sign in to continue managing your clinic workspace, patient treatment plans, and 3D dental presentations.",
      leftHint: "Secure clinic session",
      leftCta: "Sign In",
      rightTitle: "Join Treatment Plus",
      rightBody:
        "Increase patient acceptance with premium treatment plans, 3D dental simulations, and multilingual presentations.",
      rightHint: "Ready in minutes",
      rightCta: "Sign Up",
    },
    termsModal: {
      fallbackTitle: "Membership & Terms of Use Agreement",
      versionPrefix: "Version",
      effectivePrefix: "Effective:",
      loading: "Loading agreement text...",
      loadError: "Unable to load agreement text right now. Please refresh and try again.",
      acceptLabel: "I Read & Accept",
      closeLabel: "Close",
    },
    termsGate: {
      badgePrefix: "Agreement Acceptance Required · Version",
      subtitle:
        "To continue using the platform, please review and accept the latest membership and intellectual property agreement.",
      checkboxPrefix: "I have read and accept the ",
      checkboxSuffix:
        " including all clauses on intellectual property protection and legal remedies for unauthorized or repeated use.",
      errorUnchecked: "Please accept the Membership & Terms of Use Agreement to continue.",
      errorGeneric: "Could not save acceptance. Please try again.",
      submitting: "Saving...",
      submit: "Accept & Continue",
    },
    setup: {
      steps: {
        language: "Language",
        clinic: "Clinic",
        prefs: "Preferences",
      },
      defer: "Skip for now",
      deferring: "Redirecting...",
      back: "Back",
      next: "Continue",
      finish: "Go to Dashboard",
      saving: "Saving...",
      languageSubtitle: "Choose your panel and default patient presentation language.",
      clinicTitle: "Clinic details",
      clinicSubtitle: "Essential contact details shown on your PDF cover and contact pages.",
      prefsTitle: "Appearance preferences",
      prefsSubtitle: "Select your default currency and brand color palette.",
    },
  },
  ar: {
    common: {
      close: "إغلاق",
      retry: "إعادة المحاولة",
      backHome: "العودة للرئيسية",
      logout: "تسجيل الخروج",
    },
    tabs: {
      login: "تسجيل الدخول",
      register: "إنشاء حساب",
    },
    register: {
      badge: "تسجيل عيادة جديدة",
      title: "إنشاء حساب",
      socialLabel: "أو سجل باستخدام بريد العيادة",
      alertTitle: "تحقق من بيانات التسجيل",
      namePlaceholder: "اسم العيادة / المركز",
      signerPlaceholder: "اسم الطبيب المسؤول",
      emailPlaceholder: "البريد الإلكتروني للعمل (clinic@example.com)",
      phonePlaceholder: "رقم الهاتف",
      addressPlaceholder: "المدينة / العنوان",
      passwordPlaceholder: "كلمة المرور (8 أحرف على الأقل)",
      submit: "إنشاء حساب",
      submitting: "جارٍ إنشاء الحساب...",
      haveAccount: "هل لديك حساب عيادة بالفعل؟",
      goToLogin: "تسجيل الدخول",
      termsPrefix: "قرأت وأوافق على ",
      termsLink: "اتفاقية العضوية وشروط الاستخدام",
      termsSuffix:
        " (بما في ذلك حماية الملكية الفكرية والإجراءات القانونية ضد الاستخدام غير المصرح به أو المتكرر).",
      termsLoadError: "تعذر تحميل إصدار الاتفاقية.",
      errors: {
        nameRequired: "اسم العيادة مطلوب.",
        nameMin: "يجب أن يكون اسم العيادة حرفين على الأقل.",
        signerRequired: "اسم الطبيب المسؤول مطلوب.",
        emailRequired: "البريد الإلكتروني مطلوب.",
        emailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
        phoneRequired: "رقم الهاتف مطلوب.",
        phoneInvalid: "يرجى إدخال رقم هاتف صحيح.",
        addressRequired: "المدينة / العنوان مطلوب.",
        passwordRequired: "كلمة المرور مطلوبة.",
        passwordMin: "يجب أن تكون كلمة المرور 8 أحرف على الأقل.",
        termsRequired: "يجب الموافقة على اتفاقية العضوية وشروط الاستخدام.",
        checkFields: "يرجى مراجعة الحقول المحددة والمحاولة مرة أخرى.",
      },
    },
    login: {
      badge: "دخول العيادة",
      title: "تسجيل الدخول",
      socialLabel: "أو استخدم بريدك الإلكتروني المسجل",
      alertTitle: "فشل تسجيل الدخول",
      emailPlaceholder: "البريد الإلكتروني",
      passwordPlaceholder: "كلمة المرور",
      rememberMe: "البقاء قيد تسجيل الدخول",
      forgotPassword: "هل نسيت كلمة المرور؟",
      submit: "تسجيل الدخول",
      submitting: "جارٍ تسجيل الدخول...",
      noAccount: "ليس لديك حساب عيادة بعد؟",
      goToRegister: "إنشاء حساب",
      errors: {
        emailRequired: "البريد الإلكتروني مطلوب.",
        emailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
        passwordRequired: "يرجى إدخال كلمة المرور.",
        fillAll: "يرجى إكمال بيانات تسجيل الدخول.",
      },
    },
    overlay: {
      leftTitle: "مرحبًا بعودتك!",
      leftBody:
        "سجّل الدخول لمتابعة إدارة مساحة عمل عيادتك وخطط علاج المرضى والعروض ثلاثية الأبعاد.",
      leftHint: "جلسة عيادة آمنة",
      leftCta: "تسجيل الدخول",
      rightTitle: "انضم إلى Treatment Plus",
      rightBody:
        "ارفع معدل قبول المرضى عبر خطط علاج فاخرة ومحاكاة ثلاثية الأبعاد وعروض متعددة اللغات.",
      rightHint: "جاهز خلال دقائق",
      rightCta: "إنشاء حساب",
    },
    termsModal: {
      fallbackTitle: "اتفاقية العضوية وشروط الاستخدام",
      versionPrefix: "الإصدار",
      effectivePrefix: "تاريخ السريان:",
      loading: "جارٍ تحميل نص الاتفاقية...",
      loadError: "تعذر تحميل نص الاتفاقية حاليًا. يرجى تحديث الصفحة والمحاولة مجددًا.",
      acceptLabel: "قرأت وأوافق",
      closeLabel: "إغلاق",
    },
    termsGate: {
      badgePrefix: "مطلوب الموافقة على الاتفاقية · الإصدار",
      subtitle:
        "لمتابعة استخدام المنصة، يرجى مراجعة أحدث اتفاقية للعضوية والملكية الفكرية والموافقة عليها.",
      checkboxPrefix: "قرأت وأوافق على ",
      checkboxSuffix:
        " بما في ذلك جميع بنود حماية الملكية الفكرية والإجراءات القانونية ضد الاستخدام غير المصرح به أو المتكرر.",
      errorUnchecked: "يرجى الموافقة على اتفاقية العضوية وشروط الاستخدام للمتابعة.",
      errorGeneric: "تعذر حفظ الموافقة. يرجى المحاولة مرة أخرى.",
      submitting: "جارٍ الحفظ...",
      submit: "موافقة ومتابعة",
    },
    setup: {
      steps: {
        language: "اللغة",
        clinic: "العيادة",
        prefs: "التفضيلات",
      },
      defer: "تخطي الآن",
      deferring: "جارٍ التوجيه...",
      back: "رجوع",
      next: "متابعة",
      finish: "الانتقال إلى اللوحة",
      saving: "جارٍ الحفظ...",
      languageSubtitle: "اختر لغة لوحة التحكم ولغة عروض المرضى الافتراضية.",
      clinicTitle: "بيانات العيادة",
      clinicSubtitle: "بيانات التواصل الأساسية التي تظهر على غلاف PDF وصفحة التواصل.",
      prefsTitle: "تفضيلات المظهر",
      prefsSubtitle: "حدد العملة الافتراضية ولوحة الألوان.",
    },
  },
  ru: {
    common: {
      close: "Закрыть",
      retry: "Повторить",
      backHome: "На главную",
      logout: "Выйти",
    },
    tabs: {
      login: "Войти",
      register: "Регистрация",
    },
    register: {
      badge: "Регистрация клиники",
      title: "Создать аккаунт",
      socialLabel: "или зарегистрируйтесь с почтой клиники",
      alertTitle: "Проверьте данные регистрации",
      namePlaceholder: "Название клиники",
      signerPlaceholder: "Имя главного врача",
      emailPlaceholder: "Корпоративная почта (clinic@example.com)",
      phonePlaceholder: "Телефон",
      addressPlaceholder: "Город / адрес",
      passwordPlaceholder: "Пароль (минимум 8 символов)",
      submit: "Зарегистрироваться",
      submitting: "Создание аккаунта...",
      haveAccount: "Уже есть аккаунт клиники?",
      goToLogin: "Войти",
      termsPrefix: "Я прочитал(а) и принимаю ",
      termsLink: "Пользовательское соглашение",
      termsSuffix:
        " (включая защиту интеллектуальной собственности и правовые меры при несанкционированном/повторном использовании).",
      termsLoadError: "Не удалось загрузить версию соглашения.",
      errors: {
        nameRequired: "Укажите название клиники.",
        nameMin: "Название клиники должно содержать минимум 2 символа.",
        signerRequired: "Укажите имя ответственного врача.",
        emailRequired: "Укажите корпоративный email.",
        emailInvalid: "Введите корректный email (например, clinic@example.com).",
        phoneRequired: "Укажите номер телефона.",
        phoneInvalid: "Введите корректный номер телефона.",
        addressRequired: "Укажите город или адрес.",
        passwordRequired: "Введите пароль.",
        passwordMin: "Пароль должен содержать минимум 8 символов.",
        termsRequired: "Необходимо принять Пользовательское соглашение.",
        checkFields: "Проверьте выделенные поля и повторите попытку.",
      },
    },
    login: {
      badge: "Вход для клиник",
      title: "Вход",
      socialLabel: "или используйте зарегистрированный email",
      alertTitle: "Ошибка входа",
      emailPlaceholder: "Email (clinic@example.com)",
      passwordPlaceholder: "Пароль",
      rememberMe: "Оставаться в системе",
      forgotPassword: "Забыли пароль?",
      submit: "Войти",
      submitting: "Выполняется вход...",
      noAccount: "Еще нет аккаунта клиники?",
      goToRegister: "Зарегистрироваться",
      errors: {
        emailRequired: "Укажите email.",
        emailInvalid: "Введите корректный email.",
        passwordRequired: "Введите пароль.",
        fillAll: "Пожалуйста, заполните все поля входа.",
      },
    },
    overlay: {
      leftTitle: "С возвращением!",
      leftBody:
        "Войдите, чтобы продолжить работу с планами лечения пациентов и 3D-презентациями вашей клиники.",
      leftHint: "Защищенная сессия клиники",
      leftCta: "Войти",
      rightTitle: "Присоединяйтесь к Treatment Plus",
      rightBody:
        "Повышайте согласие пациентов с премиальными планами лечения, 3D-симуляциями и многоязычными презентациями.",
      rightHint: "Готово за несколько минут",
      rightCta: "Регистрация",
    },
    termsModal: {
      fallbackTitle: "Пользовательское соглашение",
      versionPrefix: "Версия",
      effectivePrefix: "Действует с:",
      loading: "Загрузка текста соглашения...",
      loadError: "Не удалось загрузить текст соглашения. Обновите страницу и попробуйте снова.",
      acceptLabel: "Прочитал(а) и принимаю",
      closeLabel: "Закрыть",
    },
    termsGate: {
      badgePrefix: "Требуется согласие с условиями · Версия",
      subtitle:
        "Чтобы продолжить работу на платформе, ознакомьтесь с актуальным соглашением и подтвердите согласие.",
      checkboxPrefix: "Я прочитал(а) и принимаю ",
      checkboxSuffix:
        " включая все пункты о защите интеллектуальной собственности и правовых мерах при нарушениях и повторном использовании.",
      errorUnchecked: "Для продолжения необходимо принять Пользовательское соглашение.",
      errorGeneric: "Не удалось сохранить согласие. Попробуйте еще раз.",
      submitting: "Сохранение...",
      submit: "Принять и продолжить",
    },
    setup: {
      steps: {
        language: "Язык",
        clinic: "Клиника",
        prefs: "Настройки",
      },
      defer: "Пропустить",
      deferring: "Переход...",
      back: "Назад",
      next: "Продолжить",
      finish: "В панель управления",
      saving: "Сохранение...",
      languageSubtitle: "Выберите язык панели и язык презентаций по умолчанию.",
      clinicTitle: "Данные клиники",
      clinicSubtitle: "Основные контакты для обложки и контактной страницы PDF.",
      prefsTitle: "Настройки оформления",
      prefsSubtitle: "Выберите валюту и цветовую палитру по умолчанию.",
    },
  },
};
