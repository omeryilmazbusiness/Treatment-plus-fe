import React from "react";
import type { PdfLocale, PdfPalette, PdfPlanData, PlanVisit, TreatmentItem } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";
import { formatCurrency } from "../palettes";
import { PdfVisitOdontogram } from "./pdf-odontogram";

export function formatVisitDateDisplay(isoDate?: string): string {
  if (!isoDate || !isoDate.trim()) return "";
  const trimmed = isoDate.trim();
  const parts = trimmed.split("-");
  if (parts.length === 3 && parts[0]?.length === 4) {
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  return trimmed;
}

function getVisitHeaderTitle(visitIndex: number, locale: PdfLocale): string {
  const num = visitIndex + 1;
  if (locale === "ar") {
    const ordinals: Record<number, string> = {
      1: "الزيارة الأولى",
      2: "الزيارة الثانية",
      3: "الزيارة الثالثة",
      4: "الزيارة الرابعة",
      5: "الزيارة الخامسة",
    };
    return ordinals[num] || `الزيارة ${num}`;
  }
  if (locale === "ru") {
    return `${num}-Й ВИЗИТ`;
  }
  if (locale === "en") {
    const mod100 = num % 100;
    const suffix =
      mod100 >= 11 && mod100 <= 13
        ? "TH"
        : num % 10 === 1
        ? "ST"
        : num % 10 === 2
        ? "ND"
        : num % 10 === 3
        ? "RD"
        : "TH";
    return `${num}${suffix} VISIT`;
  }
  return `${num}. SEANS`;
}

function getDefaultVisitTitle(visitIndex: number, locale: PdfLocale): string {
  const num = visitIndex + 1;
  if (locale === "ar") return `الزيارة ${num}: العلاجات المخططة`;
  if (locale === "ru") return `${num}-й Визит: Запланированное лечение`;
  if (locale === "en") return `Visit ${num}: Planned Treatments`;
  return `${num}. Seans: Planlanan Tedaviler`;
}

export function Booklet24PageVisit({
  data,
  palette,
  visitIndex,
  visit,
  includeGrandSummary = false,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
  visitIndex: number;
  visit?: PlanVisit;
  includeGrandSummary?: boolean;
}) {
  const isEn = data.locale === "en";
  const isAr = data.locale === "ar";
  const isRu = data.locale === "ru";
  const curr = data.currency || "EUR";
  const themeColor = getThemeColor(palette, "#0b2938");

  const resolvedVisit = visit ?? data.visits?.[visitIndex];
  const visitItems: TreatmentItem[] = resolvedVisit
    ? resolvedVisit.items || []
    : visitIndex === 0 && Array.isArray(data.items)
    ? data.items
    : [];

  const phaseTotal =
    resolvedVisit?.subtotal !== undefined
      ? resolvedVisit.subtotal
      : visitItems.reduce((acc, it) => acc + (it.isPackage ? 0 : it.amount || 0), 0);

  const formattedDate = formatVisitDateDisplay(resolvedVisit?.visitDate);
  const visitNote = (resolvedVisit?.healingPeriod || resolvedVisit?.note || "").trim();

  const totalCalculated = (data.items || []).reduce(
    (sum, it) => sum + (it.isPackage ? 0 : it.amount || 0),
    0
  );
  const subtotal = data.subtotal !== undefined ? data.subtotal : totalCalculated;
  const discountTotal = data.discountTotal || 0;
  const grandTotal =
    data.grandTotal !== undefined && data.grandTotal !== null
      ? data.grandTotal
      : Math.max(0, subtotal - discountTotal);

  const maxRows = includeGrandSummary ? 8 : 11;
  const visibleItems = visitItems.slice(0, maxRows);
  const hiddenCount = Math.max(0, visitItems.length - visibleItems.length);

  return (
    <WisePageWrapper className="flex flex-col justify-between bg-white">
      {/* 1. Eğimli Başlık Bandı */}
      <WiseHeader
        eyebrow={
          isAr
            ? "خطة العلاج"
            : isRu
            ? "ВАШ ПЛАН"
            : isEn
            ? "YOUR PLAN"
            : "TEDAVİ PLANINIZ"
        }
        title={getVisitHeaderTitle(visitIndex, data.locale)}
        themeColor={themeColor}
      />

      {/* 2. Doktorun Teşhisine ve Bu Seansın İşlemlerine Göre Dinamik Diş Haritası */}
      <div className="px-[38px] pt-1 shrink-0 z-10 select-none">
        <PdfVisitOdontogram
          data={data}
          visitIndex={visitIndex}
          visitItems={visitItems}
          visit={resolvedVisit}
        />
      </div>

      {/* 3. Tedavi Tablosu, Seans Tarihi & Notları */}
      <div className="flex-1 px-[38px] pt-3 pb-[18mm] select-none z-10 flex flex-col justify-start">
        {/* Faz Başlığı, Seans Tarihi ve Faz Toplamı */}
        <div className="bg-[#F2F2F2] px-3.5 py-2.5 flex items-center justify-between gap-3 mb-1">
          <div className="min-w-0 flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-bold text-black leading-snug">
              {resolvedVisit?.title || getDefaultVisitTitle(visitIndex, data.locale)}
            </h2>
            {formattedDate && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold border"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: `${themeColor}33`,
                  color: themeColor,
                }}
              >
                <svg
                  className="w-3 h-3 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>
                  {isAr ? "التاريخ:" : isRu ? "Дата:" : isEn ? "Date:" : "Tarih:"}{" "}
                  {formattedDate}
                </span>
              </span>
            )}
          </div>
          <span className="text-[15.5px] font-bold text-black shrink-0">
            {formatCurrency(phaseTotal, curr, data.locale)}
          </span>
        </div>

        {/* Tablo Başlıkları */}
        <div className="grid grid-cols-12 text-[11.5px] text-slate-500 font-semibold px-3.5 py-2 border-b border-slate-200">
          <span className="col-span-5">
            {isAr ? "العلاج" : isRu ? "Процедура" : isEn ? "Treatment" : "Tedavi"}
          </span>
          <span className="col-span-2 text-center">
            {isAr ? "الأسنان" : isRu ? "Зубы" : isEn ? "Teeth" : "Diş No"}
          </span>
          <span className="col-span-1 text-center">
            {isAr ? "العدد" : isRu ? "Кол-во" : isEn ? "Qty" : "Adet"}
          </span>
          <span className="col-span-2 text-right">
            {isAr ? "سعر الوحدة" : isRu ? "Цена за ед." : isEn ? "Unit price" : "Birim fiyat"}
          </span>
          <span className="col-span-2 text-right">
            {isAr ? "الإجمالي" : isRu ? "Сумма" : isEn ? "Price" : "Tutar"}
          </span>
        </div>

        {/* Kalemler */}
        <div className="divide-y divide-slate-200/80 text-[12px] text-black">
          {visibleItems.length === 0 ? (
            <div className="py-5 text-center text-slate-400 text-xs">
              {isAr
                ? "لم تتم إضافة عناصر علاج لهذه الزيارة."
                : isRu
                ? "Для этого визита процедуры не добавлены."
                : isEn
                ? "No treatment items added to this visit."
                : "Bu seans için henüz tedavi kalemi eklenmedi."}
            </div>
          ) : (
            visibleItems.map((item, idx) => {
              const qty = item.quantity || item.qty || 1;
              const unitPrice =
                item.unitPrice !== undefined
                  ? item.unitPrice
                  : Math.round((item.amount || 0) / qty);
              const lineAmount = item.isPackage ? 0 : item.amount ?? unitPrice * qty;
              const teethLabel =
                item.toothNumber ||
                (Array.isArray(item.teeth) && item.teeth.length > 0
                  ? item.teeth.join(", ")
                  : "—");

              return (
                <div key={idx} className="grid grid-cols-12 px-3.5 py-2 items-center">
                  <div className="col-span-5 pr-2">
                    <p className="font-semibold text-black leading-snug">
                      {item.treatmentName || item.name}
                      {item.isPackage && (
                        <span className="ml-1.5 text-[10px] font-bold text-slate-500">
                          ({isAr ? "باقة" : isRu ? "Пакет" : isEn ? "Package" : "Paket"})
                        </span>
                      )}
                    </p>
                    {item.description && (
                      <p className="text-[10.5px] text-slate-600 mt-0.5 leading-tight">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <span className="col-span-2 text-center font-mono text-[11px] font-semibold text-slate-700 truncate px-1">
                    {teethLabel}
                  </span>
                  <span className="col-span-1 text-center text-black">
                    {qty} ×
                  </span>
                  <span className="col-span-2 text-right text-black">
                    {formatCurrency(unitPrice, curr, data.locale)}
                  </span>
                  <span className="col-span-2 text-right font-semibold text-black">
                    {item.isPackage
                      ? isAr
                        ? "مشمول"
                        : isRu
                        ? "Включено"
                        : isEn
                        ? "Included"
                        : "Paket İçi"
                      : formatCurrency(lineAmount, curr, data.locale)}
                  </span>
                </div>
              );
            })
          )}
          {hiddenCount > 0 && (
            <div className="px-3.5 py-1.5 text-[11px] text-slate-500 italic">
              +{hiddenCount}{" "}
              {isAr
                ? "إجراءات إضافية"
                : isRu
                ? "доп. процедур"
                : isEn
                ? "more items"
                : "ek işlem"}
            </div>
          )}
        </div>

        {/* Seans Notları / İyileşme Notu */}
        {visitNote && (
          <div
            className="mt-2.5 px-3.5 py-2 rounded-lg border-l-[3px] bg-slate-50/90"
            style={{ borderLeftColor: themeColor }}
          >
            <p
              className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
              style={{ color: themeColor }}
            >
              {isAr
                ? "ملاحظات الزيارة"
                : isRu
                ? "Примечания к визиту"
                : isEn
                ? "Visit Notes"
                : "Seans Notu"}
            </p>
            <p className="text-[11.5px] font-medium text-slate-800 leading-snug whitespace-pre-line">
              {visitNote}
            </p>
          </div>
        )}

        {/* Tek Seanslı Planlarda Genel Toplam ve İndirimler Aynı Sayfada Gösterilir */}
        {includeGrandSummary && (
          <div className="mt-3 pt-2 border-t border-slate-200">
            {discountTotal > 0 && (
              <div className="space-y-1 mb-2 px-3.5 text-[12px]">
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    {isAr
                      ? "المجموع الفرعي"
                      : isRu
                      ? "Подытог"
                      : isEn
                      ? "Subtotal"
                      : "Ara Toplam"}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(subtotal, curr, data.locale)}
                  </span>
                </div>
                {Array.isArray(data.discounts) && data.discounts.length > 0 ? (
                  data.discounts.map((d, dIdx) => (
                    <div
                      key={d.id || dIdx}
                      className="flex items-center justify-between text-emerald-700 font-medium"
                    >
                      <span>
                        {d.label ||
                          (isAr ? "خصم" : isRu ? "Скидка" : isEn ? "Discount" : "İndirim")}
                      </span>
                      <span>- {formatCurrency(d.amount, curr, data.locale)}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-between text-emerald-700 font-medium">
                    <span>
                      {isAr
                        ? "إجمالي الخصم"
                        : isRu
                        ? "Общая скидка"
                        : isEn
                        ? "Total Discount"
                        : "Toplam İndirim"}
                    </span>
                    <span>- {formatCurrency(discountTotal, curr, data.locale)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="bg-[#F2F2F2] px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[15.5px] font-bold text-black">
                {isAr
                  ? "الإجمالي العام"
                  : isRu
                  ? "Итого"
                  : isEn
                  ? "Total"
                  : "Genel Toplam"}
              </span>
              <span className="text-[16px] font-bold text-black">
                {formatCurrency(grandTotal, curr, data.locale)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Sayfa Alt Bilgisi */}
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

export function Booklet24Page10Visit1({
  data,
  palette,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
}) {
  return (
    <Booklet24PageVisit
      data={data}
      palette={palette}
      visitIndex={0}
      visit={data.visits?.[0]}
      includeGrandSummary={false}
    />
  );
}
