import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";

export function Booklet24Page17SmileResult({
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
  const hasCustomPhoto = Boolean(data.patientPhotoUrl);
  const photoUrl = data.patientPhotoUrl || "/pdf-assets/wise/page_17.jpg";

  return (
    <WisePageWrapper
      bgImage={photoUrl}
      fitPhoto={hasCustomPhoto}
      photoSafeTopMm={76}
      photoSafeBottomMm={48}
      photoThemeColor={themeColor}
      className="flex flex-col justify-between"
    >
      {/* Eğimli Üst Başlık Bandı */}
      <WiseHeader
        eyebrow={
          isAr
            ? "تصميم الابتسامة"
            : isRu
            ? "ЭСТЕТИЧЕСКИЙ РЕЗУЛЬТАТ"
            : isEn
            ? "SMILE TRANSFORMATION"
            : "GÜLÜŞ TASARIMI"
        }
        title={
          isAr
            ? "نتيجة العلاج"
            : isRu
            ? "РЕЗУЛЬТАТ"
            : isEn
            ? "THE RESULT"
            : "TEDAVİ SONUCU"
        }
        themeColor={themeColor}
      />

      <div className="flex-1" />

      {/* Alt Diyagonal Logo Bandı */}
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
