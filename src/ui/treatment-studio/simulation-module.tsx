"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Download,
  Droplets,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Scan,
  Scissors,
  Shield,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  SunMedium,
  Syringe,
  Video,
  type LucideIcon,
} from "lucide-react";
import { ThreeMouthCanvas } from "./three-mouth-canvas";
import { useTreatmentVideoRecorder } from "./use-treatment-video-recorder";
import {
  normalizeTurkishText,
  type AnimationTimelineStage,
  type StudioPlanItem,
  type StudioVisit,
  type ToothCondition,
} from "./types";

function scrollCollapseIntoView(el: HTMLElement | null) {
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  });
  window.setTimeout(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  }, 220);
}

function SoftCollapse({
  open,
  icon: Icon,
  title,
  meta,
  onToggle,
  children,
  accent = false,
}: {
  open: boolean;
  icon: LucideIcon;
  title: string;
  meta?: React.ReactNode;
  onToggle: () => void;
  children: React.ReactNode;
  accent?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (open && !wasOpen.current) {
      scrollCollapseIntoView(rootRef.current);
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`scroll-mt-24 overflow-hidden rounded-[1.5rem] bg-white/85 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] backdrop-blur-xl ${
        accent ? "ring-[#0b1f4d]/15" : ""
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="tp-tab flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
      >
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
            open ? "bg-[#0b1f4d] text-white" : "bg-slate-50 text-[#0b1f4d]"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-[#0b1f4d]">
          {title}
        </span>
        {meta}
        <ChevronDown
          className={`size-4 shrink-0 text-slate-400 transition ${
            open ? "rotate-180 text-[#0b1f4d]" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100/80 px-4 pb-4 pt-3 sm:px-5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

const SHOWCASE_META: Record<
  string,
  { label: string; icon: LucideIcon }
> = {
  plan: { label: "Plan", icon: Layers },
  all_10: { label: "Tur", icon: Clapperboard },
  "showcase-1-extraction": { label: "Çekim", icon: Scissors },
  "showcase-2-implant": { label: "İmplant", icon: Sparkles },
  "showcase-3-abutment": { label: "Abutment", icon: Layers },
  "showcase-4-root-canal": { label: "Kanal", icon: Syringe },
  "showcase-5-filling": { label: "Dolgu", icon: Droplets },
  "showcase-6-sealant": { label: "Fissür", icon: Shield },
  "showcase-7-crown": { label: "Kuron", icon: Sparkles },
  "showcase-8-veneer": { label: "Veneer", icon: Sparkles },
  "showcase-9-bridge": { label: "Köprü", icon: Layers },
  "showcase-10-scaling": { label: "Temizlik", icon: Sparkles },
  "showcase-11-whitening": { label: "Beyazlatma", icon: SunMedium },
  "showcase-12-xray": { label: "Röntgen", icon: Scan },
  "showcase-13-sinus-graft": { label: "Sinüs", icon: Sparkles },
};

function actionIconForStage(actionType: string): LucideIcon {
  switch (actionType) {
    case "extraction":
      return Scissors;
    case "implant":
    case "abutment":
      return Sparkles;
    case "root_canal":
      return Syringe;
    case "filling":
      return Droplets;
    case "sealant":
      return Shield;
    case "whitening":
      return SunMedium;
    case "xray":
      return Scan;
    case "healing":
      return Calendar;
    default:
      return Play;
  }
}

export const DEFAULT_ANIMATION_STAGES: AnimationTimelineStage[] = [
  {
    id: "stage-ext-upper",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Üst Çene Çekimleri",
    teeth: ["11", "12", "13", "21", "22", "23", "27"],
    actionType: "extraction",
    durationSeconds: 16.0,
    description: "Enfekte ve restore edilemeyen üst dişlerin sırayla atravmatik çekimi.",
  },
  {
    id: "stage-ext-lower",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Alt Çene Çekimleri",
    teeth: ["31", "32", "33", "41", "42", "43"],
    actionType: "extraction",
    durationSeconds: 15.0,
    description: "Alt çenede kalan harap dişlerin sırayla cerrahi çekimi.",
  },
  {
    id: "stage-imp-upper",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Üst Çene İmplantasyonu",
    teeth: ["12", "14", "22", "24"],
    actionType: "implant",
    durationSeconds: 13.5,
    description: "All-on-4 protokolü ile 4 adet titanyum fikstürün sırayla yerleşimi.",
  },
  {
    id: "stage-imp-lower",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Alt Çene İmplantasyonu",
    teeth: ["32", "34", "42", "44"],
    actionType: "implant",
    durationSeconds: 13.5,
    description: "Alt çenede interforaminal bölgeye 4 adet açılı implantın sırayla uygulaması.",
  },
  {
    id: "stage-abut-upper",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Multi-Unit Abutment Bağlantısı",
    teeth: ["12", "14", "22", "24"],
    actionType: "abutment",
    durationSeconds: 11.5,
    description: "Vidalı protez dayanaklarının implant gövdelerine sırayla torklanması.",
  },
  {
    id: "stage-abut-lower",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Alt Çene Abutment Bağlantısı",
    teeth: ["32", "34", "42", "44"],
    actionType: "abutment",
    durationSeconds: 11.5,
    description: "Alt implantlar üzerine multi-unit dayanakların sırayla montajı.",
  },
  {
    id: "stage-temp-denture",
    visitTitle: "1. Seans: Cerrahi & İmplantasyon",
    stageName: "Geçici Hibrit Protez Teslimi",
    teeth: ["14", "13", "12", "11", "21", "22", "23", "24", "34", "33", "32", "31", "41", "42", "43", "44"],
    actionType: "temporary_denture",
    durationSeconds: 14.0,
    description: "Aynı gün içinde hastaya estetik ve fonksiyon sağlayan sabit geçici protezler vidalanır.",
  },
  {
    id: "stage-healing",
    visitTitle: "İyileşme Süreci: 6 Ay",
    stageName: "Osteointegrasyon & Doku İyileşmesi",
    teeth: [],
    actionType: "healing",
    durationSeconds: 6.0,
    description: "Çene kemiği ile titanyum yüzey arasında biyolojik kaynama dönemi.",
    healingPeriod: "6 Ay İyileşme Süresi",
  },
  {
    id: "stage-perm-zirconia",
    visitTitle: "2. Seans: Kalıcı Zirkonyum Köprü",
    stageName: "Daimi Zirkonyum Köprülerin Takılması",
    teeth: [
      "16", "15", "14", "13", "12", "11",
      "21", "22", "23", "24", "25", "26",
      "36", "35", "34", "33", "32", "31",
      "41", "42", "43", "44", "45", "46",
    ],
    actionType: "permanent_bridge",
    durationSeconds: 15.0,
    description: "Geçici protezler sökülür ve monolitik zirkonyum nihai estetik köprüler sabitlenir.",
  },
];

export const TEN_TREATMENT_SHOWCASE_STAGES: AnimationTimelineStage[] = [
  {
    id: "showcase-1-extraction",
    visitTitle: "1. Cerrahi Tedavi",
    stageName: "Diş Çekimi (Cerrahi Ekstraksiyon)",
    teeth: ["16"],
    actionType: "extraction",
    durationSeconds: 8.0,
    description:
      "Enfekte veya restore edilemeyen dişin atravmatik davye ile lüksasyonu ve alveol soketinden cerrahi çekimi.",
  },
  {
    id: "showcase-2-implant",
    visitTitle: "2. İmplantoloji",
    stageName: "Dental İmplant Tedavisi",
    teeth: ["14", "24"],
    actionType: "implant",
    durationSeconds: 11.5,
    description:
      "Cerrahi osteotomi frezi ile her bir implant yuvasının sırayla hazırlanması ve titanyum fikstürlerin kemik içine torklanması.",
  },
  {
    id: "showcase-3-abutment",
    visitTitle: "3. İmplant Üstü Protetik",
    stageName: "Abutment (Dayanak) Bağlantısı",
    teeth: ["14", "24"],
    actionType: "abutment",
    durationSeconds: 10.0,
    description:
      "Osteointegrasyonu tamamlanan titanyum implantlar üzerine multi-unit zirkonyum/titanyum dayanakların tork anahtarı ile sırayla sabitlenmesi.",
  },
  {
    id: "showcase-4-root-canal",
    visitTitle: "4. Endodonti",
    stageName: "Kanal Tedavisi (Endodonti)",
    teeth: ["26"],
    actionType: "root_canal",
    durationSeconds: 9.5,
    description:
      "Enflame pulpa dokusunun döner Ni-Ti eğelerle şekillendirilmesi, kök kanal dezenfeksiyonu ve Gutta-Perka ile hermetik dolumu.",
  },
  {
    id: "showcase-5-filling",
    visitTitle: "5. Restoratif Diş Hekimliği",
    stageName: "Kompozit Dolgu (Direkt Restorasyon)",
    teeth: ["36"],
    actionType: "filling",
    durationSeconds: 8.5,
    description:
      "Oklüzal çürük lezyonunun elmas rond frezle temizlenmesi, nano-hibrit kompozit rezin uygulanması ve mavi LED ışıkla polimerizasyonu.",
  },
  {
    id: "showcase-6-sealant",
    visitTitle: "6. Koruyucu Diş Hekimliği",
    stageName: "Fissür Örtücü (Koruyucu Sealant)",
    teeth: ["46"],
    actionType: "sealant",
    durationSeconds: 8.0,
    description:
      "Azı dişi oklüzal pit ve fissürlerinin profilaktik temizliği, akışkan fissür örtücü rezin uygulanması ve LED kürleme.",
  },
  {
    id: "showcase-7-crown",
    visitTitle: "7. Sabit Protetik Restorasyon",
    stageName: "Zirkonyum / Porselen Kuron",
    teeth: ["11", "21"],
    actionType: "crown",
    durationSeconds: 11.0,
    description:
      "Seçilen dişlerin sırayla 360° anatomik basamaklı kesimi (preparasyon) ve monolitik zirkonyum kuronların tek tek simantasyonu.",
  },
  {
    id: "showcase-8-veneer",
    visitTitle: "8. Estetik Gülüş Tasarımı",
    stageName: "Lamina Veneer (Yaprak Porselen)",
    teeth: ["13", "12", "11", "21", "22", "23"],
    actionType: "veneer",
    durationSeconds: 15.0,
    description:
      "Ön yüzeyde her bir dişte sırayla minimal (0.3 mm) mine preparasyonu, ultra-ince E-Max yaprak porselenlerin tek tek yerleştirilmesi ve LED simantasyonu.",
  },
  {
    id: "showcase-9-bridge",
    visitTitle: "9. Çok Üniteli Protetik Köprü",
    stageName: "Kalıcı Zirkonyum Köprü Protezi",
    teeth: ["14", "15", "16"],
    actionType: "permanent_bridge",
    durationSeconds: 12.5,
    description:
      "Ortadaki eksik diş boşluğunun (#15) iki yanındaki sağlam destek dişlerin (#14 ve #16) kesilerek hazırlanması ve 3 üniteli birbirine bağlı tek parça (monolitik) zirkonyum köprü bloğunun tek seferde yerleştirilmesi.",
  },
  {
    id: "showcase-10-scaling",
    visitTitle: "10. Periodontoloji",
    stageName: "Diş Taşı Temizliği (Detertraj & Polisaj)",
    teeth: ["33", "32", "31", "41", "42", "43"],
    actionType: "scaling",
    durationSeconds: 13.5,
    description:
      "Diş eti sınırındaki diş taşı (kalkulus) ve plak birikimlerinin ultrasonik kavitron ucu ve su spreyi ile her bir dişte sırayla temizlenmesi.",
  },
  {
    id: "showcase-11-whitening",
    visitTitle: "11. Estetik Diş Hekimliği",
    stageName: "Ofis Tipi Diş Beyazlatma (Bleaching)",
    teeth: ["13", "12", "11", "21", "22", "23"],
    actionType: "whitening",
    durationSeconds: 9.5,
    description:
      "Estetik bölgedeki diş yüzeylerine hidrojen peroksit beyazlatma jeli uygulanması ve mavi LED lazer aktivasyonu ile diş tonunun açılması.",
  },
  {
    id: "showcase-12-xray",
    visitTitle: "12. Radyolojik Görüntüleme",
    stageName: "Panoramik Röntgen (Paket İçi)",
    teeth: [
      "16", "14", "11", "21", "24", "26",
      "36", "34", "31", "41", "44", "46",
    ],
    actionType: "xray",
    durationSeconds: 8.5,
    description:
      "Alt ve üst çene arkının dijital panoramik X-Ray sensörü ile 360° taranması ve kemik/kök anatomisinin radyografik görüntülenmesi.",
  },
  {
    id: "showcase-13-sinus-graft",
    visitTitle: "13. İleri İmplant Cerrahisi",
    stageName: "Sinüs Lifting & Kemik Grefti",
    teeth: ["16"],
    actionType: "sinus_graft",
    durationSeconds: 9.0,
    description:
      "Üst çene arka bölgede sarkık sinüs membranının cerrahi olarak yükseltilmesi ve oluşan boşluğa biyouyumlu kemik grefti (kemik tozu) uygulanması.",
  },
];

function classifyPlanItemAction(
  name: string,
  code: string,
  treatmentType = ""
): AnimationTimelineStage["actionType"] {
  const n = normalizeTurkishText(`${name} ${treatmentType}`);
  const c = normalizeTurkishText(code);

  if (
    c.includes("xray") ||
    c.includes("röntgen") ||
    c.includes("rontgen") ||
    c === "tr05" ||
    n.includes("röntgen") ||
    n.includes("rontgen") ||
    n.includes("panoramik") ||
    n.includes("tomografi")
  ) {
    return "xray";
  }
  if (
    c.includes("sinus") ||
    c.includes("sinüs") ||
    c.includes("graft") ||
    c.includes("greft") ||
    c === "tr13" ||
    n.includes("sinüs") ||
    n.includes("sinus") ||
    n.includes("greft") ||
    n.includes("graft") ||
    n.includes("kemik tozu")
  ) {
    return "sinus_graft";
  }
  if (
    c.includes("whiten") ||
    c.includes("bleach") ||
    c === "tr12" ||
    n.includes("beyazlatma") ||
    n.includes("bleaching") ||
    n.includes("whiten")
  ) {
    return "whitening";
  }
  if (
    c.includes("extract") ||
    c.includes("çekim") ||
    c.includes("cekim") ||
    c === "tr06" ||
    n.includes("çekim") ||
    n.includes("cekim") ||
    n.includes("cerrahi çekim") ||
    n.includes("ekstraksiyon") ||
    n.includes("extraction")
  ) {
    return "extraction";
  }
  if (
    c.includes("abutment") ||
    c === "tr07" ||
    n.includes("abutment") ||
    n.includes("multi-unit") ||
    n.includes("iyileşme başlığı") ||
    n.includes("iyilesme basligi") ||
    n.includes("dayanak")
  ) {
    return "abutment";
  }
  if (
    c.includes("implant") ||
    c === "tr04" ||
    n.includes("implant") ||
    n.includes("fikstür") ||
    n.includes("fikstur")
  ) {
    return "implant";
  }
  if (
    c.includes("root") ||
    c.includes("endo") ||
    c.includes("canal") ||
    c === "tr02" ||
    n.includes("kanal") ||
    n.includes("endo") ||
    n.includes("pulpa")
  ) {
    return "root_canal";
  }
  if (
    c.includes("sealant") ||
    c.includes("fissure") ||
    c === "tr08" ||
    n.includes("fissür") ||
    n.includes("fissur") ||
    n.includes("örtücü") ||
    n.includes("ortucu")
  ) {
    return "sealant";
  }
  if (
    c.includes("fill") ||
    c.includes("composite") ||
    c.includes("dolgu") ||
    c === "tr01" ||
    n.includes("dolgu") ||
    n.includes("kompozit") ||
    n.includes("bonding") ||
    n.includes("inlay") ||
    n.includes("onlay") ||
    n.includes("inley") ||
    n.includes("onley")
  ) {
    return "filling";
  }
  if (
    c.includes("veneer") ||
    c.includes("lamina") ||
    c === "tr09" ||
    n.includes("lamina") ||
    n.includes("lamine") ||
    n.includes("veneer") ||
    n.includes("yaprak")
  ) {
    return "veneer";
  }
  if (
    c.includes("bridge") ||
    c === "tr10" ||
    n.includes("köprü") ||
    n.includes("kopru") ||
    n.includes("bridge")
  ) {
    return "permanent_bridge";
  }
  if (
    c.includes("zirconia") ||
    c.includes("crown") ||
    c.includes("kaplama") ||
    c.includes("kuron") ||
    c === "tr03" ||
    n.includes("zirkon") ||
    n.includes("kuron") ||
    n.includes("kron") ||
    n.includes("kaplama") ||
    n.includes("emax") ||
    n.includes("e-max")
  ) {
    return "crown";
  }
  if (
    c.includes("denture") ||
    c.includes("temp") ||
    n.includes("geçici") ||
    n.includes("gecici") ||
    n.includes("protez")
  ) {
    return "temporary_denture";
  }
  if (
    c.includes("scaling") ||
    c.includes("clean") ||
    c === "tr11" ||
    n.includes("detertraj") ||
    n.includes("detartraj") ||
    n.includes("diş taşı") ||
    n.includes("dis tasi") ||
    n.includes("temiz") ||
    n.includes("küretaj") ||
    n.includes("kuretaj")
  ) {
    return "scaling";
  }
  return "custom";
}

function getDefaultTeethForAction(
  actionType: AnimationTimelineStage["actionType"]
): string[] {
  switch (actionType) {
    case "extraction":
      return ["16"];
    case "implant":
    case "abutment":
      return ["14", "24"];
    case "root_canal":
      return ["26"];
    case "filling":
      return ["36"];
    case "sealant":
      return ["46"];
    case "crown":
      return ["11", "21"];
    case "veneer":
      return ["13", "12", "11", "21", "22", "23"];
    case "permanent_bridge":
    case "temporary_denture":
      return ["14", "15", "16"];
    case "scaling":
    case "cleaning":
      return ["33", "32", "31", "41", "42", "43"];
    case "whitening":
      return ["13", "12", "11", "21", "22", "23"];
    case "xray":
      return ["16", "14", "11", "21", "24", "26", "36", "34", "31", "41", "44", "46"];
    case "sinus_graft":
      return ["16"];
    case "healing":
    default:
      return [];
  }
}

function computeStageDuration(
  actionType: AnimationTimelineStage["actionType"],
  toothCount: number
): number {
  if (actionType === "healing") return 6.0;
  if (actionType === "xray") return 8.5;
  if (actionType === "whitening") return 9.5;
  if (actionType === "sinus_graft") return toothCount > 1 ? 11.0 : 9.0;
  const count = Math.max(1, toothCount);
  const base =
    actionType === "root_canal"
      ? 9.0
      : actionType === "implant"
        ? 8.5
        : actionType === "abutment"
          ? 7.5
          : 8.0;
  const extraPerTooth =
    actionType === "permanent_bridge" || actionType === "temporary_denture"
      ? 1.1
      : actionType === "scaling" || actionType === "cleaning"
        ? 1.4
        : 2.3;
  return Math.min(22.0, Number((base + (count - 1) * extraPerTooth).toFixed(1)));
}

/**
 * Dosyanın kendi tedavi planı kalemleri ve seanslarından dinamik 3D akış oluşturur
 */
export function buildTimelineStagesFromPlan(
  visits?: StudioVisit[],
  items?: StudioPlanItem[],
  conditions?: Record<string, ToothCondition>
): AnimationTimelineStage[] {
  if (!items || items.length === 0) {
    const diagnosedTeeth = conditions
      ? Object.entries(conditions)
          .filter(([, cond]) => cond && cond !== "intact")
          .map(([tooth]) => tooth)
      : [];
    if (diagnosedTeeth.length > 0) {
      return [
        {
          id: "stage-diagnosis-baseline",
          visitTitle: "Klinik Teşhis & Mevcut Durum",
          stageName: "Teşhis Edilen Ağız ve Diş Durumu",
          teeth: diagnosedTeeth,
          actionType: "healing",
          durationSeconds: 6.0,
          description:
            "Teşhis bölümünde işaretlenen eksik dişler ve mevcut klinik bulguların 3D model üzerindeki görünümü.",
        },
      ];
    }
    return DEFAULT_ANIMATION_STAGES;
  }

  const stages: AnimationTimelineStage[] = [];
  const safeVisits =
    visits && visits.length > 0
      ? visits
      : [
          {
            id: "v-default",
            orderNum: 1,
            title: "1. Seans: Tedavi Seansı",
            phaseLabel: "1. Aşama",
            healingNote: "",
            chartTeeth: [],
          },
        ];

  const matchedItemIds = new Set<string>();

  safeVisits.forEach((visit, vIdx) => {
    const visitItems = items.filter(
      (it) => it.visitId === visit.id || (!it.visitId && vIdx === 0)
    );

    visitItems.forEach((item, itemIdx) => {
      matchedItemIds.add(item.id || `idx-${vIdx}-${itemIdx}`);

      const name = item.treatmentName || "";
      const code =
        item.animationCode ||
        (item as unknown as { animation_code?: string }).animation_code ||
        item.treatmentCode ||
        "";
      const actionType = classifyPlanItemAction(
        name,
        code,
        item.treatmentType || ""
      );
      const rawTeeth = Array.isArray(item.teeth) ? item.teeth.filter(Boolean) : [];
      const teeth =
        rawTeeth.length > 0 ? rawTeeth : getDefaultTeethForAction(actionType);

      stages.push({
        id: `stage-${visit.id}-${item.id || itemIdx}-${itemIdx}`,
        visitTitle: visit.title || `${visit.orderNum}. Seans`,
        stageName: item.treatmentName || "Tedavi Uygulaması",
        teeth,
        actionType,
        durationSeconds: computeStageDuration(actionType, teeth.length),
        description: `${visit.title || `${visit.orderNum}. Seans`} seansında ${
          teeth.length > 0 ? teeth.join(", ") + " numaralı diş(ler)e sırayla " : ""
        }${item.treatmentName} işlemi uygulanacaktır.`,
      });
    });

    if (visit.healingNote && visit.healingNote.trim()) {
      stages.push({
        id: `healing-${visit.id}`,
        visitTitle: visit.title || `${visit.orderNum}. Seans`,
        stageName: visit.healingNote,
        teeth: [],
        actionType: "healing",
        durationSeconds: 6.0,
        description: `Seans sonrası doku iyileşmesi ve kontrol süreci (${visit.healingNote}).`,
        healingPeriod: visit.healingNote,
      });
    }
  });

  // Handle any items whose visitId did not match any visit in safeVisits
  const remainingItems = items.filter(
    (it, idx) => !matchedItemIds.has(it.id || `idx-${idx}`)
  );
  if (remainingItems.length > 0 && safeVisits.length > 0) {
    const fallbackVisit = safeVisits[0]!;
    remainingItems.forEach((item, itemIdx) => {
      const name = item.treatmentName || "";
      const code =
        item.animationCode ||
        (item as unknown as { animation_code?: string }).animation_code ||
        item.treatmentCode ||
        "";
      const actionType = classifyPlanItemAction(
        name,
        code,
        item.treatmentType || ""
      );
      const rawTeeth = Array.isArray(item.teeth) ? item.teeth.filter(Boolean) : [];
      const teeth =
        rawTeeth.length > 0 ? rawTeeth : getDefaultTeethForAction(actionType);

      stages.push({
        id: `stage-rem-${item.id || itemIdx}-${itemIdx}`,
        visitTitle: fallbackVisit.title || `${fallbackVisit.orderNum}. Seans`,
        stageName: item.treatmentName || "Tedavi Uygulaması",
        teeth,
        actionType,
        durationSeconds: computeStageDuration(actionType, teeth.length),
        description: `${
          teeth.length > 0 ? teeth.join(", ") + " numaralı diş(ler)e sırayla " : ""
        }${item.treatmentName} işlemi uygulanacaktır.`,
      });
    });
  }

  return stages.length > 0 ? stages : DEFAULT_ANIMATION_STAGES;
}

interface SimulationModuleProps {
  stages?: AnimationTimelineStage[];
  planItems?: StudioPlanItem[];
  visits?: StudioVisit[];
  conditions?: Record<string, ToothCondition>;
  treatmentsCatalog?: { id: string; code?: string | null; name: string; isActive?: boolean }[];
  darkMode?: boolean;
  isActive?: boolean;
  autoPlay?: boolean;
  minimal?: boolean;
  loop?: boolean;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

const BASE_SPEED_MULTIPLIER = 2.25;

export function SimulationModule({
  stages: customStages,
  planItems,
  visits,
  conditions,
  treatmentsCatalog,
  darkMode = false,
  isActive = true,
  autoPlay = false,
  minimal = false,
  loop = false,
}: SimulationModuleProps) {
  const [selectedShowcaseId, setSelectedShowcaseId] = useState<string>("plan");
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(true);

  const showcaseStages = useMemo(() => {
    const base = [...TEN_TREATMENT_SHOWCASE_STAGES];
    if (!treatmentsCatalog || treatmentsCatalog.length === 0) {
      return base;
    }
    const existingActionTypes = new Set(base.map((st) => st.actionType));
    treatmentsCatalog.forEach((cat, idx) => {
      if (cat.isActive === false) return;
      const actionType = classifyPlanItemAction(cat.name, cat.code || "");
      if (actionType === "custom" || existingActionTypes.has(actionType)) {
        return;
      }
      const defaultTeeth = getDefaultTeethForAction(actionType);
      base.push({
        id: `showcase-cat-${cat.id || idx}`,
        visitTitle: `${base.length + 1}. Klinik Tedavi`,
        stageName: cat.name,
        teeth: defaultTeeth.length > 0 ? defaultTeeth : ["11", "21"],
        actionType,
        durationSeconds: computeStageDuration(actionType, defaultTeeth.length || 2),
        description: `${cat.name} işleminin 3D klinik simülasyonu.`,
      });
      existingActionTypes.add(actionType);
    });
    return base;
  }, [treatmentsCatalog]);

  const planStages = useMemo(() => {
    if (planItems && planItems.length > 0) {
      return buildTimelineStagesFromPlan(visits, planItems, conditions);
    }
    if (customStages && customStages.length > 0) return customStages;
    return buildTimelineStagesFromPlan(visits, planItems, conditions);
  }, [customStages, visits, planItems, conditions]);

  const stages = useMemo(() => {
    if (selectedShowcaseId === "plan") {
      return planStages;
    }
    if (selectedShowcaseId === "all_10" || selectedShowcaseId === "all_showcase") {
      return showcaseStages;
    }
    const single = showcaseStages.find(
      (st) => st.id === selectedShowcaseId
    );
    return single ? [single] : planStages;
  }, [selectedShowcaseId, planStages, showcaseStages]);

  const stageTimeline = useMemo(() => {
    const items: Array<{
      stage: AnimationTimelineStage;
      start: number;
      end: number;
      duration: number;
    }> = [];
    let total = 0;
    for (const st of stages) {
      const dur = st.durationSeconds || 8.0;
      const start = total;
      const end = total + dur;
      total = end;
      items.push({ stage: st, start, end, duration: dur });
    }
    return { items, totalDuration: Math.max(total, 0.1) };
  }, [stages]);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const effectivePlaybackSpeed = playbackSpeed * BASE_SPEED_MULTIPLIER;
  const [resetSignal, setResetSignal] = useState(0);

  const {
    isRecording,
    recordingProgress,
    startRecording,
    stopRecording,
    onAfterRenderFrame,
  } = useTreatmentVideoRecorder();

  const handleSelectShowcase = (id: string) => {
    if (isRecording) return;
    setSelectedShowcaseId(id);
    setCurrentTime(0);
    setResetSignal((s) => s + 1);
    setIsPlaying(id !== "plan");
  };

  const currentStageIndex = useMemo(() => {
    const found = stageTimeline.items.findIndex(
      (it) => currentTime >= it.start && currentTime < it.end
    );
    if (found !== -1) return found;
    if (currentTime >= stageTimeline.totalDuration) {
      return stageTimeline.items.length - 1;
    }
    return 0;
  }, [currentTime, stageTimeline]);

  const stageElapsedSeconds = useMemo(() => {
    const item = stageTimeline.items[currentStageIndex];
    if (!item) return 0;
    return Math.max(0, currentTime - item.start);
  }, [currentTime, currentStageIndex, stageTimeline]);

  // 3D tab opens → reset to start (autoPlay when requested)
  useEffect(() => {
    if (!isActive) {
      if (autoPlay) setIsPlaying(false);
      return;
    }
    setSelectedShowcaseId("plan");
    setCurrentTime(0);
    setIsPlaying(Boolean(autoPlay));
    setResetSignal((s) => s + 1);
  }, [isActive, autoPlay]);

  const activeStage: AnimationTimelineStage =
    stages[currentStageIndex] || stages[0] || DEFAULT_ANIMATION_STAGES[0]!;

  // Latest HUD metadata ref for post-render frame capture
  const hudMetaRef = useRef({
    visitTitle: activeStage.visitTitle,
    stageName: activeStage.stageName,
    description: activeStage.description,
    teeth: activeStage.teeth,
    stageIndex: currentStageIndex,
    totalStages: stages.length,
    currentTime,
    totalDuration: stageTimeline.totalDuration,
  });

  useEffect(() => {
    hudMetaRef.current = {
      visitTitle: activeStage.visitTitle,
      stageName: activeStage.stageName,
      description: activeStage.description,
      teeth: activeStage.teeth,
      stageIndex: currentStageIndex,
      totalStages: stages.length,
      currentTime,
      totalDuration: stageTimeline.totalDuration,
    };
  }, [
    activeStage.visitTitle,
    activeStage.stageName,
    activeStage.description,
    activeStage.teeth,
    currentStageIndex,
    stages.length,
    currentTime,
    stageTimeline.totalDuration,
  ]);

  const handleAfterRender = useCallback(
    (webglCanvas: HTMLCanvasElement) => {
      onAfterRenderFrame(webglCanvas, hudMetaRef.current, stages);
    },
    [onAfterRenderFrame, stages]
  );

  // Smooth continuous video playback ticker
  useEffect(() => {
    if (!isPlaying) return;

    let lastTime = performance.now();
    let animId: number;

    const tick = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      setCurrentTime((prev) => {
        const next = prev + delta * effectivePlaybackSpeed;
        if (next >= stageTimeline.totalDuration) {
          if (loop && !isRecording) {
            setResetSignal((s) => s + 1);
            return 0;
          }
          setIsPlaying(false);
          if (isRecording) {
            stopRecording();
          }
          return stageTimeline.totalDuration;
        }
        return next;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, effectivePlaybackSpeed, stageTimeline.totalDuration, isRecording, stopRecording, loop]);

  const handleRestart = () => {
    if (isRecording) stopRecording();
    setCurrentTime(0);
    setIsPlaying(false);
    setResetSignal((s) => s + 1);
  };

  const handlePrev = () => {
    if (isRecording) return;
    if (currentStageIndex > 0) {
      setCurrentTime(stageTimeline.items[currentStageIndex - 1]!.start);
    } else {
      setCurrentTime(0);
      setResetSignal((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (isRecording) return;
    if (currentStageIndex < stageTimeline.items.length - 1) {
      setCurrentTime(stageTimeline.items[currentStageIndex + 1]!.start);
    } else {
      setCurrentTime(stageTimeline.totalDuration);
      setIsPlaying(false);
    }
  };

  const handleTogglePlay = () => {
    if (isRecording) {
      stopRecording();
      setIsPlaying(false);
      return;
    }
    if (!isPlaying) {
      if (currentTime >= stageTimeline.totalDuration - 0.1) {
        setCurrentTime(0);
        setResetSignal((s) => s + 1);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handleExportVideo = () => {
    if (isRecording) {
      stopRecording();
      setIsPlaying(false);
      return;
    }
    setCurrentTime(0);
    setPlaybackSpeed(1);
    setResetSignal((s) => s + 1);
    const ok = startRecording();
    if (ok) {
      setIsPlaying(true);
    }
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, (currentTime / stageTimeline.totalDuration) * 100)
  );

  // Group stages by Visit Title for the timeline list
  const groupedStages: Record<string, AnimationTimelineStage[]> = {};
  stages.forEach((st) => {
    const list = groupedStages[st.visitTitle] || [];
    list.push(st);
    groupedStages[st.visitTitle] = list;
  });

  const showcaseTabs: { id: string; label: string; icon: LucideIcon; meta?: string }[] = [
    {
      id: "plan",
      label: SHOWCASE_META.plan?.label || "Plan",
      icon: SHOWCASE_META.plan?.icon || Layers,
      meta: String(planStages.length),
    },
    {
      id: "all_10",
      label: SHOWCASE_META.all_10?.label || "Tur",
      icon: SHOWCASE_META.all_10?.icon || Clapperboard,
      meta: String(showcaseStages.length),
    },
    ...[
      "showcase-1-extraction",
      "showcase-2-implant",
      "showcase-3-abutment",
      "showcase-4-root-canal",
      "showcase-5-filling",
      "showcase-6-sealant",
      "showcase-7-crown",
      "showcase-8-veneer",
      "showcase-9-bridge",
      "showcase-10-scaling",
      "showcase-11-whitening",
      "showcase-12-xray",
      "showcase-13-sinus-graft",
    ].map((id) => ({
      id,
      label: SHOWCASE_META[id]?.label || id,
      icon: SHOWCASE_META[id]?.icon || Sparkles,
    })),
    ...showcaseStages.slice(13).map((st) => ({
      id: st.id,
      label: st.stageName.split(" ")[0] || "Tedavi",
      icon: actionIconForStage(st.actionType),
    })),
  ];

  if (minimal) {
    return (
      <div className="overflow-hidden rounded-[2rem] bg-[#0a0f1d]">
        <ThreeMouthCanvas
          currentStage={activeStage}
          allStages={stages}
          stageIndex={currentStageIndex}
          conditions={conditions}
          isPlaying={isPlaying}
          playbackSpeed={effectivePlaybackSpeed}
          stageElapsedSeconds={stageElapsedSeconds}
          onStepComplete={handleNext}
          isActive={isActive}
          resetSignal={resetSignal}
          isRecording={isRecording}
          onAfterRender={handleAfterRender}
        />
      </div>
    );
  }

  return (
    <div className="relative space-y-4">
      {/* Soft clinic atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-6 -z-10 h-72 overflow-hidden rounded-[2rem] opacity-70"
      >
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl"
          style={{ backgroundImage: "url(/clinic-soft-bg.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f7f8fa]/40 via-[#f7f8fa]/85 to-[#f7f8fa]" />
      </div>

      <SoftCollapse
        open={libraryOpen}
        icon={Clapperboard}
        title="Kütüphane"
        accent={libraryOpen}
        meta={
          <span className="text-xs font-medium tabular-nums text-slate-400">
            {showcaseStages.length}
          </span>
        }
        onToggle={() => setLibraryOpen((v) => !v)}
      >
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {showcaseTabs.map((tab) => {
            const active = selectedShowcaseId === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={isRecording}
                onClick={() => {
                  handleSelectShowcase(tab.id);
                  setCalendarOpen(true);
                }}
                title={tab.label}
                className={`tp-btn group inline-flex shrink-0 flex-col items-center gap-1 rounded-2xl px-2.5 py-2 transition disabled:opacity-40 ${
                  active
                    ? "bg-[#0b1f4d] text-white shadow-[0_10px_24px_-14px_rgba(11,31,77,0.5)]"
                    : "bg-slate-50/90 text-slate-500 hover:bg-white hover:text-[#0b1f4d]"
                }`}
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-xl ${
                    active ? "bg-white/15" : "bg-white text-[#0b1f4d]"
                  }`}
                >
                  <Icon className="size-4" strokeWidth={1.9} />
                </span>
                <span className="max-w-[4.5rem] truncate text-[10px] font-semibold">
                  {tab.label}
                </span>
                {tab.meta ? (
                  <span
                    className={`rounded-md px-1 font-mono text-[9px] tabular-nums ${
                      active ? "text-white/70" : "text-slate-400"
                    }`}
                  >
                    {tab.meta}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </SoftCollapse>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Larger video + soft player */}
        <div className="space-y-3 lg:col-span-9">
          {/* No backdrop-filter here — WebGL canvas breaks under filtered ancestors */}
          <div className="overflow-hidden rounded-[1.5rem] bg-[#0a0f1d] p-1.5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/10 sm:p-2">
            <ThreeMouthCanvas
              currentStage={activeStage}
              allStages={stages}
              stageIndex={currentStageIndex}
              conditions={conditions}
              isPlaying={isPlaying}
              playbackSpeed={effectivePlaybackSpeed}
              stageElapsedSeconds={stageElapsedSeconds}
              onStepComplete={handleNext}
              isActive={isActive}
              resetSignal={resetSignal}
              isRecording={isRecording}
              onAfterRender={handleAfterRender}
            />
          </div>

          <div className="rounded-[1.5rem] bg-white/80 p-3 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] backdrop-blur-xl sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex w-full sm:w-auto sm:flex-1 min-w-0 items-center gap-2">
                <span className="flex size-8 sm:size-9 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d] text-white">
                  <Play className="size-3.5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[11px] font-medium tabular-nums text-slate-400"
                    suppressHydrationWarning
                  >
                    {currentStageIndex + 1}/{stages.length}
                  </p>
                  <p className="truncate text-xs sm:text-sm font-semibold text-[#0b1f4d]">
                    {activeStage.stageName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={currentStageIndex === 0 && !isRecording}
                  className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d] disabled:opacity-35"
                  title="Başa dön"
                >
                  <RotateCcw className="size-3.5" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentStageIndex === 0 || isRecording}
                  className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d] disabled:opacity-35"
                  title="Önceki"
                >
                  <SkipBack className="size-3.5" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="tp-icon-btn flex size-11 items-center justify-center rounded-2xl bg-[#0b1f4d] text-white shadow-[0_10px_24px_-12px_rgba(11,31,77,0.55)]"
                  title={isPlaying ? "Duraklat" : "Oynat"}
                >
                  {isPlaying ? (
                    <Pause className="size-4 fill-white" />
                  ) : (
                    <Play className="size-4 fill-white" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentStageIndex === stages.length - 1 || isRecording}
                  className="tp-icon-btn flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-[#0b1f4d] disabled:opacity-35"
                  title="Sonraki"
                >
                  <SkipForward className="size-3.5" strokeWidth={1.9} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 rounded-xl bg-slate-50 p-1">
                  {[0.5, 1, 1.5, 2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      disabled={isRecording}
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold tabular-nums transition disabled:opacity-40 ${
                        playbackSpeed === spd
                          ? "bg-white text-[#0b1f4d] shadow-sm"
                          : "text-slate-400 hover:text-[#0b1f4d]"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleExportVideo}
                  className={`tp-icon-btn inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition ${
                    isRecording
                      ? "bg-rose-50 text-rose-600"
                      : "bg-[#0b1f4d] text-white"
                  }`}
                  title="1080p video indir"
                >
                  {isRecording ? (
                    <>
                      <Square className="size-3.5 fill-current" />
                      <span>%{recordingProgress}</span>
                    </>
                  ) : (
                    <>
                      <Download className="size-3.5" strokeWidth={1.9} />
                      <span className="hidden sm:inline">MP4</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between px-0.5 font-mono text-[10px] text-slate-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(stageTimeline.totalDuration)}</span>
              </div>
              <div
                className="group relative flex h-6 w-full cursor-pointer items-center touch-none"
                title="Aşamaya atla"
                onClick={(e) => {
                  if (isRecording) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(
                    0,
                    Math.min(1, (e.clientX - rect.left) / rect.width)
                  );
                  setCurrentTime(ratio * stageTimeline.totalDuration);
                }}
              >
                <div className="relative h-2 w-full rounded-full bg-slate-100">
                  {stageTimeline.items.map((it, idx) => {
                    if (idx === 0) return null;
                    return (
                      <div
                        key={idx}
                        className="absolute bottom-0 top-0 z-10 w-px bg-white/90"
                        style={{
                          left: `${(it.start / stageTimeline.totalDuration) * 100}%`,
                        }}
                      />
                    );
                  })}
                  <div
                    className={`h-full rounded-full ${
                      isRecording ? "bg-rose-500" : "bg-[#0b1f4d]"
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                  <div
                    className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm transition group-hover:scale-125 ${
                      isRecording ? "bg-rose-500" : "bg-[#0b1f4d]"
                    }`}
                    style={{ left: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Narrow icon calendar */}
        <div className="lg:col-span-3">
          <SoftCollapse
            open={calendarOpen}
            icon={Calendar}
            title="Takvim"
            accent={calendarOpen}
            meta={
              <span className="text-xs font-medium tabular-nums text-slate-400">
                {currentStageIndex + 1}/{stages.length}
              </span>
            }
            onToggle={() => setCalendarOpen((v) => !v)}
          >
            <div className="max-h-[640px] space-y-3 overflow-y-auto pr-0.5">
              {Object.entries(groupedStages).map(([visitTitle, vStages]) => (
                <div key={visitTitle} className="space-y-1">
                  <div className="flex items-center gap-1.5 px-1">
                    <Calendar className="size-3 text-slate-300" strokeWidth={1.9} />
                    <span className="truncate text-[10px] font-semibold text-slate-400">
                      {visitTitle}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {vStages.map((st, sIdx) => {
                      const stageIndex = stages.indexOf(st);
                      const isStageActive = stageIndex === currentStageIndex;
                      const isPassed = stageIndex < currentStageIndex;
                      const StageIcon = actionIconForStage(st.actionType);
                      return (
                        <button
                          key={
                            st.id
                              ? `${st.id}-${sIdx}`
                              : `stage-${stageIndex >= 0 ? stageIndex : sIdx}`
                          }
                          type="button"
                          title={st.stageName}
                          disabled={isRecording}
                          onClick={() => {
                            if (isRecording || stageIndex < 0) return;
                            const target = stageTimeline.items[stageIndex];
                            if (target) setCurrentTime(target.start);
                            setIsPlaying(false);
                          }}
                          className={`tp-btn flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition disabled:opacity-40 ${
                            isStageActive
                              ? "bg-[#0b1f4d] text-white shadow-[0_8px_20px_-12px_rgba(11,31,77,0.45)]"
                              : isPassed
                                ? "bg-emerald-50/80 text-emerald-800"
                                : "bg-slate-50/80 text-slate-500 hover:bg-white hover:text-[#0b1f4d]"
                          }`}
                        >
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                              isStageActive
                                ? "bg-white/15"
                                : isPassed
                                  ? "bg-white text-emerald-600"
                                  : "bg-white text-[#0b1f4d]"
                            }`}
                          >
                            {isPassed && !isStageActive ? (
                              <Check className="size-3.5" strokeWidth={2.4} />
                            ) : (
                              <StageIcon className="size-3.5" strokeWidth={1.9} />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-semibold">
                              {st.stageName}
                            </span>
                            {st.teeth.length > 0 ? (
                              <span
                                className={`mt-0.5 block truncate font-mono text-[9px] ${
                                  isStageActive ? "text-white/60" : "text-slate-400"
                                }`}
                              >
                                {st.teeth.slice(0, 4).join(" · ")}
                                {st.teeth.length > 4 ? ` +${st.teeth.length - 4}` : ""}
                              </span>
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </SoftCollapse>
        </div>
      </div>
    </div>
  );
}
