import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import type { TreatmentGuideItem } from "../booklet-pages";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";

export function Booklet24PageTreatmentInfo({
  data,
  palette,
  guides,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
  guides: TreatmentGuideItem[];
}) {
  const isEn = data.locale === "en";
  const isAr = data.locale === "ar";
  const isRu = data.locale === "ru";
  const themeColor = getThemeColor(palette, "#0b2938");

  const eyebrow = isAr
    ? "دليل العلاج الخاص بك"
    : isRu
    ? "ИНФОРМАЦИЯ О ВАШЕМ ЛЕЧЕНИИ"
    : isEn
    ? "YOUR TREATMENT GUIDE"
    : "KİŞİYE ÖZEL TEDAVİ REHBERİ";

  const title = isAr
    ? "معلومات العلاج"
    : isRu
    ? "О ПРОЦЕДУРАХ"
    : isEn
    ? "TREATMENT INFO"
    : "TEDAVİ BİLGİLENDİRME";

  const careLabel = isAr
    ? "نصيحة العناية:"
    : isRu
    ? "Рекомендация:"
    : isEn
    ? "Care note:"
    : "Bakım önerisi:";

  const isCompact = guides.length >= 3;

  return (
    <WisePageWrapper
      bgImage="/pdf-assets/wise/page_6.jpg"
      className="flex flex-col justify-between"
    >
      <WiseHeader eyebrow={eyebrow} title={title} themeColor={themeColor} />

      <div
        className={`flex-1 px-[56px] pt-[10px] pb-[84px] z-10 flex flex-col justify-center ${
          isCompact ? "gap-3.5" : "gap-5"
        }`}
      >
        {guides.map((guide, idx) => (
          <div
            key={guide.id}
            className={`rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs ${
              isCompact ? "px-5 py-3.5" : "px-6 py-5"
            }`}
          >
            <div className="flex items-center gap-2.5 mb-1.5">
              <span
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                style={{ backgroundColor: themeColor }}
              >
                {idx + 1}
              </span>
              <h3
                className={`${
                  isCompact ? "text-[15px]" : "text-[17px]"
                } font-extrabold leading-snug`}
                style={{ color: themeColor }}
              >
                {guide.title}
              </h3>
            </div>
            <p
              className={`${
                isCompact ? "text-[12.5px] leading-[1.48]" : "text-[14px] leading-[1.58]"
              } text-[#222222] text-justify mb-2`}
            >
              {guide.summary}
            </p>
            <div className="rounded-xl bg-slate-50/90 border border-slate-200/60 px-3.5 py-2 text-[11.5px] leading-[1.45] text-slate-600">
              <span className="font-bold text-slate-800">{careLabel} </span>
              {guide.careNote}
            </div>
          </div>
        ))}
      </div>

      <WiseFooter
        clinicName={data.clinicName || "Wise Dental"}
        slogan={data.slogan || data.clinicSlogan || "Every Smile Matters!!"}
        logoUrl={data.logoUrl}
        themeColor={themeColor}
        variant="even"
      />
    </WisePageWrapper>
  );
}
