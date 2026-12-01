import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseTopWedge, WiseFooter, getThemeColor } from "../wise-frame";

export function Booklet24Page5ClinicStats({
  data,
  palette,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
}) {
  const isEn = data.locale === "en";
  const isAr = data.locale === "ar";
  const isRu = data.locale === "ru";
  const themeColor = getThemeColor(palette, "#0b2938");

  const defaultStats = [
    {
      value: "15+",
      label: isAr
        ? "سنوات الخبرة"
        : isRu
        ? "ЛЕТ ОПЫТА"
        : isEn
        ? "YEAR EXPERIENCE"
        : "YILLIK DENEYİM",
    },
    {
      value: "5",
      label: isAr ? "فروع" : isRu ? "ФИЛИАЛОВ" : isEn ? "BRANCHES" : "ŞUBE",
    },
    {
      value: "60+",
      label: isAr
        ? "طبيب متخصص"
        : isRu
        ? "ВРАЧЕЙ-СПЕЦИАЛИСТОВ"
        : isEn
        ? "SPECIALIST DOCTORS"
        : "UZMAN DOKTOR",
    },
    {
      value: "84+",
      label: isAr
        ? "وحدة أسنان"
        : isRu
        ? "СТОМАТ. УСТАНОВОК"
        : isEn
        ? "DENTAL UNITS"
        : "DENTAL ÜNİTE",
    },
    {
      value: "150K",
      label: isAr
        ? "مريض سعيد"
        : isRu
        ? "ПАЦИЕНТОВ"
        : isEn
        ? "PATIENTS"
        : "MUTLU HASTA",
    },
    {
      value: "98%",
      label: isAr
        ? "نسبة الرضا"
        : isRu
        ? "УДОВЛЕТВОРЕННОСТЬ"
        : isEn
        ? "SATISFACTION"
        : "MEMNUNİYET ORANI",
    },
  ];

  const stats =
    data.highlights && data.highlights.length >= 6
      ? data.highlights.slice(0, 6)
      : defaultStats;

  return (
    <WisePageWrapper
      bgImage="/pdf-assets/wise/page_5.jpg"
      className="flex flex-col justify-between"
    >
      {/* Tek Sayfa Üst Diyagonal Takoz */}
      <WiseTopWedge themeColor={themeColor} />

      {/* 2x3 Crosshair İstatistik Izgarası (alt diyagonal banda taşmayacak şekilde) */}
      <div className="flex-1 flex items-center justify-center px-[74px] pb-[195px] select-none z-10">
        <div className="w-full grid grid-cols-2">
          {stats.map((s, idx) => {
            const isLeft = idx % 2 === 0;
            const isBottomRow = idx >= 4;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center justify-center py-7 px-6 text-center border-[#6D828E]/70 ${
                  isLeft ? "border-r-[1.5px]" : ""
                } ${!isBottomRow ? "border-b-[1.5px]" : ""}`}
              >
                <span className="text-[48px] font-bold tracking-tight leading-none mb-2 text-[#445C68]">
                  {s.value}
                </span>
                <span className="text-[13px] font-medium tracking-[0.06em] uppercase text-[#445C68]">
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tek Sayfa Alt Diyagonal Logo Bandı */}
      <WiseFooter
        clinicName={data.clinicName || "Wise Dental"}
        slogan={data.slogan || data.clinicSlogan || "Every Smile Matters!!"}
        logoUrl={data.logoUrl}
        themeColor={themeColor}
        variant="odd"
      />
    </WisePageWrapper>
  );
}
