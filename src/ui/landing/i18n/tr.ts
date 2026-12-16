import type { LandingDictionary } from "./dictionary";

export const tr: LandingDictionary = {
  meta: {
    title: "Treatment+ | Diş Klinikleri İçin 3D Tedavi Sunum Platformu",
    description:
      "Hastalarınıza tedavi planlarını 3D film ve hastaya özel web sitesi olarak sunun. Animasyonlu prosedürler ve mobil uyumlu, güvenli paylaşılabilir planlarla vaka kabul oranınızı artırın.",
  },
  header: {
    login: "Giriş Yap",
    pricing: "Paketler",
    faq: "SSS",
    languageMenuLabel: "Dil seçimi",
    homeAriaLabel: "Treatment+ ana sayfa",
    navAriaLabel: "Ana gezinme",
  },
  hero: {
    eyebrow: "Diş klinikleri için 3D tedavi sunumu",
    titlePrefix: "Tedavi Planlamasında",
    titleHighlight: "3 Boyutlu Dönüşüm",
    tagline: "Bir kez hazırlayın. 3D film, web sitesi ve mobil bağlantı olarak sunun.",
    plansAriaLabel: "Örnek planlar",
    sampleCta: "Örnek Planı İncele",
    professionalCta: "Profesyonel Planı İncele",
    freeTrial: {
      badge: "YENİ ÜYELERE ÖZEL",
      title: "{count} Ücretsiz Tedavi Planı Hediye",
      subtitle: "Kayıt olurken paket seçmenize gerek yok · Kredi kartı gerekmez",
      cta: "Ücretsiz Başla",
    },
    scene: {
      ariaLabel: "Treatment+ hasta sunumu örnekleri: masaüstü, mobil ve PDF",
      planLabel: "Tedavi planı",
      planTitle: "Yeni gülüşünüz",
      preparedFor: "Ayşe Yılmaz için hazırlandı",
      viewPlan: "Planı görüntüle",
      coverTitle: "Kişisel tedavi planınız",
      patientName: "Ayşe Yılmaz",
      approved: { title: "Plan onaylandı", caption: "Ayşe Yılmaz · mobilden" },
      movie: { title: "3D film hazır", caption: "Tedavi süreci · 02:10" },
      language: { title: "Arapça gönderildi", caption: "Her hasta kendi dilinde" },
      shared: { title: "Güvenli bağlantı", caption: "WhatsApp · az önce" },
    },
  },
  trust: {
    ariaLabel: "Treatment+ güven göstergeleri",
    lead: "Treatment+, diş klinikleri için 3D tedavi sunum platformudur;",
    leadMuted: "hastanın kararını hızlandırır.",
    items: [
      {
        value: "%42",
        label: "Daha yüksek vaka kabulü",
        detail: "Çok aşamalı implant ve estetik protetik planlarda",
      },
      {
        value: "2.4x",
        label: "Daha hızlı hasta kararı",
        detail: "Mobil paylaşılabilir 3D hasta sunumu ile",
      },
      {
        value: "%50",
        label: "Daha kısa konsültasyon",
        detail: "Röntgen anlatımı yerine doğrudan 3D simülasyon",
      },
    ],
    clientsAriaLabel: "Müşterilerimiz",
    clientsTitle: "Bizi tercih eden klinikler",
  },
  madeFor: {
    heading: {
      eyebrow: "Kimler için",
      title: "Büyük kararlar.",
      titleMuted: "",
    },
    description:
      "Çok aşamalı tedaviler yüksek maliyetlidir; hastalar teklifleri yurt içinde ve yurt dışında karşılaştırır. Planınız, neden doğru tercih olduğunuzu göstermeli.",
    you: "Siz",
    cards: [
      {
        title: "Sağlık turizmi",
        description: "Yurt dışından gelen hastalar için çok dilli, mobil uyumlu sunum.",
      },
      {
        title: "Yerel hastalar",
        description: "Tam ağız ve ileri estetik tedavi yapan klinikler için.",
      },
    ],
  },
  showcase: {
    heading: {
      eyebrow: "Paket içeriği",
      title: "Fark yaratın.",
      titleMuted: "Seçilmeniz için her neden.",
    },
    formatsAriaLabel: "Görünüm biçimi",
    tabsAriaLabel: "Sunum bölümleri",
    formats: { pdf: "PDF", desktop: "Masaüstü", mobile: "Mobil" },
    tabs: [
      { title: "Kapak", description: "Hastaya özel karşılama" },
      { title: "Klinik ve hekimler", description: "Kliniğinizi ve kadronuzu tanıtın" },
      { title: "3D tedavi filmi", description: "Tedavi süreci baştan sona" },
      { title: "Tedavi planı ve fiyatlar", description: "Faz bazlı, kalem kalem döküm" },
      { title: "Hastaya özel web sitesi", description: "Professional pakete özel" },
      { title: "Onay ve iletişim", description: "Hasta planı mobilden onaylar" },
    ],
  },
  flow: {
    heading: {
      eyebrow: "Paketleriniz",
      title: "Önce 3D film,",
      titleMuted: "isterseniz web sitesi.",
    },
    options: [
      {
        title: "Communication Paket",
        lead: "3D tedavi filmi.",
        text: "Planınızı hastaya özel 3D film olarak sunun; faz bazlı plan ve fiyat dökümü filmin yanında gelir.",
      },
      {
        title: "Professional Paket",
        lead: "Film + web sitesi.",
        text: "Communication'daki her şeye ek olarak planı kliniğinize ait, hastaya özel bir web sitesinde sunun.",
      },
    ],
    tiles: ["3D film", "Web sitesi"],
    channelsLabel: "Tek bağlantı, her kanalda",
    channels: ["WhatsApp", "E-posta", "PDF", "QR"],
  },
  features: {
    heading: {
      eyebrow: "Akıllı özellikler",
      title: "Sizin için hızlı.",
      titleMuted: "Hastanız için anlaşılır.",
    },
    createdIn: "Treatment+ ile oluşturulur",
    odontogram: {
      title: "İnteraktif 3D odontogramlar",
      description: "360° döndürülebilir çene modelinde bulguları ve planı gösterin.",
    },
    plans: {
      title: "Dakikalar içinde plan.",
      description: "Planı bir kez kaydedin, her hastada yeniden kullanın.",
      unit: "işlem",
      ready: "Gönderime hazır",
    },
    movie: {
      title: "Animasyonlu tedavi prosedürleri",
      description: "İmplant, kanal ve protez aşamalarını adım adım izletin.",
    },
    mobile: {
      title: "Mobil uyumlu ve paylaşılabilir",
      description: "PDF yerine hastaya özel güvenli bir bağlantı gönderin.",
      approve: "Planı onayla",
      approved: "Onaylandı",
    },
    strip: [
      "Her dil, her para birimi",
      "Faz faz plan",
      "Tek güvenli link",
      "Klinik markanız",
    ],
    toothAriaLabel: "Sürükleyerek döndürülebilen interaktif 3D diş modeli",
    toothFallbackAlt: "Beyaz diş illüstrasyonu",
    dragHint: "Sürükleyerek döndürün",
  },
  languages: {
    heading: {
      eyebrow: "Çok dilli sunum",
      title: "Her hastaya",
      titleMuted: "kendi dilinde.",
    },
    description:
      "Sağlık turizminde hasta planını kendi dilinde okuduğunda güven artar. Planı bir kez hazırlayın, hastanıza anladığı dilde sunun.",
    cardsAriaLabel: "Desteklenen diller",
    map: {
      ariaLabel: "Treatment+ klinik ağı dünya haritası",
      growing: "Klinik sayımızın hızla arttığı bölgeler",
      fresh: "Yeni kurulan bölgeler",
    },
  },
  quote: {
    heading: {
      eyebrow: "Hasta onayı",
      title: "Hastanız tedaviyi görünce",
      titleMuted: "güvenle onaylar.",
    },
    quote:
      "Hastalarımız 3D model üzerinde implant açısını ve zirkonyum restorasyonu gördüğünde, tedavi sürecine çok daha yüksek bir güvenle onay veriyor.",
    source: "Ağız & Diş Sağlığı Poliklinikleri",
    link: "Örnekleri incele",
  },
  pricing: {
    heading: {
      eyebrow: "Klinik çözüm paketleri",
      title: "Kliniğinize uygun",
      titleMuted: "sunum paketini seçin.",
    },
    subtitle: "Örnek hasta sunumlarını inceleyerek kliniğiniz için en uygun paketi seçin.",
    recommended: "Önerilen",
    classic: {
      name: "Communication Paket",
      tag: "3D Tedavi Filmi",
      subtitle:
        "Tedavi planını 3 boyutlu film olarak sunmak ve hastayı hızla bilgilendirmek isteyen klinikler için.",
      perks: [
        "Aylık 100 plan hakkı",
        "Hastaya özel 3D tedavi filmi",
        "Faz bazlı yapılandırılmış tedavi planı",
        "24 sayfalık premium PDF sunumu",
        "Klinik logosu, hekim profili ve karşılama mektubu",
        "Çok dilli sunum ve çok para birimi",
        "Mobil uyumlu paylaşılabilir hasta planı bağlantısı",
      ],
      cta: "Örnekleri Gör",
    },
    professional: {
      name: "Professional Paket",
      tag: "3D Film + Web Sunumu",
      subtitle:
        "Planı, 3D filme ek olarak kliniğinize ait hastaya özel bir web sunumu olarak sunmak isteyen klinikler için.",
      perks: [
        "Aylık 180 plan hakkı",
        "Communication Paket'in tüm özellikleri",
        "Kliniğinize ait, hastaya özel web sunumu",
        "Gelişmiş hasta onay ekranı ve dijital onay",
        "WhatsApp ve arama merkezi",
      ],
      cta: "Örnekleri Gör",
    },
    ultimate: {
      name: "Ultimate Paket",
      tag: "Tam Deneyim",
      subtitle:
        "Sunumu klinik kimliğinize göre özelleştirmek ve kurulumda birebir destek almak isteyen klinikler için.",
      perks: [
        "Aylık 250 plan hakkı",
        "Professional Paket'in tüm özellikleri",
        "Özel renk paleti",
        "Klinik tanıtımı, laboratuvar, ödüller ve konaklama bölümleri",
        "Hasta ilgi takibi",
        "Birebir kurulum oturumu ve öncelikli destek",
      ],
      cta: "Örnekleri Gör",
    },
    enterprise: {
      name: "Enterprise",
      tag: "Kuruma Özel",
      subtitle:
        "Birden fazla şubesi veya özel gereksinimi olan klinik grupları için.",
      perks: [
        "Ultimate Paket'in tüm özellikleri",
        "Klinik grubunuza göre belirlenen kapsam",
        "Özel kurulum ve çalışma modeli",
        "Görüşme için DM ile ulaşın",
      ],
      cta: "DM ile Ulaşın",
    },
    billing: {
      perMonth: "/ ay",
      yearlyLabel: "Yıllık ödeme",
      perYear: "/ yıl",
      saveLabel: "{amount} tasarruf",
      enterprisePrice: "Teklif usulü",
      enterpriseNote: "Çalışma modeli birlikte planlanır",
    },
    includedLabel: "Her pakette",
    included: [
      { title: "3D tedavi filmi", caption: "Her hastaya özel" },
      { title: "Kurulumsuz 3D", caption: "Tarayıcıda, 60 FPS WebGL" },
      { title: "3 format", caption: "PDF, masaüstü ve mobil" },
      { title: "Çoklu dil", caption: "Ve çoklu para birimi" },
      { title: "Klinik markanız", caption: "Logo, hekim profili, mektup" },
      { title: "KVKK uyumlu", caption: "İzole klinik verisi" },
    ],
  },
  workflow: {
    heading: {
      eyebrow: "Klinik iş akışı",
      title: "3 adımda",
      titleMuted: "interaktif tedavi planı.",
    },
    stepLabel: "Adım",
    steps: [
      {
        badge: "Katalog & Planlama",
        title: "Teşhis ve Tedaviyi İşaretleyin",
        description:
          "Klinik kataloğunuzdan diş numaralarını ve prosedürleri seçin; çok fazlı tedavi planını saniyeler içinde oluşturun.",
      },
      {
        badge: "3D Görsel Sunum",
        title: "3D Odontogramda Anlatın",
        description:
          "Muayene koltuğunda veya konsültasyon ekranında hastanıza uygulanacak işlemi 3 boyutlu model üzerinde döndürerek gösterin.",
      },
      {
        badge: "Mobil Paylaşım",
        title: "Dijital Paylaşın ve Onay Alın",
        description:
          "PDF çıktısına gerek kalmadan güvenli hasta bağlantısını paylaşın; hastanız mobil cihazından planı inceleyip onaylasın.",
      },
    ],
  },
  security: {
    heading: {
      eyebrow: "Gizlilik ve güvenlik",
      title: "Verileriniz sizin.",
      titleMuted: "Her zaman.",
    },
    description: "Hasta verisi hassastır; biz de öyle davranıyoruz.",
    panelLabel: "Klinik verileriniz",
    protectedLabel: "Korumalı",
    items: [
      {
        title: "KVKK uyumlu.",
        description: "Hasta verisi KVKK çerçevesinde işlenir.",
      },
      {
        title: "Klinik bazında izole.",
        description: "Her kliniğin verisi diğerlerinden ayrı tutulur.",
      },
      {
        title: "Önbelleğe alınmaz.",
        description: "Hasta sayfaları CDN veya önbellekte saklanmaz.",
      },
      {
        title: "Oturum tarayıcınızda güvende.",
        description: "Oturum çerezleri yalnızca bu alan adında kalır.",
      },
    ],
  },
  faq: {
    heading: {
      eyebrow: "SSS",
      title: "Büyük sorular.",
      titleMuted: "Kısa cevaplar.",
    },
    items: [
      {
        question: "Treatment+ nedir?",
        answer:
          "Diş klinikleri için 3D tedavi sunum platformudur. Tedavi planınızı hastaya özel 3D film ve web sitesi olarak sunmanızı, mobilden paylaşmanızı ve onay almanızı sağlar.",
      },
      {
        question: "Communication ve Professional arasındaki fark nedir?",
        answer:
          "Communication paketi hastaya özel 3D tedavi filmi ve faz bazlı planı içerir. Professional paketi bunların tamamına ek olarak planı kliniğinize ait, hastaya özel bir web sitesi olarak sunar.",
      },
      {
        question: "Kurulum gerekiyor mu?",
        answer:
          "Hayır. 3D sunum tarayıcıda çalışır; klinikte ya da hastanın telefonunda uygulama kurmak gerekmez.",
      },
      {
        question: "Hasta planı nasıl alır?",
        answer:
          "Hastaya özel, güvenli bir bağlantı gönderirsiniz. Bağlantı telefonda ve bilgisayarda açılır; PDF göndermeniz gerekmez.",
      },
      {
        question: "Kendi logomuz ve renklerimizle kullanabilir miyiz?",
        answer:
          "Evet. Klinik logonuz, hekim profiliniz ve karşılama mektubunuz sunuma eklenir. Professional pakette özel renk paleti de kullanılır.",
      },
      {
        question: "Hangi dillerde sunum yapılabilir?",
        answer:
          "Professional paketi çoklu dil desteği sunar. Dil seçenekleri için bizimle iletişime geçebilirsiniz.",
      },
      {
        question: "Hasta verileri güvende mi?",
        answer:
          "Evet. Platform KVKK uyumludur, her kliniğin verisi diğerlerinden izole tutulur ve hasta sayfaları önbelleğe alınmaz.",
      },
      {
        question: "Nasıl başlayabilirim?",
        answer:
          "Klinik hesabınızı açıp dakikalar içinde ilk tedavi planınızı hazırlamaya başlayabilirsiniz.",
      },
    ],
    askTitle: "Sorunuzu bulamadınız mı?",
    askText: "Bize yazın, memnuniyetle yardımcı olalım.",
    askCta: "Bize yazın",
    askMailSubject: "Treatment+ hakkında bir sorum var",
  },
  cta: {
    eyebrow: "Hızlı klinik kurulumu",
    title: "Dakikalar içinde",
    titleMuted: "3D tedavi planlamaya başlayın.",
    description:
      "Klinik hesabınızı açın, kataloğunuzu tanımlayın ve hastalarınıza interaktif 3D planlar sunun.",
    register: "Hemen Kayıt Ol",
    login: "Giriş Yap",
  },
  footer: {
    description:
      "Diş klinikleri ve poliklinikler için geliştirilen 3 boyutlu interaktif tedavi planlama, prosedür simülasyonu ve hasta onay platformu.",
    platformTitle: "Platform",
    contactTitle: "İletişim",
    classicLink: "Communication Paket Örnekleri",
    ultimateLink: "Professional Paket Örnekleri",
    register: "Kayıt Ol",
    login: "Giriş Yap",
    rights: "Tüm hakları saklıdır.",
    status: "Sistem Durumu",
    newClinic: "Yeni Klinik Kaydı",
    address: "Büyükdere Cad. No: 199, Levent / İstanbul",
  },
};
