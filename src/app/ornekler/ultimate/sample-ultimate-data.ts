import type { UltimatePlanDTO } from "@/modules/share/domain/share";

export const SAMPLE_ULTIMATE_PLAN: UltimatePlanDTO = {
  token: "",
  public_url: "/ornekler/ultimate",
  plan: {
    id: "demo-plan-ultimate",
    patient_name: "Kemal Yılmaz",
    title: "All-on-4 İmplant & Monolitik Zirkonyum Tedavi Planı",
    kind: "ultimate",
    status: "sent",
    currency: "TRY",
    palette: "navy",
    locale: "tr",
    welcome_letter:
      "Sayın Kemal Yılmaz, kliniğimizi tercih ettiğiniz için teşekkür ederiz. 3D tomografi ve ağız içi dijital tarama verileriniz doğrultusunda, hem çiğneme fonksiyonunuzu hem de doğal gülüş estetiğinizi en üst seviyeye taşıyacak iki aşamalı tedavi yol haritanızı hazırladık.",
    video_url: "",
    before_after_case_ids: [],
    diagnoses: [
      "Üst çenede ileri düzey diş eksikliği ve posterior kemik rezorpsiyonu",
      "Mevcut köprülerde marjinal uyumsuzluk ve oklüzal aşınma",
      "Tam ark sabit implant destekli rehabilitasyon endikasyonu",
    ],
    situation: {
      xray_key: "",
      chart_teeth: ["16", "14", "12", "11", "21", "22", "24", "26"],
      tooth_findings: [
        {
          tooth: "14",
          status: "Eksik Diş",
          note: "All-on-4 açılı implant yerleşimi planlandı.",
        },
        {
          tooth: "12",
          status: "Eksik Diş",
          note: "Anterior implant dayanak bölgesi.",
        },
        {
          tooth: "22",
          status: "Eksik Diş",
          note: "Anterior implant dayanak bölgesi.",
        },
        {
          tooth: "24",
          status: "Eksik Diş",
          note: "Posterior açılı implant yerleşimi planlandı.",
        },
        {
          tooth: "11",
          status: "Restorasyon",
          note: "Monolitik zirkonyum estetik gülüş hattı.",
        },
        {
          tooth: "21",
          status: "Restorasyon",
          note: "Monolitik zirkonyum estetik gülüş hattı.",
        },
      ],
      general_diagnoses: [
        "3D CBCT Tomografi Değerlendirmesi Tamamlandı",
        "Dijital Gülüş Tasarımı (DSD) Planlandı",
      ],
    },
    visits: [
      {
        id: "demo-visit-1",
        order_num: 1,
        title: "1. Seans: Cerrahi İmplant & Geçici Sabit Protez",
        phase_label: "1. - 3. Gün",
        healing_note:
          "İmplantların kemikle tam kaynaşması (osseointegrasyon) için 3 aylık iyileşme süreci öngörülür. Bu süre boyunca estetik sabit geçici dişlerinizle günlük yaşamınıza devam edebilirsiniz.",
        chart_teeth: ["14", "12", "22", "24"],
        items: [
          {
            id: "demo-item-1",
            visit_id: "demo-visit-1",
            treatment_name: "All-on-4 Cerrahi İmplant Protokolü (Grade 4 Titanyum)",
            animation_code: "implant",
            tooth_number: "12, 14, 22, 24",
            teeth: ["14", "12", "22", "24"],
            description:
              "4 adet açılı titanyum implant yerleşimi ve multi-unit abutment montajı.",
            quantity: 4,
            unit_price: 1350000,
            is_package: false,
          },
          {
            id: "demo-item-2",
            visit_id: "demo-visit-1",
            treatment_name: "Aynı Gün Sabit Geçici Hibrit Köprü",
            animation_code: "bridge",
            tooth_number: "11, 21",
            teeth: ["11", "21"],
            description:
              "Cerrahi sonrası 24 saat içinde vidalı estetik geçici köprü teslimi.",
            quantity: 1,
            unit_price: 1800000,
            is_package: false,
          },
        ],
      },
      {
        id: "demo-visit-2",
        order_num: 2,
        title: "2. Seans: Kalıcı Monolitik Zirkonyum Teslimi",
        phase_label: "3 Ay Sonra (5 Gün)",
        healing_note:
          "Final teslim sonrası 6 ayda bir rutin kontrol ve profesyonel bakım önerilir.",
        chart_teeth: ["16", "14", "12", "11", "21", "22", "24", "26"],
        items: [
          {
            id: "demo-item-3",
            visit_id: "demo-visit-2",
            treatment_name: "Monolitik Zirkonyum Kalıcı Protez Köprü (Prettau)",
            animation_code: "crown",
            tooth_number: "16, 14, 12, 11, 21, 22, 24, 26",
            teeth: ["16", "14", "12", "11", "21", "22", "24", "26"],
            description:
              "14 üyeli tam ark vida tutuculu doğal ışık geçirgenliğine sahip monolitik zirkonyum köprü.",
            quantity: 14,
            unit_price: 700000,
            is_package: false,
          },
          {
            id: "demo-item-4",
            visit_id: "demo-visit-2",
            treatment_name: "CAD/CAM Titanyum Dayanak & Oklüzyon Optimizasyonu",
            animation_code: "crown",
            tooth_number: "16, 26",
            teeth: ["16", "26"],
            description:
              "Dijital tork kontrolü, pasif uyum testi ve kapanış dengesi ayarı.",
            quantity: 1,
            unit_price: 1250000,
            is_package: false,
          },
        ],
      },
    ],
    items: [],
    discounts: [
      {
        id: "demo-disc-1",
        label: "Tam Ark Paket Avantajı",
        amount: 1250000,
      },
    ],
    totals_subtotal: 18250000,
    totals_discount: 1250000,
    totals_grand: 17000000,
    created_at: "2026-11-25T10:00:00Z",
  },
  clinic: {
    name: "Wise Dental Clinic İstanbul",
    slogan: "İleri İmplantoloji & Dijital Gülüş Tasarımı",
    phone: "+90 212 555 01 99",
    email: "iletisim@wisedental.com",
    website: "https://wisedental.com",
    address: "Nişantaşı, Valikonağı Cad. No:42, Şişli / İstanbul",
    hours: "Pzt – Cmt: 09:00 – 19:00",
    logo_key: "",
    cover_key: "",
    map_url: "https://maps.google.com/?q=Nisantasi+Istanbul",
    intro:
      "3D Konik Işınlı Tomografi, 5 eksenli CAD/CAM laboratuvarı ve uluslararası uzman hekim kadrosuyla kişiye özel diş hekimliği.",
    legal:
      "İşbu tedavi planı muayene ve radyolojik değerlendirme sonrası hazırlanmıştır. Fiyatlar 30 gün geçerlidir.",
    about_text:
      "Wise Dental, ileri implant cerrahisi, dijital gülüş tasarımı ve estetik diş hekimliğinde uluslararası standartlarda hizmet sunan öncü bir merkezdir.",
    about_key: "",
    welcome_body:
      "Size özel hazırlanan bu interaktif tedavi sayfasında, seans planınızı, 3D tedavi simülasyonunuzu ve şeffaf maliyet özetinizi dilediğiniz zaman inceleyebilirsiniz.",
    signer_name: "Uzm. Dt. Selin Karahan",
    signer_title: "Çene Cerrahisi & İmplantoloji Uzmanı",
    highlights: [
      { value: "15+", label: "Yıllık Klinik Deneyim" },
      { value: "12.400+", label: "Başarılı İmplant Vakası" },
      { value: "%99.2", label: "Hasta Memnuniyeti" },
      { value: "36 Saat", label: "Klinik İçi CAD/CAM Laboratuvar" },
    ],
    doctor: {
      name: "Uzm. Dt. Selin Karahan",
      title: "Ağız, Diş ve Çene Cerrahisi Uzmanı",
      subtitle: "İstanbul Üniversitesi Diş Hekimliği Fakültesi • ITI Fellow",
      bio: "15 yılı aşkın süredir tam ark implant rehabilitasyonu, All-on-4 protokolleri ve dijital rehberli cerrahi alanında ulusal ve uluslararası hastalara hizmet vermektedir.",
      photo_key: "",
      stats: [
        { value: "15+ Yıl", label: "Klinik Tecrübe" },
        { value: "4.800+", label: "Tam Ark Vaka" },
        { value: "30+", label: "Uluslararası Yayın" },
      ],
    },
    lab: {
      title: "Klinik İçi Dijital CAD/CAM Laboratuvarı",
      text: "5 eksenli robotik kazıma cihazları ve Alman/İsviçre sertifikalı monolitik zirkonyum bloklarla tüm protezler klinik bünyesinde mikron hassasiyetinde üretilir.",
      image_key: "",
      stats: [
        { value: "15+", label: "Uzman Teknisyen" },
        { value: "27.000+", label: "Dijital Restorasyon" },
        { value: "36 Saat", label: "Hızlı Üretim" },
      ],
    },
    awards: {
      text: "ISO 9001 Kalite Yönetimi, Sağlık Turizmi Yetki Belgesi ve Avrupa Estetik Diş Hekimliği Akademisi Akreditasyonu.",
      badge_keys: [],
    },
    hotel: {
      name: "Radisson Blu Bosphorus 5 Yıldızlı Rezidans",
      text: "Kliniğimize 5 dakika mesafede, Boğaz manzaralı konaklama, VIP havalimanı transferi ve 7/24 hasta danışmanı desteği.",
      image_key: "",
    },
    team: [],
    reviews: [
      {
        author: "Mehmet A.",
        rating: 5,
        text: "Tedavi öncesi 3D simülasyon sayesinde her adımı net olarak gördüm. Cerrahi ve protez süreci tam planlandığı gibi ilerledi.",
        source: "Google",
        date: "Ekim 2026",
        verified: true,
      },
      {
        author: "Elena K.",
        rating: 5,
        text: "Harika ekip, şeffaf fiyatlandırma ve tertemiz bir klinik. Kendi laboratuvarları olduğu için provalar çok hızlı tamamlandı.",
        source: "Trustpilot",
        date: "Kasım 2026",
        verified: true,
      },
    ],
    before_after: [],
    cta: {
      whatsapp_number: "+902125550199",
      whatsapp_message: "Merhaba, tedavi planım hakkında bilgi almak istiyorum.",
      phone_number: "+902125550199",
      booking_url: "",
      enable_acceptance: true,
    },
  },
  before_after: [],
  accepted: false,
  accepted_at: null,
  signature: "",
};
