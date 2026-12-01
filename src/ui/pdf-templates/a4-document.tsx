import React from "react";
import type { PdfPlanData } from "./types";
import { resolveBookletConfig } from "./booklet-pages";
import { PALETTES } from "./palettes";
import { normalizeTemplateId } from "./page-frame";
import { getTemplateVisuals } from "./wise-frame";
import {
  KlinikMinimalTemplate,
  ModernGeometricTemplate,
  BotanicalSerenityTemplate,
  LiquidArtTemplate,
  NoirGoldTemplate,
  RoyalGoldTemplate,
} from "./templates";
import {
  Booklet24Page1Cover,
  Booklet24Page2Welcome,
  Booklet24Page3Coordinator,
  Booklet24Page4AboutClinic,
  Booklet24Page5ClinicStats,
  Booklet24Page6Doctor,
  Booklet24Page8Situation,
  Booklet24Page9Diagnosis,
  Booklet24PageVisit,
  Booklet24Page11AllOn4,
  Booklet24PageGrandTotal,
  Booklet24Page13PermanentBridge,
  Booklet24Page14SimulationIntro,
  Booklet24PageTreatmentInfo,
  Booklet24Page17SmileResult,
  Booklet24Page18DentalLab,
  Booklet24Page20Awards,
  Booklet24Page21Trophy,
  Booklet24Page22Hotel,
  Booklet24Page23Residence,
  Booklet24Page24BackCover,
} from "./pages24";

