import React from "react";
import type { PdfDoctorItem, PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";

function getDoctorInitials(name: string): string {
  const parts = name
    .replace(/\b(dr|dt|prof|doç|uzm|yrd|dds|dmd)\.?\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "DR";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

export function Booklet24Page6Doctor({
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

  const fallbackName = isAr
    ? "الطبيب المسؤول"
    : isRu
    ? "Лечащий врач"
    : isEn
    ? "Attending Doctor"
    : "Sorumlu Hekim";

  const doctors: PdfDoctorItem[] =
    data.doctors && data.doctors.length > 0
      ? data.doctors
      : [
          {
            name: (data.doctorName ?? "").trim() || fallbackName,
            title: data.doctorTitle,
            subtitle: data.doctorSubtitle,
            bio: data.doctorBio,
            photoUrl: data.doctorPhotoUrl,
            stats: data.doctorStats,
          },
        ];

  const isMultiple = doctors.length > 1;

  const headerEyebrow = isMultiple
    ? isAr
      ? "فريقك الطبي"
      : isRu
      ? "ВАШИ ЛЕЧАЩИЕ ВРАЧИ"
      : isEn
      ? "YOUR MEDICAL TEAM"
      : "SORUMLU HEKİMLERİNİZ"
    : isAr
    ? "طبيبك المختص"
    : isRu
    ? "ВАШ ЛЕЧАЩИЙ ВРАЧ"
    : isEn
    ? "YOUR ATTENDING DOCTOR"
    : "SORUMLU HEKİMİNİZ";

  const headerTitle = isMultiple
    ? isAr
      ? "الأطباء"
      : isRu
      ? "ВРАЧИ"
      : isEn
      ? "DOCTORS"
      : "HEKİMLER"
    : isAr
    ? "الطبيب"
    : isRu
    ? "ВРАЧ"
    : isEn
    ? "DOCTOR"
    : "HEKİM";

  const renderStatIcon = (idx: number) => {
    if (idx === 0) {
      return (
        <svg className="size-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="7" r="4" />
          <path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
          <path d="M10 14l2 4 2-4" />
        </svg>
      );
    }
    if (idx === 1) {
      return (
        <svg className="size-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 11c2.5-2 5.5-3 8-3s5.5 1 8 3c-2 4.5-5 7-8 7s-6-2.5-8-7Z" />
          <path d="M5.5 11.5c2 1 4.2 1.5 6.5 1.5s4.5-.5 6.5-1.5" />
        </svg>
      );
    }
    return (
      <svg className="size-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 5a4 4 0 0 1 8 0c0 2-1.5 3.5-1.5 5.5h-5C9.5 8.5 8 7 8 5Z" />
        <line x1="9.5" y1="13" x2="14.5" y2="13" />
        <line x1="10" y1="15.5" x2="14" y2="15.5" />
        <line x1="10.5" y1="18" x2="13.5" y2="18" />
      </svg>
    );
  };

  const renderSingleDoctor = (doc: PdfDoctorItem) => {
    const docName = doc.name.trim() || fallbackName;
    const docTitle = doc.title?.trim() || "";
    const docSubtitle = doc.subtitle?.trim() || "";
    const docBio = doc.bio?.trim() || "";
    const docStats = (doc.stats ?? [])
      .filter((s) => s && (s.value?.trim() || s.label?.trim()))
      .slice(0, 3);

    return (
      <div className="flex-1 flex flex-col justify-between px-[62px] pt-[12px] pb-[68px] z-10">
        <div>
          {/* Hekim Profil Fotoğrafı */}
          <div className="flex justify-center mb-5">
            <div
              className="w-[164px] h-[164px] rounded-full overflow-hidden border-[4px] shadow-md bg-[#f1f5f9] shrink-0 flex items-center justify-center"
              style={{ borderColor: themeColor }}
            >
              {doc.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={doc.photoUrl}
                  alt={docName}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-[44px] font-extrabold tracking-tight"
                  style={{
                    backgroundColor: `${themeColor}14`,
                    color: themeColor,
                  }}
                >
                  {getDoctorInitials(docName)}
                </div>
              )}
            </div>
          </div>

          {/* Hekim Adı */}
          <h2
            className="text-[26px] font-extrabold text-center leading-[1.2] mb-1.5 max-w-[560px] mx-auto"
            style={{ color: themeColor }}
          >
            {docName}
          </h2>

          {/* Unvan & Alt Unvan */}
          {docTitle && (
            <p className="text-[17px] font-bold italic text-center text-[#334155] leading-[1.3] mb-1 max-w-[540px] mx-auto">
              {docTitle}
            </p>
          )}
          {docSubtitle && (
            <p className="text-[13.5px] font-medium text-center text-[#64748b] mb-5 max-w-[520px] mx-auto">
              {docSubtitle}
            </p>
          )}

          {/* Biyografi */}
          {docBio && (
            <div className="mt-5 space-y-4 text-[15px] leading-[1.65] text-[#222222] text-justify">
              <p className="whitespace-pre-line">{docBio}</p>
            </div>
          )}
        </div>

        {/* Hekim İstatistik Rozetleri (yalnızca profilde kayıtlıysa gösterilir) */}
        {docStats.length > 0 && (
          <div
            className="grid gap-6 pt-6 select-none max-w-[620px] mx-auto w-full"
            style={{
              gridTemplateColumns: `repeat(${docStats.length}, minmax(0, 1fr))`,
            }}
          >
            {docStats.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="size-[86px] rounded-full bg-[#B8BCBE] flex items-center justify-center mb-3">
                  {renderStatIcon(idx)}
                </div>
                <span className="text-[42px] font-extrabold italic text-[#70B66B] leading-none mb-1.5">
                  {stat.value}
                </span>
                <span className="text-[14.5px] italic text-[#222222] leading-[1.25] whitespace-pre-line">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderMultipleDoctors = () => {
    const count = doctors.length;
    const isCompact = count >= 3;
    const isDense = count >= 5;

    const photoSizeClass = isDense
      ? "w-[82px] h-[82px]"
      : isCompact
      ? "w-[104px] h-[104px]"
      : "w-[136px] h-[136px]";
    const initialsTextClass = isDense
      ? "text-[22px]"
      : isCompact
      ? "text-[28px]"
      : "text-[36px]";
    const nameTextClass = isDense
      ? "text-[15px]"
      : isCompact
      ? "text-[17px]"
      : "text-[20px]";
    const titleTextClass = isDense
      ? "text-[11.5px]"
      : isCompact
      ? "text-[12.5px]"
      : "text-[14px]";
    const subtitleTextClass = isDense ? "text-[10.5px]" : "text-[12px]";
    const bioTextClass = isDense
      ? "text-[11px] leading-[1.45]"
      : isCompact
      ? "text-[12.5px] leading-[1.52]"
      : "text-[13.5px] leading-[1.6]";
    const cardPaddingClass = isDense
      ? "p-4"
      : isCompact
      ? "p-5"
      : "p-6";

    return (
      <div className="flex-1 flex flex-col justify-center px-[48px] pt-[8px] pb-[68px] z-10">
        <div
          className={`grid grid-cols-2 ${
            isCompact ? "gap-4" : "gap-6"
          } items-stretch`}
        >
          {doctors.map((doc, idx) => {
            const docName = doc.name.trim() || fallbackName;
            const docTitle = doc.title?.trim() || "";
            const docSubtitle = doc.subtitle?.trim() || "";
            const docBio = doc.bio?.trim() || "";

            return (
              <div
                key={`${docName}-${idx}`}
                className={`flex flex-col items-center text-center rounded-2xl bg-white/85 border border-slate-200/80 shadow-xs ${cardPaddingClass}`}
              >
                {/* Portre Fotoğrafı */}
                <div
                  className={`${photoSizeClass} rounded-full overflow-hidden border-[3.5px] shadow-sm bg-[#f1f5f9] shrink-0 flex items-center justify-center mb-3.5`}
                  style={{ borderColor: themeColor }}
                >
                  {doc.photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={doc.photoUrl}
                      alt={docName}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center ${initialsTextClass} font-extrabold tracking-tight`}
                      style={{
                        backgroundColor: `${themeColor}14`,
                        color: themeColor,
                      }}
                    >
                      {getDoctorInitials(docName)}
                    </div>
                  )}
                </div>

                {/* Hekim Adı */}
                <h2
                  className={`${nameTextClass} font-extrabold leading-[1.2] mb-1`}
                  style={{ color: themeColor }}
                >
                  {docName}
                </h2>

                {/* Unvan & Alt Unvan */}
                {docTitle && (
                  <p
                    className={`${titleTextClass} font-bold italic text-[#334155] leading-[1.3]`}
                  >
                    {docTitle}
                  </p>
                )}
                {docSubtitle && (
                  <p
                    className={`${subtitleTextClass} font-medium text-[#64748b] mt-0.5`}
                  >
                    {docSubtitle}
                  </p>
                )}

                {/* Ayırıcı ve Biyografi */}
                {docBio && (
                  <div className="w-full mt-3 pt-3 border-t border-slate-200/70">
                    <p
                      className={`${bioTextClass} text-[#222222] text-left whitespace-pre-line`}
                    >
                      {docBio}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <WisePageWrapper
      bgImage="/pdf-assets/wise/page_6.jpg"
      className="flex flex-col justify-between"
    >
      {/* 1. Eğimli Başlık Bandı: Tek hekimse "HEKİM", birden fazla ise "HEKİMLER" */}
      <WiseHeader
        eyebrow={headerEyebrow}
        title={headerTitle}
        themeColor={themeColor}
      />

      {/* 2. Hekim / Hekimler İçeriği (Tek Sayfada) */}
      {isMultiple ? renderMultipleDoctors() : renderSingleDoctor(doctors[0]!)}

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
