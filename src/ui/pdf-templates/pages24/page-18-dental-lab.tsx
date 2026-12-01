import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";

export function Booklet24Page18DentalLab({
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

  return (
    <WisePageWrapper
      bgImage={data.labImageUrl || "/pdf-assets/wise/page_18.jpg"}
      fitPhoto={Boolean(data.labImageUrl)}
      photoSafeTopMm={76}
      photoSafeBottomMm={18}
      photoThemeColor={themeColor}
      className="flex flex-col justify-between"
    >
      {/* 1. Eğimli Başlık Bandı (80.1mm) */}
      <WiseHeader
        eyebrow={
          isAr
            ? "داخل العيادة"
            : isRu
            ? "СОБСТВЕННАЯ"
            : isEn
            ? "OUR IN-HOUSE"
            : "KLİNİK BÜNYESİNDE"
        }
        title={
          isAr
            ? "مختبر الأسنان"
            : isRu
            ? "ЛАБОРАТОРИЯ"
            : isEn
            ? "DENTAL LAB"
            : "LABORATUVAR"
        }
        themeColor={themeColor}
      />

      <div className="flex-1" />

      {/* 2. Çift Sayfa Sağ Alt Köşe Takozu */}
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
