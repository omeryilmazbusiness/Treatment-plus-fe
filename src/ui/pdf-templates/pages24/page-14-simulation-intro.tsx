import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import {
  WisePageWrapper,
  WiseHeader,
  getThemeColor,
  getTemplateVisuals,
} from "../wise-frame";

export function Booklet24Page14SimulationIntro({
  data,
  palette,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
}) {
  const isEn = data.locale === "en";
  const isAr = data.locale === "ar";
  const isRu = data.locale === "ru";
  const visuals = getTemplateVisuals(data.templateId, palette);
  const themeColor = getThemeColor(palette, "#0b2938");
  const primaryHex = visuals.primaryColor || themeColor;
  const accentHex = visuals.accentColor || "#E5B94E";

  const simulationHref = data.simulationUrl || "/viz/demo-preview";
  const watchLabel = isAr
    ? "شاهد الآن"
    : isRu
    ? "СМОТРЕТЬ СЕЙЧАС"
    : isEn
    ? "WATCH NOW"
    : "ŞİMDİ İZLE";

  const visitsCount = Array.isArray(data.visits) ? data.visits.length : 0;
  const itemsCount =
    (Array.isArray(data.visits)
      ? data.visits.reduce((sum, v) => sum + (v.items?.length || 0), 0)
      : 0) || (Array.isArray(data.items) ? data.items.length : 0);

  const features = [
    {
      num: "01",
      title: isAr
        ? "عرض تفاعلي 360°"
        : isRu
        ? "Обзор 360°"
        : isEn
        ? "360° Interactive View"
        : "360° Serbest Kontrol",
      desc: isAr
        ? "تدوير وتكبير النموذج الرقمي بكل حرية"
        : isRu
        ? "Свободное вращение и масштабирование"
        : isEn
        ? "Rotate and zoom your jaw model freely"
        : "Çene modelini her açıdan yakınlaştırın",
    },
    {
      num: "02",
      title: isAr
        ? "خطوة بخطوة"
        : isRu
        ? "Пошаговый план"
        : isEn
        ? "Step-by-Step Flow"
        : "Aşamalı Seans Akışı",
      desc: isAr
        ? "معاينة كل مرحلة قبل بدء العلاج"
        : isRu
        ? "Наглядный просмотр каждого этапа"
        : isEn
        ? "Preview every stage before treatment"
        : "Her işlemi sırasıyla canlı izleyin",
    },
    {
      num: "03",
      title: isAr
        ? "تشريح 32 سناً"
        : isRu
        ? "Анатомия 32 зубов"
        : isEn
        ? "32-Tooth Anatomy"
        : "32 Diş Çene Anatomisi",
      desc: isAr
        ? "محاكاة دقيقة مخصصة لحالتكم"
        : isRu
        ? "Точная персональная 3D-модель"
        : isEn
        ? "Tailored precisely to your diagnosis"
        : "Teşhisinize özel dijital modelleme",
    },
  ];

  const ctaEyebrow = isAr
    ? "تجربة رقمية تفاعلية"
    : isRu
    ? "ИНТЕРАКТИВНЫЙ 3D-ПРОСМОТР"
    : isEn
    ? "INTERACTIVE 3D EXPERIENCE"
    : "İNTERAKTİF 3D DENEYİM";

  const ctaSub = isAr
    ? "افتحوا النموذج ثلاثي الأبعاد المخصص لخطة علاجكم."
    : isRu
    ? "Откройте персональную 3D-модель вашего плана лечения."
    : isEn
    ? "Launch your personalized 3D clinical simulation anytime."
    : "Kişiye özel 3 boyutlu tedavi simülasyonunuzu tek tıkla başlatın.";

  return (
    <WisePageWrapper
      bgImage="/pdf-assets/wise/page_14.jpg"
      className="flex flex-col justify-between"
    >
      {/* 1. Eğimli Başlık Bandı */}
      <WiseHeader
        eyebrow={
          isAr
            ? "شاهد خطة علاجك"
            : isRu
            ? "ВАШ ПЛАН В ДЕЙСТВИИ"
            : isEn
            ? "SEE YOUR PLAN IN"
            : "TEDAVİNİZİ CANLI GÖRÜN"
        }
        title={
          isAr
            ? "محاكاة 3D"
            : isRu
            ? "3D СИМУЛЯЦИЯ"
            : isEn
            ? "ACTION"
            : "3D SİMÜLASYON"
        }
        themeColor={themeColor}
      />

      {/* 2. Modern Premium Editorial İçerik & İnteraktif 3D CTA Kartı */}
      <div className="flex-1 px-[58px] pt-[22px] pb-4 select-none z-10 flex flex-col justify-between">
        {/* Üst Lead Metin Bloğu */}
        <div className="space-y-4">
          <div
            className="pl-4 border-l-[3px]"
            style={{ borderColor: accentHex }}
          >
            <p className="text-[16px] leading-[1.58] text-[#1e293b]">
              {isAr ? (
                <>
                  من خلال الرسوم المتحركة ثلاثية الأبعاد المخصصة لدينا،{" "}
                  <span className="font-bold text-black">
                    تحصلون على معاينة فورية لإجراءات العلاج خطوة بخطوة.
                  </span>
                </>
              ) : isRu ? (
                <>
                  Благодаря нашим персонализированным 3D-анимациям вы{" "}
                  <span className="font-bold text-black">
                    получаете наглядный предварительный просмотр каждой процедуры шаг за шагом.
                  </span>
                </>
              ) : isEn ? (
                <>
                  With our personalized 3D animations, you{" "}
                  <span className="font-bold text-black">
                    get a real-time preview of your procedure, step by step.
                  </span>
                </>
              ) : (
                <>
                  Kişiselleştirilmiş 3D animasyonlarımız sayesinde,{" "}
                  <span className="font-bold text-black">
                    tedavi sürecinizin her adımını gerçek zamanlı olarak önceden izleyebilirsiniz.
                  </span>
                </>
              )}
            </p>
          </div>

          <p className="text-[13.5px] leading-[1.65] text-slate-600 text-justify">
            {isAr
              ? "من الخطوة الأولى وحتى النتيجة النهائية، تجسد تقنيتنا المتقدمة خطة علاجكم بوضوح، مما يساعدكم على فهم جميع الخيارات والشعور بالثقة في كل قرار."
              : isRu
              ? "От первого этапа до финального результата наши цифровые технологии оживляют ваш план лечения, помогая понять все этапы и чувствовать уверенность в каждом решении."
              : isEn
              ? "From the initial step to the final result, our advanced technology brings your treatment plan to life, helping you understand your options and feel confident in every decision."
              : "İlk aşamadan nihai sonuca kadar ileri dijital teknolojimiz tedavi planınızı canlandırır; tüm seçeneklerinizi net biçimde anlamanızı ve her adımda güven duymanızı sağlar."}
          </p>
        </div>

        {/* Orta: 3'lü Minimal Özellik Şeridi */}
        <div className="grid grid-cols-3 gap-3.5 my-5">
          {features.map((f) => (
            <div
              key={f.num}
              className="rounded-2xl bg-slate-50/90 border border-slate-200/80 px-4 py-3.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[11px] font-mono font-bold tracking-wider"
                  style={{ color: accentHex }}
                >
                  {f.num}
                </span>
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: primaryHex }}
                />
              </div>
              <div
                className="text-[13px] font-bold leading-snug mb-1"
                style={{ color: primaryHex }}
              >
                {f.title}
              </div>
              <p className="text-[11px] leading-[1.45] text-slate-500">
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Alt: Tema Uyumlu Premium Lüks 3D Simülasyon Başlatma Kartı */}
        <div
          className="relative overflow-hidden rounded-3xl px-7 py-6 text-white flex items-center justify-between gap-6 shadow-xl"
          style={{
            background: `linear-gradient(135deg, ${primaryHex} 0%, #0b1320 100%)`,
          }}
        >
          {/* İnce dekoratif üst ışık çizgisi */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px]"
            style={{
              background: `linear-gradient(90deg, ${accentHex} 0%, transparent 75%)`,
            }}
          />

          <div className="relative z-10 min-w-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <span
                className="inline-block size-1.5 rounded-full"
                style={{
                  backgroundColor: accentHex,
                  boxShadow: `0 0 8px ${accentHex}`,
                }}
              />
              <span
                className="text-[9.5px] font-bold uppercase tracking-[0.28em]"
                style={{ color: accentHex }}
              >
                {ctaEyebrow}
              </span>
            </div>
            <p className="text-[13px] text-white/85 leading-snug max-w-[330px]">
              {ctaSub}
            </p>
            {(visitsCount > 0 || itemsCount > 0) && (
              <div className="flex items-center gap-2 pt-1 text-[10.5px] font-semibold text-white/75">
                {visitsCount > 0 && (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 border border-white/10">
                    {visitsCount}{" "}
                    {isAr
                      ? "زيارات"
                      : isRu
                      ? "визит(а)"
                      : isEn
                      ? "Visits"
                      : "Seans"}
                  </span>
                )}
                {itemsCount > 0 && (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 border border-white/10">
                    {itemsCount}{" "}
                    {isAr
                      ? "إجراءات"
                      : isRu
                      ? "процедур"
                      : isEn
                      ? "Procedures"
                      : "Planlı İşlem"}
                  </span>
                )}
              </div>
            )}
          </div>

          <a
            href={simulationHref}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 pointer-events-auto cursor-pointer shrink-0 inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl font-bold text-[14.5px] tracking-wider uppercase shadow-lg hover:opacity-95 active:scale-[0.98] transition no-underline"
            style={{
              backgroundColor: accentHex,
              color: "#0b1320",
            }}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-black/15">
              <svg className="size-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
                <polygon points="5 3 20 12 5 21 5 3" />
              </svg>
            </span>
            <span>{watchLabel}</span>
          </a>
        </div>
      </div>

      {/* Alt 3D Film Şeridi (temizlenmiş page_14.jpg üzerinde y: 835..1132 aralığında yer alır) */}
      <div className="h-[78mm] shrink-0" />
    </WisePageWrapper>
  );
}