export function A4Document({
  data,
  className = "",
  id,
}: {
  data: PdfPlanData;
  className?: string;
  id?: string;
}) {
  const palKey = data.palette || data.paletteKey || "navy";
  const basePalette = PALETTES[palKey] || PALETTES.navy;

  const isSummary = data.format === "summary";
  const activePage = data.activePage;
  const templateId = normalizeTemplateId(data.templateId);
  const templateVisuals = getTemplateVisuals(templateId, basePalette);
  const palette =
    templateId === "klinik-minimal"
      ? basePalette
      : {
          ...basePalette,
          primary: templateVisuals.primaryColor,
          accent: templateVisuals.accentColor,
        };
  // Kayıtta otomatik üretilen "<Klinik> · Dijital Tedavi Planlama" sloganında klinik adı zaten
  // başlıkta büyükçe yazdığı için tekrar edilmez; yalnızca seçilen dildeki açıklama kalır.
  const DEFAULT_SLOGAN_SUFFIX = " · Dijital Tedavi Planlama";
  const localizeSlogan = (raw?: string): string | undefined => {
    if (!raw || !raw.endsWith(DEFAULT_SLOGAN_SUFFIX)) return raw;
    switch (data.locale) {
      case "ar":
        return "تخطيط العلاج الرقمي";
      case "ru":
        return "Цифровое планирование лечения";
      case "en":
        return "Digital Treatment Planning";
      default:
        return "Dijital Tedavi Planlama";
    }
  };
  const normalizedData: PdfPlanData = {
    ...data,
    templateId,
    slogan: localizeSlogan(data.slogan),
    clinicSlogan: localizeSlogan(data.clinicSlogan),
  };

  // 1 Sayfalık Hızlı Fiyat ve Tedavi Özeti Şablonu
  const renderSummaryTemplate = () => {
    switch (templateId) {
      case "modern-geometric":
        return <ModernGeometricTemplate data={normalizedData} palette={palette} />;
      case "botanical-serenity":
        return <BotanicalSerenityTemplate data={normalizedData} palette={palette} />;
      case "liquid-art":
        return <LiquidArtTemplate data={normalizedData} palette={palette} />;
      case "noir-gold":
        return <NoirGoldTemplate data={normalizedData} palette={palette} />;
      case "royal-gold":
        return <RoyalGoldTemplate data={normalizedData} palette={palette} />;
      case "klinik-minimal":
      default:
        return <KlinikMinimalTemplate data={normalizedData} palette={palette} />;
    }
  };

  // Dinamik Sunum Kitapçığı (tedaviye göre bilgilendirme & yüklenen klinik görsellerine göre bölümler)
  const renderBookletPages = () => {
    const booklet = resolveBookletConfig(normalizedData);
    const visitsList =
      Array.isArray(normalizedData.visits) && normalizedData.visits.length > 0
        ? normalizedData.visits
        : [undefined];
    const isSingleVisit = visitsList.length <= 1;

    const visitPages: React.ReactElement[] = visitsList.map((visit, idx) => (
      <Booklet24PageVisit
        key={`p24-visit-${visit?.id || idx}`}
        data={normalizedData}
        palette={palette}
        visitIndex={idx}
        visit={visit}
        includeGrandSummary={isSingleVisit}
      />
    ));

    const allPages: React.ReactElement[] = [
      <Booklet24Page1Cover key="p24-1" data={normalizedData} palette={palette} />,
      <Booklet24Page2Welcome key="p24-2" data={normalizedData} palette={palette} />,
      <Booklet24Page3Coordinator key="p24-3" data={normalizedData} palette={palette} />,
      <Booklet24Page4AboutClinic key="p24-4" data={normalizedData} palette={palette} />,
      <Booklet24Page5ClinicStats key="p24-5" data={normalizedData} palette={palette} />,
      <Booklet24Page6Doctor key="p24-6" data={normalizedData} palette={palette} />,
      <Booklet24Page8Situation key="p24-8" data={normalizedData} palette={palette} />,
      <Booklet24Page9Diagnosis key="p24-9" data={normalizedData} palette={palette} />,
      ...visitPages,
      ...(booklet.showGrandTotalPage
        ? [<Booklet24PageGrandTotal key="p24-grand-total" data={normalizedData} palette={palette} />]
        : []),
      ...(booklet.showAllOn4
        ? [<Booklet24Page11AllOn4 key="p24-11" data={normalizedData} palette={palette} />]
        : []),
      ...(booklet.showPermanentBridge
        ? [<Booklet24Page13PermanentBridge key="p24-13" data={normalizedData} palette={palette} />]
        : []),
      <Booklet24Page14SimulationIntro key="p24-14" data={normalizedData} palette={palette} />,
      ...(booklet.treatmentGuides.length > 0
        ? [
            <Booklet24PageTreatmentInfo
              key="p24-treatment-info"
              data={normalizedData}
              palette={palette}
              guides={booklet.treatmentGuides}
            />,
          ]
        : []),
      <Booklet24Page17SmileResult key="p24-17" data={normalizedData} palette={palette} />,
      ...(booklet.showLab
        ? [
            <Booklet24Page18DentalLab key="p24-18" data={normalizedData} palette={palette} />,
          ]
        : []),
      ...(booklet.showAwards
        ? [
            <Booklet24Page20Awards key="p24-20" data={normalizedData} palette={palette} />,
            <Booklet24Page21Trophy key="p24-21" data={normalizedData} palette={palette} />,
          ]
        : []),
      ...(booklet.showHotel
        ? [
            <Booklet24Page22Hotel key="p24-22" data={normalizedData} palette={palette} />,
            <Booklet24Page23Residence key="p24-23" data={normalizedData} palette={palette} />,
          ]
        : []),
      <Booklet24Page24BackCover key="p24-24" data={normalizedData} palette={palette} />,
    ];

    if (activePage && activePage >= 1 && activePage <= allPages.length) {
      return allPages[activePage - 1];
    }

    return (
      <div className="a4-booklet-container flex flex-col gap-8 print:gap-0 print:block">
        {allPages}
      </div>
    );
  };

  return (
    <div
      id={id}
      dir={data.locale === "ar" ? "rtl" : "ltr"}
      lang={data.locale}
      className={`a4-document-root relative select-none ${className}`}
      style={{
        boxSizing: "border-box",
      }}
    >
      {/* Gömülü Web Fontlar ve A4 Yazdırma Kuralları */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800&family=Dancing+Script:wght@500;700&family=Playfair+Display:ital,wght@0,500;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

            .a4-document-root[lang="ar"],
            .a4-document-root[lang="ar"] * {
              font-family: 'Cairo', 'Plus Jakarta Sans', system-ui, sans-serif !important;
              letter-spacing: 0 !important;
            }
            .a4-document-root[lang="ar"] .uppercase {
              text-transform: none !important;
            }
            .a4-document-root[lang="ar"] .italic {
              font-style: normal !important;
            }
            
            @media print {
              @page {
                size: A4 portrait;
                margin: 0;
              }
              body {
                margin: 0 !important;
                padding: 0 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                background-color: transparent !important;
              }
              .no-print {
                display: none !important;
              }
              .a4-document-root {
                margin: 0 !important;
                padding: 0 !important;
                box-shadow: none !important;
              }
              .a4-page {
                page-break-after: always !important;
                break-after: page !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                margin: 0 !important;
              }
            }
          `,
        }}
      />

      {isSummary ? renderSummaryTemplate() : renderBookletPages()}
    </div>
  );
}
