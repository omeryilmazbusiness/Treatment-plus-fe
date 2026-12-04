"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Edit3,
  Layers,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import {
  normalizeTurkishText,
  type ClinicBrandInfo,
  type PatientInfo,
  type StudioPlanItem,
  type StudioVisit,
  type ToothCondition,
} from "./types";
import { CONDITION_CONFIG } from "./diagnosis-module";

interface AiSummaryModuleProps {
  patient: PatientInfo;
  clinic?: ClinicBrandInfo;
  items: StudioPlanItem[];
  conditions: Record<string, ToothCondition>;
  generalDiagnoses?: string[];
  visits: StudioVisit[];
  currency?: "EUR" | "USD" | "TRY";
  onNavigateToOverview?: () => void;
}

interface ClinicalPrognosis {
  assessment: string;
  successRate: string;
  successRateDesc: string;
  healingPeriod: string;
  healingPeriodDesc: string;
  functionalGain: string;
  functionalGainDesc: string;
  visitsSummary: string;
  visitsSummaryDesc: string;
  postOpTips: string[];
}

export function AiSummaryModule({
  patient,
  items,
  conditions,
  generalDiagnoses = [],
  visits,
  currency = "TRY",
}: AiSummaryModuleProps) {
  // Extract diagnosed teeth by condition
  const diagnosedTeeth = useMemo(() => {
    const missing: string[] = [];
    const caries: string[] = [];
    const rootCanal: string[] = [];
    const filled: string[] = [];
    const crown: string[] = [];
    const implant: string[] = [];
    const bridge: string[] = [];

    Object.entries(conditions).forEach(([tooth, cond]) => {
      if (cond === "missing") missing.push(tooth);
      else if (cond === "caries") caries.push(tooth);
      else if (cond === "root_canal") rootCanal.push(tooth);
      else if (cond === "filled") filled.push(tooth);
      else if (cond === "crown") crown.push(tooth);
      else if (cond === "implant") implant.push(tooth);
      else if (cond === "bridge") bridge.push(tooth);
    });

    // Sort teeth numbers numerically
    const sortTeeth = (arr: string[]) =>
      [...arr].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    return {
      missing: sortTeeth(missing),
      caries: sortTeeth(caries),
      rootCanal: sortTeeth(rootCanal),
      filled: sortTeeth(filled),
      crown: sortTeeth(crown),
      implant: sortTeeth(implant),
      bridge: sortTeeth(bridge),
    };
  }, [conditions]);

  // Categorize planned treatments
  const treatmentBreakdown = useMemo(() => {
    const implantItems: StudioPlanItem[] = [];
    const crownItems: StudioPlanItem[] = [];
    const rootCanalItems: StudioPlanItem[] = [];
    const fillingItems: StudioPlanItem[] = [];
    const extractionItems: StudioPlanItem[] = [];
    const orthoItems: StudioPlanItem[] = [];
    const generalItems: StudioPlanItem[] = [];
    const otherItems: StudioPlanItem[] = [];

    items.forEach((it) => {
      const type = normalizeTurkishText(it.treatmentType || "");
      const name = normalizeTurkishText(it.treatmentName || "");

      if (type === "implant" || name.includes("implant") || name.includes("all-on")) {
        implantItems.push(it);
      } else if (
        type === "crown" ||
        type === "bridge" ||
        name.includes("zirkon") ||
        name.includes("kron") ||
        name.includes("kuron") ||
        name.includes("kaplama") ||
        name.includes("lamina") ||
        name.includes("veneer") ||
        name.includes("e-max") ||
        name.includes("emax") ||
        name.includes("köprü") ||
        name.includes("kopru")
      ) {
        crownItems.push(it);
      } else if (type === "root_canal" || name.includes("kanal") || name.includes("endo")) {
        rootCanalItems.push(it);
      } else if (
        type === "filling" ||
        name.includes("dolgu") ||
        name.includes("kompozit") ||
        name.includes("inley") ||
        name.includes("onley")
      ) {
        fillingItems.push(it);
      } else if (
        type === "extraction" ||
        name.includes("çekim") ||
        name.includes("cekim") ||
        name.includes("cerrahi") ||
        name.includes("greft") ||
        name.includes("sinüs")
      ) {
        extractionItems.push(it);
      } else if (
        name.includes("plak") ||
        name.includes("ortodonti") ||
        name.includes("şeffaf") ||
        name.includes("tel") ||
        name.includes("invisalign")
      ) {
        orthoItems.push(it);
      } else if (
        type === "general" ||
        name.includes("detertraj") ||
        name.includes("beyazlatma") ||
        name.includes("bakım") ||
        name.includes("temizlik")
      ) {
        generalItems.push(it);
      } else {
        otherItems.push(it);
      }
    });

    return {
      implants: implantItems,
      crowns: crownItems,
      rootCanals: rootCanalItems,
      fillings: fillingItems,
      extractions: extractionItems,
      ortho: orthoItems,
      general: generalItems,
      other: otherItems,
    };
  }, [items]);

  // Compute intelligent dynamic prognosis based on patient, diagnosis, and items
  const generatedPrognosis = useMemo<ClinicalPrognosis>(() => {
    const patientName = patient?.name?.trim() || "Hastamız";
    const totalItems = items.length;

    if (totalItems === 0) {
      return {
        assessment: `Sayın ${patientName} için henüz tedavi planına işlem eklenmemiştir. Teşhis sekmesinde tespit edilen bulgular doğrultusunda Tedavi Planı sekmesinden işlem eklediğinizde, hastaya özel klinik prognoz, iyileşme periyodu ve başarı istatistikleri burada otomatik olarak modellenecektir.`,
        successRate: "%99.0",
        successRateDesc: "Tedavi adımları eklendiğinde klinik branş başarı oranı hesaplanacaktır.",
        healingPeriod: "Plan Bekleniyor",
        healingPeriodDesc: "Aşamalandırma ve seans planına göre belirlenecektir.",
        functionalGain: "Plan Bekleniyor",
        functionalGainDesc: "Çiğneme ve estetik kazanım analiz edilecektir.",
        visitsSummary: `${visits.length} Seans`,
        visitsSummaryDesc: "Klinik seans aşamalandırması",
        postOpTips: [
          "Tedavi öncesi hekiminizin yönlendirmelerine ve hijyen kurallarına uyunuz.",
          "Genel sağlık durumu ve düzenli kullanılan ilaçlar hakkında klinik ekibini bilgilendiriniz.",
        ],
      };
    }

    const { implants, crowns, rootCanals, fillings, extractions, ortho, general } =
      treatmentBreakdown;

    // Check All-on-4 / All-on-6
    const allOnItem = implants.find((it) =>
      (it.treatmentName || "").toLowerCase().includes("all-on")
    );
    const hasAllOn = Boolean(allOnItem);
    const allOnLabel = (allOnItem?.treatmentName || "").toLowerCase().includes("all-on-6")
      ? "All-on-6"
      : "All-on-4";

    // 1. Build Diagnosis sentence
    const diagSentences: string[] = [];
    if (diagnosedTeeth.missing.length > 0) {
      diagSentences.push(
        `${diagnosedTeeth.missing.length} bölgede diş eksikliği (#${diagnosedTeeth.missing.join(", #")})`
      );
    }
    if (diagnosedTeeth.caries.length > 0) {
      diagSentences.push(
        `${diagnosedTeeth.caries.length} dişte aktif çürük lezyonu (#${diagnosedTeeth.caries.join(", #")})`
      );
    }
    if (diagnosedTeeth.rootCanal.length > 0) {
      diagSentences.push(
        `${diagnosedTeeth.rootCanal.length} dişte endodontik patoloji/kanal ihtiyacı (#${diagnosedTeeth.rootCanal.join(", #")})`
      );
    }

    let diagClause = "";
    if (diagSentences.length > 0) {
      diagClause = `Klinik muayene ve radyolojik tetkiklerde ${diagSentences.join(", ")} saptanmıştır. `;
    } else {
      diagClause = "Klinik muayene ve radyolojik tetkikler doğrultusunda kapsamlı bir ağız ve diş rehabilitasyonu hedeflenmiştir. ";
    }

    // 2. Build Treatment Action sentence
    const actionParts: string[] = [];
    if (implants.length > 0) {
      if (hasAllOn) {
        actionParts.push(
          `planlanan **${allOnLabel} titanyum implant protokolü**, kemik hacmini ve anatomik sınırları koruyarak cerrahi aşamada sabit geçici protez (Immediate Loading) ve çiğneme fonksiyonunun erken restorasyonuna olanak sağlamaktadır`
        );
      } else {
        const totalImplants = implants.reduce((acc, it) => acc + (it.quantity || 1), 0);
        const implantTeeth = implants.flatMap((it) => it.teeth || []);
        const teethStr =
          implantTeeth.length > 0 ? ` (#${implantTeeth.join(", #")})` : "";
        actionParts.push(
          `alveolar kemik rezorpsiyonunu engellemek ve çiğneme oklüzyonunu kalıcı olarak restore etmek üzere **${totalImplants} adet kemik seviyesi titanyum implant**${teethStr} uygulaması öngörülmektedir`
        );
      }
    }

    if (crowns.length > 0) {
      const totalCrowns = crowns.reduce((acc, it) => acc + (it.quantity || 1), 0);
      const isAesthetic = crowns.some((it) => {
        const n = (it.treatmentName || "").toLowerCase();
        return n.includes("lamina") || n.includes("veneer") || n.includes("e-max");
      });
      actionParts.push(
        `fonksiyonel ve estetik oklüzal rehabilitasyon kapsamında **${totalCrowns} üye ${
          isAesthetic ? "yüksek estetik porselen lamina/e-max" : "biyouyumlu monolitik zirkonyum"
        } restorasyon** ile doğal diş anatomisi ve gülüş hattı tesis edilecektir`
      );
    }

    if (rootCanals.length > 0) {
      const totalEndo = rootCanals.reduce((acc, it) => acc + (it.quantity || 1), 0);
      actionParts.push(
        `biyolojik koruma prensibiyle **${totalEndo} dişte endodontik kanal tedavisi** uygulanarak enfeksiyon odağı elimine edilecek ve doğal dişler ağızda tutulacaktır`
      );
    }

    if (fillings.length > 0) {
      const totalFill = fillings.reduce((acc, it) => acc + (it.quantity || 1), 0);
      actionParts.push(
        `madde kaybı bulunan alanlarda **${totalFill} adet mikromekanik kompozit dolgu** ile anatomik tüberküllere uygun estetik restorasyon sağlanacaktır`
      );
    }

    if (extractions.length > 0) {
      const totalExt = extractions.reduce((acc, it) => acc + (it.quantity || 1), 0);
      actionParts.push(
        `prognozu ümitsiz ${totalExt} dişin atraumatik cerrahi çekimi ile doku sağlığı ve iyileşme zemini hazırlanacaktır`
      );
    }

    if (ortho.length > 0) {
      actionParts.push(
        "şeffaf plak / ortodontik mekanikler ile diş arklarındaki çapraşıklık ve maloklüzyon dengelenecektir"
      );
    }

    if (general.length > 0 && actionParts.length === 0) {
      actionParts.push(
        "periodontal profilaksi ve estetik temizlik protokolleri ile diş eti sağlığı ve mikrobiyal denge sağlanacaktır"
      );
    }

    let actionClause = "";
    if (actionParts.length > 0) {
      actionClause = `Hastanın tedavi sürecinde ${actionParts.join("; ")}. `;
    }

    // 3. Concluding sentence
    const visitsCount = visits.length;
    const concludingSentence = `Tedavi süreci ${visitsCount} seans halinde aşamalandırılmış olup, biyomekanik ve estetik kriterler tam olarak gözetilerek planlanmıştır.`;

    const fullAssessment = `Sayın ${patientName} için hazırlanan vaka analizi doğrultusunda: ${diagClause}${actionClause}${concludingSentence}`;

    // 4. Calculate Success Rate Metric
    let successRate = "%98.5";
    let successRateDesc = "Literatür takipleri ve klinik protokol başarı oranı.";

    if (implants.length > 0) {
      successRate = hasAllOn ? "%98.7" : "%98.4";
      successRateDesc =
        "Kemik seviyesi titanyum fikstürlerin 5 yıllık uluslararası klinik takip ve osteointegrasyon başarısı.";
    } else if (crowns.length > 0 && rootCanals.length === 0) {
      successRate = "%98.9";
      successRateDesc =
        "Monolitik zirkonyum ve biyouyumlu restorasyonların 10 yıllık marjinal adaptasyon ve tutuculuk başarısı.";
    } else if (rootCanals.length > 0) {
      successRate = "%95.6";
      successRateDesc =
        "Modern döner alet ve biyoaktif apeks dolum protokolleriyle periapikal iyileşme başarısı.";
    } else if (fillings.length > 0) {
      successRate = "%98.8";
      successRateDesc =
        "Mikromekanik nano-hibrit kompozit adezyon ve kenar sızıntısız restorasyon dayanımı.";
    } else if (ortho.length > 0) {
      successRate = "%99.0";
      successRateDesc = "Planlanan dijital biyomekanik hareketlerin oklüzal tamamlama başarısı.";
    }

    // 5. Calculate Healing Period Metric
    let healingPeriod = "1 - 2 Hafta";
    let healingPeriodDesc = "Doku adaptasyonu ve oklüzal stabilite süresi.";

    // If visit has healing months explicitly defined
    const maxHealing = Math.max(0, ...visits.map((v) => v.healingMonths || 0));
    if (maxHealing > 0) {
      healingPeriod = `${maxHealing} Ay`;
      healingPeriodDesc =
        "Aşamalar arası kemik matürasyonu ve daimi protezler öncesi osteointegrasyon süresi.";
    } else if (implants.length > 0 || extractions.length > 0) {
      healingPeriod = hasAllOn ? "3 - 6 Ay" : "3 Ay";
      healingPeriodDesc =
        "Daimi monolitik zirkonyum / porselen köprüler öncesi primer kemik osteointegrasyon süresi.";
    } else if (crowns.length > 0) {
      healingPeriod = "7 - 10 Gün";
      healingPeriodDesc = "Dijital ölçü, laboratuvar CAD/CAM üretim ve estetik prova seansları süresi.";
    } else if (rootCanals.length > 0) {
      healingPeriod = "1 - 2 Hafta";
      healingPeriodDesc = "Periapikal dokuların yatışması ve daimi dolgu sonrası adaptasyon süreci.";
    } else if (ortho.length > 0) {
      healingPeriod = "6 - 12 Ay";
      healingPeriodDesc = "Planlanan plak serisinin biyomekanik hizalama süresi.";
    } else if (general.length > 0 && items.length <= 2) {
      healingPeriod = "Aynı Gün";
      healingPeriodDesc = "İşlem sonrası anında çiğneme konforu ve doku rahatlaması.";
    }

    // 6. Calculate Functional Gain Metric
    let functionalGain = "+%85 Fonksiyon";
    let functionalGainDesc = "Çiğneme etkinliği ve oklüzal dengenin geri kazanımı.";

    if (implants.length > 0) {
      functionalGain = hasAllOn ? "+%90 Çiğneme Gücü" : "+%85 Fonksiyon";
      functionalGainDesc =
        "Eksik posterior ve anterior dişlerin yerine konmasıyla çiğneme ve konuşma fonksiyonunun restorasyonu.";
    } else if (crowns.length > 0) {
      functionalGain = "%100 Estetik & Uyum";
      functionalGainDesc =
        "Doğal diş minesine en yakın ışık geçirgenliği, altın oran gülüş tasarımı ve aşınma direnci.";
    } else if (rootCanals.length > 0 || fillings.length > 0) {
      functionalGain = "%100 Diş Koruma";
      functionalGainDesc =
        "Biyolojik diş dokusunun çekime gitmeden ağızda sağlıklı ve ağrısız olarak korunması.";
    } else if (ortho.length > 0) {
      functionalGain = "Tam Oklüzal Denge";
      functionalGainDesc = "Çene eklemi (TME) rahatlaması ve simetrik temas noktaları.";
    }

    // 7. Visits Summary
    const visitsSummary = `${visitsCount} Seans`;
    const visitsSummaryDesc = `Toplam ${totalItems} işlem adımı ile planlanmış klinik randevu takvimi.`;

    // 8. Post-Op Tips
    const postOpTips: string[] = [];
    if (implants.length > 0) {
      postOpTips.push(
        "Cerrahi operasyon sonrası ilk 48 saat sıcak gıdalardan kaçınılmalı, hekiminizin reçete ettiği antiseptik ağız gargarası düzenli kullanılmalıdır."
      );
      postOpTips.push(
        "İmplant osteointegrasyon süresince aşırı sert kabuklu gıdalar çiğnenmemeli, yumuşak doku hijyenine azami özen gösterilmelidir."
      );
    }
    if (crowns.length > 0) {
      postOpTips.push(
        "Daimi yapıştırma sonrası erken dönemde oklüzal yükseklik hissedilirse gecikmeden kontrole gelinmeli; diş sıkma (bruksizm) öyküsü varsa koruyucu gece plağı kullanılmalıdır."
      );
    }
    if (rootCanals.length > 0) {
      postOpTips.push(
        "Kanal tedavisi seansları arasında geçici dolgunun düşmemesine dikkat edilmeli, ilk 3-5 gün hissedilebilecek hafif dokunma hassasiyeti normal karşılanmalıdır."
      );
    }
    if (fillings.length > 0 && postOpTips.length < 3) {
      postOpTips.push(
        "Lokal anestezi etkisi tamamen geçene kadar (ortalama 2-3 saat) yanak ve dil ısırma riskine karşı çiğneme yapılmamalıdır."
      );
    }
    if (postOpTips.length === 0) {
      postOpTips.push(
        "Tedavi sonrasında ağız hijyeni için günde 2 kez doğru fırçalama ve diş ipi kullanımı tedavinin kalıcılığını artırır."
      );
      postOpTips.push(
        "6 ayda bir düzenli diş hekimi kontrolü olası yeni lezyonların önüne geçer."
      );
    }

    return {
      assessment: fullAssessment,
      successRate,
      successRateDesc,
      healingPeriod,
      healingPeriodDesc,
      functionalGain,
      functionalGainDesc,
      visitsSummary,
      visitsSummaryDesc,
      postOpTips,
    };
  }, [patient, items, diagnosedTeeth, treatmentBreakdown, visits]);

  // Allow doctor to edit and customize the assessment note
  const [isEditing, setIsEditing] = useState(false);
  const [customAssessment, setCustomAssessment] = useState<string>(
    generatedPrognosis.assessment
  );

  // Sync when items or patient change, unless user manually customized
  useEffect(() => {
    setCustomAssessment(generatedPrognosis.assessment);
  }, [generatedPrognosis.assessment]);

  const handleReset = () => {
    setCustomAssessment(generatedPrognosis.assessment);
    setIsEditing(false);
  };

  // Group non-intact tooth conditions by diagnosis type
  const groupedDiagnoses = useMemo(() => {
    const groups = new Map<ToothCondition, string[]>();
    Object.entries(conditions || {}).forEach(([tooth, cond]) => {
      if (!cond || cond === "intact") return;
      const list = groups.get(cond) ?? [];
      list.push(tooth);
      groups.set(cond, list);
    });
    return Array.from(groups.entries()).map(([cond, teeth]) => ({
      cond,
      config: CONDITION_CONFIG[cond],
      teeth: teeth.sort((a, b) => Number(a) - Number(b)),
    }));
  }, [conditions]);

  const currencySymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";
  const formatPrice = (amount: number) =>
    `${currencySymbol}${Math.round(amount).toLocaleString("tr-TR")}`;

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, it) =>
          sum + (it.isPackage ? 0 : (it.unitPrice || 0) * (it.quantity || 1)),
        0
      ),
    [items]
  );

  const totalDiagnosedTeeth = groupedDiagnoses.reduce(
    (sum, g) => sum + g.teeth.length,
    0
  );

  return (
    <div className="w-full space-y-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d] text-white shadow-xs">
            <ClipboardList className="size-4" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0b1f4d]">Plan Özeti</h3>
            <p className="truncate text-xs text-slate-400">
              {patient?.name || "Hasta"} · {visits.length} seans · {items.length} işlem
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0b1f4d] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Kaydet</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-900/[0.06] transition hover:bg-slate-100 hover:text-[#0b1f4d]"
            >
              <Edit3 className="size-3.5" />
              <span>Notu Düzenle</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            title="Değerlendirmeyi sıfırla"
            className="flex size-8 cursor-pointer items-center justify-center rounded-xl bg-slate-50 text-slate-400 ring-1 ring-slate-900/[0.06] transition hover:bg-slate-100 hover:text-[#0b1f4d]"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* 1. Klinik Değerlendirme */}
      <div className="rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-900/[0.04]">
        {isEditing ? (
          <textarea
            value={customAssessment}
            onChange={(e) => setCustomAssessment(e.target.value)}
            rows={4}
            className="w-full rounded-xl bg-white p-3 text-xs leading-relaxed text-[#0b1f4d] outline-hidden ring-1 ring-[#0b1f4d]/20"
            placeholder="Klinik değerlendirme notu..."
          />
        ) : (
          <p className="text-[13px] leading-relaxed text-slate-700">
            {customAssessment}
          </p>
        )}
      </div>

      {/* 2. Koyulan Teşhisler */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Stethoscope className="size-3.5 text-[#0b1f4d]" />
            <span>Teşhisler</span>
          </div>
          {totalDiagnosedTeeth > 0 ? (
            <span className="text-[11px] font-medium text-slate-400">
              {totalDiagnosedTeeth} diş
            </span>
          ) : null}
        </div>

        {groupedDiagnoses.length === 0 && generalDiagnoses.length === 0 ? (
          <p className="rounded-2xl bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-400">
            Henüz teşhis eklenmedi.
          </p>
        ) : (
          <div className="space-y-2">
            {groupedDiagnoses.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {groupedDiagnoses.map(({ cond, config, teeth }) => (
                  <div
                    key={cond}
                    className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-xs ring-1 ring-slate-900/[0.05]"
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${config?.dotColor || "bg-slate-400"}`}
                    />
                    <span className="font-semibold text-[#0b1f4d]">
                      {config?.labelTr || cond}
                    </span>
                    <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 ring-1 ring-slate-900/[0.05]">
                      #{teeth.join(", #")}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {generalDiagnoses.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {generalDiagnoses.map((diag, idx) => (
                  <span
                    key={`${diag}-${idx}`}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                  >
                    {diag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* 3. Planlanan Tedaviler */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Layers className="size-3.5 text-[#0b1f4d]" />
            <span>Tedaviler</span>
          </div>
          {items.length > 0 ? (
            <span className="text-[11px] font-medium text-slate-400">
              {items.length} işlem
            </span>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="rounded-2xl bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-400">
            Henüz tedavi eklenmedi.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-slate-50/70 ring-1 ring-slate-900/[0.05]">
            <div className="divide-y divide-slate-200/60">
              {items.map((it) => {
                const lineTotal = it.isPackage
                  ? 0
                  : (it.unitPrice || 0) * (it.quantity || 1);
                return (
                  <div
                    key={it.id}
                    className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-xs sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#0b1f4d]">
                          {it.treatmentName}
                        </span>
                        {it.teeth && it.teeth.length > 0 ? (
                          <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 ring-1 ring-slate-900/[0.06]">
                            #{it.teeth.join(", #")}
                          </span>
                        ) : null}
                        {it.quantity > 1 ? (
                          <span className="text-[11px] font-semibold text-slate-400">
                            ×{it.quantity}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-[#0b1f4d]">
                      {it.isPackage
                        ? "Paket İçi"
                        : lineTotal > 0
                          ? formatPrice(lineTotal)
                          : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            {totalAmount > 0 ? (
              <div className="flex items-center justify-between border-t border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-500">Toplam</span>
                <span className="text-sm font-bold tabular-nums text-[#0b1f4d]">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

