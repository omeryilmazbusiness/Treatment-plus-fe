import React from "react";
import type { PdfPalette, PdfPlanData } from "../types";
import { WisePageWrapper, WiseHeader, WiseFooter, getThemeColor } from "../wise-frame";
import { formatCurrency } from "../palettes";
import { formatVisitDateDisplay } from "./page-10-visit1";

export function Booklet24PageGrandTotal({
  data,
  palette,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
}) {
  const isEn = data.locale === "en";
  const isAr = data.locale === "ar";
  const isRu = data.locale === "ru";
  const curr = data.currency || "EUR";
  const themeColor = getThemeColor(palette, "#0b2938");

  const visits = Array.isArray(data.visits) ? data.visits : [];

  const totalCalculated = (data.items || []).reduce(
    (sum, it) => sum + (it.isPackage ? 0 : it.amount || 0),
    0
  );
  const visitsSubtotal = visits.reduce(
    (sum, v) =>
      sum +
      (v.subtotal !== undefined
        ? v.subtotal
        : (v.items || []).reduce((acc, it) => acc + (it.isPackage ? 0 : it.amount || 0), 0)),
    0
  );
  const subtotal =
    data.subtotal !== undefined
      ? data.subtotal
      : totalCalculated > 0
      ? totalCalculated
      : visitsSubtotal;

  const discounts = Array.isArray(data.discounts) ? data.discounts : [];
  const discountTotal =
    data.discountTotal !== undefined && data.discountTotal > 0
      ? data.discountTotal
      : discounts.reduce((sum, d) => sum + (d.amount || 0), 0);

  const grandTotal =
    data.grandTotal !== undefined && data.grandTotal !== null
      ? data.grandTotal
      : Math.max(0, subtotal - discountTotal);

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
        title={
          isAr
            ? "الإجمالي العام"
            : isRu
            ? "ИТОГОВЫЙ РАСЧЕТ"
            : isEn
            ? "TOTAL SUMMARY"
            : "GENEL TOPLAM"
        }
        themeColor={themeColor}
      />

      {/* 2. Seans Bazlı Özet, İndirimler ve Genel Toplam */}
      <div className="flex-1 px-[38px] pt-4 pb-[20mm] select-none z-10 flex flex-col justify-start">
        {/* Bölüm Başlığı */}
        <div className="bg-[#F2F2F2] px-4 py-3 flex items-center justify-between mb-2">
          <h2 className="text-[16px] font-bold text-black">
            {isAr
              ? "ملخص الزيارات والتكلفة المالية"
              : isRu
              ? "Сводка визитов и финансовый расчет"
              : isEn
              ? "Visits & Financial Summary"
              : "Seans Özeti ve Finansal Döküm"}
          </h2>
          <span className="text-[12px] font-semibold text-slate-600">
            {visits.length}{" "}
            {isAr ? "زيارات" : isRu ? "визит." : isEn ? "Visits" : "Seans"}
          </span>
        </div>

        {/* Tablo Başlıkları */}
        <div className="grid grid-cols-12 text-[11.5px] text-slate-500 font-semibold px-4 py-2 border-b border-slate-200">
          <span className="col-span-6">
            {isAr ? "الزيارة والملاحظات" : isRu ? "Визит и примечания" : isEn ? "Visit & Notes" : "Seans & Notlar"}
          </span>
          <span className="col-span-2 text-center">
            {isAr ? "التاريخ" : isRu ? "Дата" : isEn ? "Date" : "Tarih"}
          </span>
          <span className="col-span-2 text-center">
            {isAr ? "الإجراءات" : isRu ? "Процедуры" : isEn ? "Items" : "İşlem"}
          </span>
          <span className="col-span-2 text-right">
            {isAr ? "المبلغ" : isRu ? "Сумма" : isEn ? "Subtotal" : "Tutar"}
          </span>
        </div>

        {/* Seans Satırları */}
        <div className="divide-y divide-slate-200/80 text-[12.5px] text-black mb-6">
          {visits.map((v, idx) => {
            const vItems = Array.isArray(v.items) ? v.items : [];
            const vTotal =
              v.subtotal !== undefined
                ? v.subtotal
                : vItems.reduce((acc, it) => acc + (it.isPackage ? 0 : it.amount || 0), 0);
            const vDate = formatVisitDateDisplay(v.visitDate);
            const vNote = (v.healingPeriod || v.note || "").trim();

            return (
              <div key={v.id || idx} className="grid grid-cols-12 px-4 py-3 items-start">
                <div className="col-span-6 pr-3">
                  <p className="font-bold text-black leading-snug">
                    {v.title ||
                      (isAr
                        ? `الزيارة ${idx + 1}`
                        : isRu
                        ? `${idx + 1}-й Визит`
                        : isEn
                        ? `Visit ${idx + 1}`
                        : `${idx + 1}. Seans`)}
                  </p>
                  {vNote && (
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug whitespace-pre-line">
                      {vNote}
                    </p>
                  )}
                </div>
                <span className="col-span-2 text-center text-[11.5px] font-medium text-slate-700 pt-0.5">
                  {vDate || "—"}
                </span>
                <span className="col-span-2 text-center text-[11.5px] text-slate-600 pt-0.5">
                  {vItems.length}{" "}
                  {isAr ? "إجراء" : isRu ? "шт." : isEn ? "item(s)" : "işlem"}
                </span>
                <span className="col-span-2 text-right font-bold text-black pt-0.5">
                  {formatCurrency(vTotal, curr, data.locale)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Ara Toplam & İndirimler Kartı */}
        <div className="rounded-xl border border-slate-200 overflow-hidden mt-auto">
          <div className="px-5 py-3.5 bg-slate-50/70 space-y-2 text-[13px]">
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-medium">
                {isAr
                  ? "المجموع الفرعي"
                  : isRu
                  ? "Подытог"
                  : isEn
                  ? "Subtotal"
                  : "Ara Toplam"}
              </span>
              <span className="font-semibold text-black">
                {formatCurrency(subtotal, curr, data.locale)}
              </span>
            </div>

            {discountTotal > 0 && (
              <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                  {isAr
                    ? "الخصومات المطبقة"
                    : isRu
                    ? "Применённые скидки"
                    : isEn
                    ? "Applied Discounts"
                    : "İndirimler"}
                </p>
                {discounts.length > 0 ? (
                  discounts.map((d, dIdx) => (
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
          </div>

          {/* Genel Toplam Şeridi */}
          <div
            className="px-5 py-4 flex items-center justify-between text-white"
            style={{ backgroundColor: themeColor }}
          >
            <span className="text-[17px] font-bold tracking-wide">
              {isAr
                ? "الإجمالي العام"
                : isRu
                ? "ИТОГО К ОПЛАТЕ"
                : isEn
                ? "GRAND TOTAL"
                : "GENEL TOPLAM"}
            </span>
            <span className="text-[19px] font-extrabold">
              {formatCurrency(grandTotal, curr, data.locale)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Sayfa Alt Bilgisi */}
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

export function Booklet24Page12Visit2({
  data,
  palette,
}: {
  data: PdfPlanData;
  palette: PdfPalette;
}) {
  return <Booklet24PageGrandTotal data={data} palette={palette} />;
}
