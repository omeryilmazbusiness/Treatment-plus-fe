import type { PdfLocale, PdfPlanData, TreatmentItem } from "./types";

export interface TreatmentGuideItem {
  id: string;
  title: string;
  summary: string;
  careNote: string;
}

export interface BookletPageConfig {
  showVisit1: boolean;
  visitCount: number;
  showGrandTotalPage: boolean;
  showAllOn4: boolean;
  showPermanentBridge: boolean;
  treatmentGuides: TreatmentGuideItem[];
  showLab: boolean;
  showAwards: boolean;
  showHotel: boolean;
  totalPages: number;
}

interface GuideDefinition {
  id: string;
  pattern: RegExp;
  /** Covered by dedicated Wise booklet pages (11 / 13 / 16) */
  coveredByDedicatedPage?: boolean;
  copy: Record<
    PdfLocale,
    {
      title: string;
      summary: string;
      careNote: string;
    }
  >;
}

const TREATMENT_GUIDES: GuideDefinition[] = [
  {
    id: "veneer",
    pattern: /lamina|yaprak|veneer|e[\s-]?max|emax|laminate/i,
    copy: {
      tr: {
        title: "Porselen Lamina / E-max Restorasyon",
        summary:
          "Dişlerin yalnızca ön yüzeyinden minimal aşındırma yapılarak uygulanan ince porselen yapraklarla doğal ışık geçirgenliği ve estetik gülüş tasarımı sağlanır.",
        careNote:
          "İlk günlerde çok sert kabuklu gıdaları ön dişlerle kırmaktan kaçının; düzenli diş ipi ve yumuşak fırça kullanın.",
      },
      en: {
        title: "Porcelain Veneer / E-max Restoration",
        summary:
          "Ultra-thin porcelain shells bonded to the front surface of teeth with minimal preparation deliver natural translucency and a refined smile.",
        careNote:
          "Avoid biting very hard objects with front teeth and maintain daily flossing and gentle brushing.",
      },
      ar: {
        title: "عدسات الفينير / إيماكس",
        summary:
          "قشور خزفية رقيقة جداً تُثبت على السطح الأمامي للأسنان بأقل تحضير ممكن لمنح شفافية طبيعية وابتسامة متناسقة.",
        careNote:
          "تجنب قضم الأطعمة القاسية جداً بالأسنان الأمامية وحافظ على استخدام الخيط والفرشاة الناعمة يومياً.",
      },
      ru: {
        title: "Виниры / Реставрация E-max",
        summary:
          "Ультратонкие керамические накладки с минимальной обработкой эмали обеспечивают естественную прозрачность и гармоничную эстетику улыбки.",
        careNote:
          "Избегайте раскусывания очень твёрдой пищи передними зубами и ежедневно пользуйтесь зубной нитью.",
      },
    },
  },
  {
    id: "crown",
    pattern: /kuron|kron|kaplama|porselen|crown|cap/i,
    copy: {
      tr: {
        title: "Kuron / Diş Kaplama Tedavisi",
        summary:
          "Madde kaybı olan veya estetik düzenleme gerektiren dişler, çiğneme kuvvetlerine dayanıklı ve diş etiyle biyouyumlu kaplamalarla korunur.",
        careNote:
          "Kaplama kenarlarında plak birikimini önlemek için arayüz fırçası veya diş ipi ile düzenli bakım önerilir.",
      },
      en: {
        title: "Dental Crown Restoration",
        summary:
          "Weakened or damaged teeth are restored with biocompatible, durable crowns designed to match natural tooth color and bite alignment.",
        careNote:
          "Clean carefully around the gumline with dental floss or interdental brushes to keep the supporting tissue healthy.",
      },
      ar: {
        title: "التيجان والتركيبات السنية",
        summary:
          "تُرمم الأسنان المتضررة بتيجان متينة ومتوافقة حيوياً تحاكي لون الأسنان الطبيعي وتعيد كفاءة المضغ.",
        careNote:
          "احرص على تنظيف حواف اللثة يومياً بالخيط الطبي أو الفرشاة بين السنية.",
      },
      ru: {
        title: "Восстановление коронками",
        summary:
          "Ослабленные зубы защищаются прочными биосовместимыми коронками, точно повторяющими естественный цвет и анатомию зуба.",
        careNote:
          "Регулярно очищайте область у края десны зубной нитью или межзубными ёршиками.",
      },
    },
  },
  {
    id: "root_canal",
    pattern: /kanal|endodont|root[\s-]?canal|pulpa/i,
    copy: {
      tr: {
        title: "Kanal Tedavisi (Endodonti)",
        summary:
          "Enfekte veya hasarlı sinir dokusu temizlenip kök kanalları dezenfekte edilerek biyolojik uyumlu dolgu materyali ile kapatılır; doğal diş ağızda korunur.",
        careNote:
          "İşlem sonrası birkaç gün hafif çiğneme hassasiyeti normaldir; üst restorasyon tamamlanana kadar o tarafla sert gıda çiğnemeyin.",
      },
      en: {
        title: "Root Canal Therapy (Endodontics)",
        summary:
          "Infected pulp tissue is gently removed, root canals are disinfected and sealed with biocompatible material to preserve your natural tooth.",
        careNote:
          "Mild tenderness for a few days is normal; avoid heavy chewing on the treated tooth until the final restoration is placed.",
      },
      ar: {
        title: "علاج العصب (علاج الجذور)",
        summary:
          "يتم تنظيف قنوات الجذر وتعقيمها وحشوها بمواد آمنة ومتوافقة حيوياً للحفاظ على السن الطبيعي داخل الفم.",
        careNote:
          "قد تشعر بحساسية خفيفة لبضعة أيام؛ تجنب المضغ القوي على السن حتى اكتمال الترميم النهائي.",
      },
      ru: {
        title: "Эндодонтическое лечение (лечение каналов)",
        summary:
          "Поражённая пульпа удаляется, корневые каналы тщательно дезинфицируются и герметично пломбируются для сохранения собственного зуба.",
        careNote:
          "Лёгкая чувствительность в течение нескольких дней нормальна; избегайте сильной нагрузки до финальной реставрации.",
      },
    },
  },
  {
    id: "filling",
    pattern: /dolgu|kompozit|bonding|estetik dolgu|filling|composite/i,
    copy: {
      tr: {
        title: "Estetik Kompozit Dolgu / Bonding",
        summary:
          "Çürük veya kırık dokular temizlenerek diş rengiyle birebir uyumlu nano-hibrit kompozit materyalle doğal form ve fonksiyon geri kazandırılır.",
        careNote:
          "Anestezi etkisi geçene kadar yemek yemeyin; ilk 24 saat yoğun renkli içecekleri sınırlamak estetik parlaklığı korur.",
      },
      en: {
        title: "Aesthetic Composite Filling / Bonding",
        summary:
          "Decayed or chipped areas are gently restored using tooth-colored nano-hybrid composite for natural appearance and strength.",
        careNote:
          "Wait until numbness wears off before eating and limit strongly staining drinks during the first 24 hours.",
      },
      ar: {
        title: "الحشوة التجميلية / البوندنغ",
        summary:
          "يُزال التسوس وتُرمم السن بمادة كومبوزيت مطابقة تماماً للون السن الطبيعي لاستعادة الشكل والوظيفة.",
        careNote:
          "انتظر حتى يزول أثر التخدير قبل الأكل، وقلل من المشروبات الملونة خلال أول 24 ساعة.",
      },
      ru: {
        title: "Эстетическая композитная пломба / Бондинг",
        summary:
          "Повреждённые ткани бережно очищаются и восстанавливаются наногибридным композитом точно в цвет естественной эмали.",
        careNote:
          "Воздержитесь от еды до окончания действия анестезии и ограничьте красящие напитки в первые 24 часа.",
      },
    },
  },
  {
    id: "whitening",
    pattern: /beyazlatma|bleaching|whitening/i,
    copy: {
      tr: {
        title: "Profesyonel Diş Beyazlatma",
        summary:
          "Diş minesine zarar vermeyen klinik düzeyde beyazlatma jelleri ile diş renginde birkaç ton açılma ve daha aydınlık bir gülüş elde edilir.",
        careNote:
          "İlk 48 saat kahve, çay, kırmızı şarap ve sigaradan uzak durmak beyazlatma sonucunun kalıcılığını artırır.",
      },
      en: {
        title: "Professional Teeth Whitening",
        summary:
          "Enamel-safe clinical whitening agents gently lift deep stains to brighten your smile by several shades.",
        careNote:
          "Avoid coffee, tea, red wine, and tobacco for the first 48 hours to maximize long-term brightness.",
      },
      ar: {
        title: "تبييض الأسنان الاحترافي",
        summary:
          "تُستخدم مواد تبييض طبية آمنة على المينا لتفتيح لون الأسنان عدة درجات ومنح ابتسامة أكثر إشراقاً.",
        careNote:
          "تجنب القهوة والشاي والتدخين لمدة 48 ساعة بعد الجلسة للحفاظ على ثبات النتيجة.",
      },
      ru: {
        title: "Профессиональное отбеливание зубов",
        summary:
          "Безопасные для эмали клинические составы осветляют зубы на несколько тонов, придавая улыбке свежесть и сияние.",
        careNote:
          "В первые 48 часов воздержитесь от кофе, чая, красного вина и курения для закрепления результата.",
      },
    },
  },
  {
    id: "periodontal",
    pattern: /diş taşı|dis tasi|detertraj|küretaj|kuretaj|diş eti|dis eti|gingiv|periodont|scaling|temizlik/i,
    copy: {
      tr: {
        title: "Diş Eti ve Periodontal Bakım",
        summary:
          "Ultrasonik temizlik ve polisaj ile plak ve diş taşları uzaklaştırılarak diş eti sağlığı desteklenir ve iltihaplanma riski azaltılır.",
        careNote:
          "İlk 24 saat çok sıcak/soğuk içeceklerde hafif hassasiyet olabilir; günde iki kez düzenli fırçalama ve diş ipi kullanımı önerilir.",
      },
      en: {
        title: "Periodontal & Gum Care",
        summary:
          "Ultrasonic scaling and polishing remove plaque and tartar buildup to restore gum health and prevent inflammation.",
        careNote:
          "Mild sensitivity to hot or cold for 24 hours is normal; maintain consistent brushing and flossing.",
      },
      ar: {
        title: "العناية باللثة وتنظيف الجير",
        summary:
          "إزالة الجير والبلاك بالموجات فوق الصوتية وتلميع الأسنان لتعزيز صحة اللثة والوقاية من الالتهابات.",
        careNote:
          "قد تحدث حساسية خفيفة لمدة 24 ساعة؛ يُنصح بالتفريش المنتظم واستخدام الخيط الطبي.",
      },
      ru: {
        title: "Профессиональная гигиена и уход за дёснами",
        summary:
          "Ультразвуковое удаление налёта и зубного камня с полировкой укрепляет здоровье дёсен и предотвращает воспаление.",
        careNote:
          "В течение 24 часов возможна лёгкая чувствительность; поддерживайте регулярную чистку и использование нити.",
      },
    },
  },
  {
    id: "extraction",
    pattern: /çekim|cekim|gömülü|gomulu|20[\s']?lik|yirmilik|extract|cerrahi/i,
    copy: {
      tr: {
        title: "Diş Çekimi / Ağız Cerrahisi",
        summary:
          "Lokal anestezi altında travmasız cerrahi tekniklerle gerçekleştirilir; çevre kemik ve yumuşak dokuların hızlı iyileşmesi hedeflenir.",
        careNote:
          "İlk 24 saat tükürmeyin, pipet kullanmayın, sigara içmeyin ve ılık/yumuşak gıdalar tüketin. Hekiminizin reçete ettiği ilaçları düzenli kullanın.",
      },
      en: {
        title: "Tooth Extraction / Oral Surgery",
        summary:
          "Performed gently under local anesthesia using atraumatic techniques to support smooth bone and gum healing.",
        careNote:
          "For the first 24 hours, avoid rinsing forcefully, straws, smoking, and hot foods; follow your prescribed medication schedule.",
      },
      ar: {
        title: "خلع الأسنان / جراحة الفم",
        summary:
          "يُجرى تحت التخدير الموضعي بتقنيات لطيفة لتسريع التئام اللثة والعظم بأقل قدر من الانزعاج.",
        careNote:
          "خلال أول 24 ساعة تجنب المضمضة القوية والشرب بالشفاطة والتدخين، وتناول أطعمة طرية وفاترة.",
      },
      ru: {
        title: "Удаление зуба / Хирургическая стоматология",
        summary:
          "Проводится под местной анестезией атравматичными методами для быстрого и комфортного заживления тканей.",
        careNote:
          "В первые 24 часа избегайте активного полоскания, трубочек, курения и горячей пищи; соблюдайте назначения врача.",
      },
    },
  },
  {
    id: "orthodontics",
    pattern: /ortodont|invisalign|şeffaf plak|seffaf plak|aligner|tel tedavisi|braket/i,
    copy: {
      tr: {
        title: "Ortodonti / Şeffaf Plak Tedavisi",
        summary:
          "Dijital planlama ile dişler kademeli ve kontrollü biçimde ideal dizilimine getirilerek hem estetik hem de sağlıklı kapanış sağlanır.",
        careNote:
          "Şeffaf plaklar günde en az 20-22 saat takılmalı ve yemek sırasında çıkarılıp temizlenmelidir.",
      },
      en: {
        title: "Orthodontics / Clear Aligner Therapy",
        summary:
          "Digitally planned gradual tooth movement aligns your smile while establishing a balanced, healthy bite.",
        careNote:
          "Wear clear aligners 20–22 hours daily, removing them only for meals and oral hygiene.",
      },
      ar: {
        title: "تقويم الأسنان / القوالب الشفافة",
        summary:
          "تخطيط رقمي دقيق لتحريك الأسنان تدريجياً نحو الاصطفاف المثالي وتحقيق إطباق صحي ومتوازن.",
        careNote:
          "يجب ارتداء القوالب الشفافة 20–22 ساعة يومياً وإزالتها فقط عند الأكل وتنظيف الأسنان.",
      },
      ru: {
        title: "Ортодонтия / Элайнеры",
        summary:
          "Цифровое планирование позволяет бережно и постепенно выровнять зубы и сформировать правильный прикус.",
        careNote:
          "Прозрачные элайнеры необходимо носить 20–22 часа в сутки, снимая только во время еды и гигиены.",
      },
    },
  },
  {
    id: "nightguard",
    pattern: /gece plağı|gece plagi|splint|bruksizm|diş sıkma|dis sikma|night[\s-]?guard/i,
    copy: {
      tr: {
        title: "Gece Plağı / Eklem Koruyucu Splint",
        summary:
          "Kişiye özel ölçüyle hazırlanan koruyucu plak, uyku sırasında diş sıkma kuvvetlerini dengeleyerek dişleri ve restorasyonları korur.",
        careNote:
          "Her kullanım sonrası soğuk su ve yumuşak fırça ile temizleyip havadar kutusunda saklayın.",
      },
      en: {
        title: "Custom Night Guard / Protective Splint",
        summary:
          "A custom-fitted protective splint cushions grinding forces during sleep, protecting natural teeth and dental restorations.",
        careNote:
          "Rinse and gently brush with cool water after each use and store in its ventilated case.",
      },
      ar: {
        title: "الواقي الليلي للأسنان",
        summary:
          "قالب مخصص يوزع قوى صرير الأسنان أثناء النوم لحماية الأسنان والتركيبات من التآكل.",
        careNote:
          "نظفه بالماء البارد وفرشاة ناعمة بعد كل استخدام واحفظه في علبته المخصصة.",
      },
      ru: {
        title: "Защитная ночная капа / Сплинт",
        summary:
          "Индивидуальная капа распределяет нагрузку при бруксизме во сне, защищая зубы и реставрации от стирания.",
        careNote:
          "Промывайте капу прохладной водой после каждого использования и храните в вентилируемом футляре.",
      },
    },
  },
];

function collectAllTreatmentItems(data: PdfPlanData): TreatmentItem[] {
  const fromRoot = Array.isArray(data.items) ? data.items : [];
  const fromVisits = Array.isArray(data.visits)
    ? data.visits.flatMap((v) => (Array.isArray(v.items) ? v.items : []))
    : [];
  return [...fromRoot, ...fromVisits];
}

export function resolveBookletConfig(data: PdfPlanData): BookletPageConfig {
  const locale: PdfLocale =
    data.locale === "en" || data.locale === "ar" || data.locale === "ru"
      ? data.locale
      : "tr";

  const allItems = collectAllTreatmentItems(data);
  const combinedText = allItems
    .map((it) =>
      [it.treatmentName, it.name, it.treatmentType, it.category, it.description]
        .filter(Boolean)
        .join(" ")
    )
    .join(" | ");

  const hasAllOn4OrImplant =
    /all[\s-]?on[\s-]?[46]|allon[46]|implant|implan/i.test(combinedText);
  const hasBridgeOrProsthesis =
    /köprü|kopru|bridge|protez|prosthes|all[\s-]?on[\s-]?[46]|allon[46]|implant/i.test(
      combinedText
    );

  const treatmentGuides: TreatmentGuideItem[] = [];
  for (const def of TREATMENT_GUIDES) {
    if (def.pattern.test(combinedText)) {
      const localized = def.copy[locale];
      treatmentGuides.push({
        id: def.id,
        title: localized.title,
        summary: localized.summary,
        careNote: localized.careNote,
      });
    }
  }

  const visitCount =
    Array.isArray(data.visits) && data.visits.length > 0 ? data.visits.length : 1;
  const showVisit1 = visitCount > 1;
  const showGrandTotalPage = visitCount > 1;
  const showLab = Boolean(data.labImageUrl?.trim());
  const showAwards = Boolean(data.awardImageUrl?.trim());
  const showHotel = Boolean(data.hotelImageUrl?.trim());

  // Base non-visit pages that are always present:
  // 1 Cover, 2 Welcome, 3 Coordinator, 4 About Clinic, 5 Clinic Stats,
  // 6 Doctor(s), 8 Situation, 9 Diagnosis,
  // 14 Simulation Intro, 17 Smile Result, 24 BackCover = 11 pages
  // Plus: 1 page per visit; and if visitCount > 1, 1 dedicated Grand Total & Discounts page.
  let totalPages = 11 + visitCount + (showGrandTotalPage ? 1 : 0);
  if (hasAllOn4OrImplant) totalPages += 1;
  if (hasBridgeOrProsthesis) totalPages += 1;
  if (treatmentGuides.length > 0) totalPages += 1;
  if (showLab) totalPages += 1;
  if (showAwards) totalPages += 2;
  if (showHotel) totalPages += 2;

  return {
    showVisit1,
    visitCount,
    showGrandTotalPage,
    showAllOn4: hasAllOn4OrImplant,
    showPermanentBridge: hasBridgeOrProsthesis,
    treatmentGuides: treatmentGuides.slice(0, 4),
    showLab,
    showAwards,
    showHotel,
    totalPages,
  };
}
