/* eslint-disable @next/next/no-img-element */
import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";
import { PdfCurrentSituationOdontogram } from "./pdf-odontogram";

export function Booklet24Page8Situation({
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

  const rawXray = data.xrayUrl?.trim() || "";
  const isSyntheticSvg =
    rawXray.startsWith("data:image/svg+xml") ||
    rawXray.includes("svg+xml");
  const xraySrc = rawXray && !isSyntheticSvg ? rawXray : "";

  return (
    <WisePageWrapper
      className="flex flex-col justify-between bg-white"
    >
      {/* 1. Eğimli Başlık Bandı (80.1mm) */}
      <WiseHeader
        eyebrow={
          isAr
            ? "حالة الفم"
            : isRu
            ? "ТЕКУЩЕЕ"
            : isEn
            ? "YOUR CURRENT"
            : "MEVCUT AĞIZ"
        }
        title={
          isAr
            ? "الحالية"
            : isRu
            ? "СОСТОЯНИЕ"
            : isEn
            ? "SITUATION"
            : "DURUMUNUZ"
        }
        themeColor={themeColor}
      />

      {/* 2. Doktorun Teşhisine Göre Dinamik Şekillenen 2D FDI Odontogram ve Gerçekçi Panoramik Röntgen */}
      <div className="flex-1 flex flex-col justify-between px-[36px] pt-2 pb-[22mm] z-10 select-none gap-3">
        {/* A. Dinamik Mevcut Durum (Teşhis) Odontogramı */}
        <PdfCurrentSituationOdontogram data={data} />

        {/* B. Hasta Panoramik Röntgen Görseli veya Bilgilendirme */}
        {xraySrc ? (
          <div className="flex-1 min-h-[96mm] max-h-[112mm] w-full rounded-xl overflow-hidden bg-white relative flex items-center justify-center">
            <img
              src={xraySrc}
              alt={isEn ? "Panoramic X-Ray" : "Panoramik Röntgen"}
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="flex-1 min-h-[96mm] max-h-[112mm] w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 px-8 py-10 flex flex-col items-center justify-center text-center">
            <div
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-white/90"
              style={{ backgroundColor: themeColor }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </div>
            <p className="text-[15px] font-bold tracking-tight text-slate-800">
              {isAr
                ? "لا توجد صورة أشعة سينية"
                : isRu
                ? "Рентгеновский снимок отсутствует"
                : isEn
                ? "No X-Ray Image Available"
                : "Röntgen Görüntüsü Bulunmamaktadır"}
            </p>
            <p className="mt-1.5 max-w-md text-[12px] leading-relaxed text-slate-500">
              {isAr
                ? "لم يتم إرفاق صورة أشعة بانورامية لخطة العلاج هذه بعد."
                : isRu
                ? "К данному плану лечения панорамный рентгеновский снимок пока не прикреплён."
                : isEn
                ? "No panoramic X-ray image has been attached to this treatment plan yet."
                : "Bu tedavi planına henüz panoramik röntgen görüntüsü eklenmemiştir."}
            </p>
          </div>
        )}
      </div>

      {/* 3. Çift Sayfa Sağ Alt Köşe Takozu */}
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
