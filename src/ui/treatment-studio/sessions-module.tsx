"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgePercent,
  CalendarPlus,
  Check,
  ChevronDown,
  FileText,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";

import type { Treatment } from "@/modules/catalog/domain/catalog";
import { formatMoney, money, type Currency } from "@/shared/money";
import { DatePicker } from "@/ui/date-picker";
import { PriceInput } from "@/ui/price-input";
import { TreatmentCombobox } from "@/ui/treatment-combobox";
import { STUDIO_UI_DICT } from "@/ui/i18n/dictionaries/studio-ui";
import { localizeDefaultVisitTitle, localizeTreatmentName } from "@/ui/i18n/dictionaries/treatments";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import {
  inferTreatmentType,
  type PlanDiscount,
  type StudioPlanItem,
  type StudioVisit,
} from "./types";

const QUICK_TEETH = {
  upper: [
    "18", "17", "16", "15", "14", "13", "12", "11",
    "21", "22", "23", "24", "25", "26", "27", "28",
  ],
  lower: [
    "48", "47", "46", "45", "44", "43", "42", "41",
    "31", "32", "33", "34", "35", "36", "37", "38",
  ],
};

function generateItemId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `it-${crypto.randomUUID()}`;
  }
  return `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatVisitDateDisplay(isoDate?: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

function formatVisitOptionLabel(visit: StudioVisit, idx: number): string {
  const num = visit.orderNum || idx + 1;
  const title = (visit.title || "").trim();
  if (!title) return `${num}. Seans`;
  if (/^\d+\.\s*Seans\b/i.test(title)) return title;
  return `${num}. Seans: ${title}`;
}

interface SessionSelectProps {
  visits: StudioVisit[];
  currentVisit: StudioVisit;
  currentVisitIdx: number;
  disabled?: boolean;
  onChange: (visitId: string) => void;
}

function SessionSelect({
  visits,
  currentVisit,
  currentVisitIdx,
  disabled = false,
  onChange,
}: SessionSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isDisabled = disabled || visits.length <= 1;
  const currentNum = currentVisit.orderNum || currentVisitIdx + 1;

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (isDisabled) return;
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const estimatedHeight = Math.min(visits.length * 36 + 16, 220);
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < estimatedHeight && spaceAbove > spaceBelow);
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleToggle}
        aria-label="Seans seçimi"
        aria-expanded={isOpen}
        title={formatVisitOptionLabel(currentVisit, currentVisitIdx)}
        className={`flex w-full items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold shadow-2xs transition cursor-pointer disabled:cursor-default disabled:bg-slate-100/80 disabled:text-slate-500 ${
          isOpen
            ? "border-[#0b1f4d] bg-white text-[#0b1f4d] ring-2 ring-[#0b1f4d]/10"
            : "border-slate-200 bg-slate-50/50 text-slate-800 hover:border-slate-300 hover:bg-white"
        }`}
      >
        <span className="tabular-nums">{currentNum}</span>
        {!isDisabled && (
          <ChevronDown
            className={`size-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[#0b1f4d]" : ""
            }`}
          />
        )}
      </button>

      {isOpen && !isDisabled && (
        <div
          className={`absolute left-1/2 z-50 min-w-[78px] -translate-x-1/2 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-900/12 ring-1 ring-slate-900/5 ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          <div className="max-h-52 overflow-y-auto space-y-0.5">
            {visits.map((v, vIdx) => {
              const num = v.orderNum || vIdx + 1;
              const isSelected = v.id === currentVisit.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  title={formatVisitOptionLabel(v, vIdx)}
                  onClick={() => {
                    setIsOpen(false);
                    if (!isSelected) {
                      onChange(v.id);
                    }
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs tabular-nums transition ${
                    isSelected
                      ? "bg-[#0b1f4d] font-bold text-white shadow-xs"
                      : "font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span>{num}</span>
                  {isSelected && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export interface SessionsModuleProps {
  visits: StudioVisit[];
  items: StudioPlanItem[];
  discounts: PlanDiscount[];
  currency: Currency;
  treatmentsCatalog?: Treatment[];
  priceMap?: Map<string, number>;
  isLocked?: boolean;
  onVisitsChange: (visits: StudioVisit[]) => void;
  onItemsChange: (items: StudioPlanItem[]) => void;
  onDiscountsChange: (discounts: PlanDiscount[]) => void;
}

export function SessionsModule({
  visits,
  items,
  discounts,
  currency,
  treatmentsCatalog = [],
  priceMap = new Map<string, number>(),
  isLocked = false,
  onVisitsChange,
  onItemsChange,
  onDiscountsChange,
}: SessionsModuleProps) {
  const { locale: uiLocale } = useUiLocale();
  const sc = STUDIO_UI_DICT[uiLocale].sessions;
  const [activeItemToothId, setActiveItemToothId] = useState<string | null>(null);
  const [rawToothInputs, setRawToothInputs] = useState<Record<string, string>>({});
  const toggleToothOnClickRef = useRef<string | null>(null);

  // Close FDI tooth picker on outside click or Escape
  useEffect(() => {
    if (activeItemToothId === null) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest("[data-tooth-picker]") ||
        target.closest("[data-tooth-input]")
      ) {
        return;
      }
      setActiveItemToothId(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveItemToothId(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeItemToothId]);

  // Live totals (minor units)
  const liveSubtotalMinor = useMemo(() => {
    return items.reduce((acc, it) => {
      if (it.isPackage) return acc;
      const unitMinor = Math.round((Number(it.unitPrice) || 0) * 100);
      return acc + (Number(it.quantity) || 1) * unitMinor;
    }, 0);
  }, [items]);

  const liveDiscountMinor = useMemo(() => {
    return discounts.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
  }, [discounts]);

  const liveGrandTotalMinor = Math.max(0, liveSubtotalMinor - liveDiscountMinor);

  // Visit helpers
  const handleAddVisit = () => {
    if (isLocked) return;
    const nextNum = visits.length + 1;
    const newVisit: StudioVisit = {
      id: `v-temp-${Date.now()}`,
      orderNum: nextNum,
      title: `${nextNum}. Seans: Kontrol & İşlem`,
      phaseLabel: `${nextNum}. Aşama`,
      visitDate: "",
      healingNote: "",
      chartTeeth: [],
    };
    onVisitsChange([...visits, newVisit]);
  };

  const handleUpdateVisitField = (
    visitId: string,
    field: "title" | "phaseLabel" | "visitDate" | "healingNote",
    value: string
  ) => {
    if (isLocked) return;
    onVisitsChange(
      visits.map((v) => (v.id === visitId ? { ...v, [field]: value } : v))
    );
  };

  const handleRemoveVisit = (visitId: string) => {
    if (isLocked || visits.length <= 1) return;
    const nextVisits = visits
      .filter((v) => v.id !== visitId)
      .map((v, idx) => ({ ...v, orderNum: idx + 1 }));
    const fallbackVisitId = nextVisits[0]?.id || "v-1";
    onVisitsChange(nextVisits);
    onItemsChange(
      items.map((it) =>
        it.visitId === visitId ? { ...it, visitId: fallbackVisitId } : it
      )
    );
  };

  // Item helpers
  const handleAddItem = (visitId: string) => {
    if (isLocked) return;
    const firstTr = treatmentsCatalog[0];
    const defaultMinor = firstTr ? priceMap.get(String(firstTr.id)) ?? 0 : 0;

    const newItem: StudioPlanItem = {
      id: generateItemId(),
      treatmentId: firstTr ? String(firstTr.id) : undefined,
      treatmentCode: firstTr?.code,
      treatmentType: firstTr
        ? inferTreatmentType(firstTr.name, firstTr.code)
        : "general",
      treatmentName: firstTr ? firstTr.name : "Yeni Tedavi",
      teeth: [],
      quantity: 1,
      unitPrice: defaultMinor / 100,
      isPackage: false,
      visitId,
      description: "",
      animationCode: "",
    };
    onItemsChange([...items, newItem]);
  };

  const handleTreatmentChange = (itemId: string, treatId: string) => {
    if (isLocked) return;
    const tr = treatmentsCatalog.find((t) => String(t.id) === treatId);
    if (!tr) return;
    const catalogMinor = priceMap.get(treatId) ?? 0;

    onItemsChange(
      items.map((it) =>
        it.id === itemId
          ? {
              ...it,
              treatmentId: treatId,
              treatmentCode: tr.code,
              treatmentType: inferTreatmentType(tr.name, tr.code),
              treatmentName: tr.name,
              unitPrice: catalogMinor / 100,
              isPackage: false,
            }
          : it
      )
    );
  };

  const handleUpdateItem = (
    itemId: string,
    patch: Partial<StudioPlanItem>
  ) => {
    if (isLocked) return;
    onItemsChange(
      items.map((it) => (it.id === itemId ? { ...it, ...patch } : it))
    );
  };

  const handleMoveItemToVisit = (itemId: string, nextVisitId: string) => {
    if (isLocked) return;
    if (activeItemToothId === itemId) {
      setActiveItemToothId(null);
    }
    handleUpdateItem(itemId, { visitId: nextVisitId });
  };

  const handleToothTextChange = (itemId: string, rawValue: string) => {
    if (isLocked) return;
    setRawToothInputs((prev) => ({ ...prev, [itemId]: rawValue }));
    const parsedTeeth = rawValue
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && /^\d+$/.test(s));

    onItemsChange(
      items.map((it) =>
        it.id === itemId
          ? {
              ...it,
              teeth: parsedTeeth,
              quantity: parsedTeeth.length > 0 ? parsedTeeth.length : it.quantity || 1,
            }
          : it
      )
    );
  };

  const handleToggleToothForItem = (itemId: string, tooth: string) => {
    if (isLocked) return;
    onItemsChange(
      items.map((it) => {
        if (it.id !== itemId) return it;
        const currentTeeth = it.teeth || [];
        const nextTeeth = currentTeeth.includes(tooth)
          ? currentTeeth.filter((t) => t !== tooth)
          : [...currentTeeth, tooth];
        setRawToothInputs((prev) => {
          const copy = { ...prev };
          delete copy[itemId];
          return copy;
        });
        return {
          ...it,
          teeth: nextTeeth,
          quantity: nextTeeth.length > 0 ? nextTeeth.length : 1,
        };
      })
    );
  };

  const handleRemoveItem = (itemId: string) => {
    if (isLocked) return;
    onItemsChange(items.filter((it) => it.id !== itemId));
  };

  // Discount helpers
  const handleAddDiscount = () => {
    if (isLocked) return;
    onDiscountsChange([
      ...discounts,
      {
        id: undefined,
        label: "Nakit İndirimi",
        amount: 20000,
        order_num: discounts.length + 1,
      },
    ]);
  };

  const handleRemoveDiscount = (idx: number) => {
    if (isLocked) return;
    onDiscountsChange(discounts.filter((_, i) => i !== idx));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Sol Kolonlar: Seanslar & İndirimler */}
      <div className="space-y-5 lg:col-span-8 2xl:col-span-9">
        {visits.map((visit, visitIdx) => {
          const visitItems = items.filter(
            (it) =>
              it.visitId === visit.id ||
              (!it.visitId && visitIdx === 0) ||
              (!visits.some((v) => v.id === it.visitId) && visitIdx === 0)
          );
          const visitSubtotalMinor = visitItems.reduce((acc, it) => {
            if (it.isPackage) return acc;
            const unitMinor = Math.round((Number(it.unitPrice) || 0) * 100);
            return acc + (Number(it.quantity) || 1) * unitMinor;
          }, 0);

          return (
            <div
              key={visit.id}
              className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
            >
              {/* Seans Başlığı, Tarih Seçici & Kontroller */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#0b1f4d] text-xs font-bold text-white shadow-2xs">
                    {visit.orderNum || visitIdx + 1}
                  </span>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={visit.title}
                    onChange={(e) =>
                      handleUpdateVisitField(visit.id, "title", e.target.value)
                    }
                    placeholder="Seans Başlığı..."
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-0.5 text-sm font-bold text-slate-900 transition hover:border-slate-200 hover:bg-white focus:border-slate-300 focus:bg-white focus:outline-hidden disabled:opacity-90 sm:flex-none sm:min-w-[12rem]"
                  />

                  {/* Seans Tarihi */}
                  <DatePicker
                    disabled={isLocked}
                    value={visit.visitDate || ""}
                    placeholder={sc.selectDate}
                    onChange={(isoDate) =>
                      handleUpdateVisitField(visit.id, "visitDate", isoDate)
                    }
                    ariaLabel={`${localizeDefaultVisitTitle(visit.title || `${visitIdx + 1}. Seans`, uiLocale)}`}
                    title={sc.selectDate}
                  />
                </div>

                <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {sc.subtotalPrefix}{" "}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {formatMoney(money(visitSubtotalMinor, currency))}
                    </span>
                  </div>

                  {!isLocked && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAddItem(visit.id)}
                        className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-[#0b1f4d] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#142e6b]"
                      >
                        <Plus className="size-3.5" />
                        <span>Tedavi Ekle</span>
                      </button>

                      {visits.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVisit(visit.id)}
                          className="cursor-pointer rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          title="Seansı Sil"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Tedavi Kalemleri Listesi */}
              <div>
                {visitItems.length === 0 ? (
                  <div className="py-7 text-center text-xs text-slate-400">
                    Bu seansa henüz tedavi kalemi eklenmedi. &ldquo;+ Tedavi Ekle&rdquo; butonuna tıklayın veya başka bir seanstan işlem taşıyın.
                  </div>
                ) : (
                  <div>
                    {/* Sütun Başlıkları */}
                    <div className="hidden gap-2.5 border-b border-slate-100 bg-slate-50/30 px-5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:grid md:grid-cols-[minmax(180px,2.6fr)_68px_minmax(108px,1.2fr)_60px_minmax(96px,1fr)_minmax(90px,0.95fr)_28px]">
                      <div>{sc.colProcedure}</div>
                      <div className="text-center">{sc.colVisit}</div>
                      <div className="text-center">{sc.colTooth}</div>
                      <div className="text-center">{sc.colQty}</div>
                      <div className="text-right">{sc.colUnitPrice}</div>
                      <div className="text-right">{sc.colTotal}</div>
                      <div></div>
                    </div>

                    {/* Kalem Satırları */}
                    <div className="divide-y divide-slate-100">
                      {visitItems.map((item) => {
                        const unitMinor = Math.round((Number(item.unitPrice) || 0) * 100);
                        const lineTotalMinor = item.isPackage
                          ? 0
                          : (Number(item.quantity) || 1) * unitMinor;
                        const toothInputValue =
                          rawToothInputs[item.id] !== undefined
                            ? rawToothInputs[item.id]
                            : (item.teeth || []).join(", ");

                        return (
                          <div
                            key={item.id}
                            className="p-3 sm:px-5 sm:py-3 transition hover:bg-slate-50/50"
                          >
                            {/* Ana Satır */}
                            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(180px,2.6fr)_68px_minmax(108px,1.2fr)_60px_minmax(96px,1fr)_minmax(90px,0.95fr)_28px] md:items-center md:gap-2.5">
                              {/* Tedavi Seçimi */}
                              <div className="col-span-2 min-w-0 md:col-span-1">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Tedavi
                                </label>
                                {treatmentsCatalog.length > 0 ? (
                                  <TreatmentCombobox
                                    disabled={isLocked}
                                    value={item.treatmentId}
                                    treatmentName={localizeTreatmentName(item.treatmentCode, item.treatmentName, uiLocale)}
                                    treatments={treatmentsCatalog.map((t) => ({
                                      ...t,
                                      name: localizeTreatmentName(t.code, t.name, uiLocale),
                                    }))}
                                    priceMap={priceMap}
                                    currency={currency}
                                    onChange={(selectedId) =>
                                      handleTreatmentChange(item.id, selectedId)
                                    }
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    disabled={isLocked}
                                    value={item.treatmentName}
                                    onChange={(e) =>
                                      handleUpdateItem(item.id, {
                                        treatmentName: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-hidden"
                                  />
                                )}
                              </div>

                              {/* Seans */}
                              <div className="min-w-0">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Seans
                                </label>
                                <SessionSelect
                                  visits={visits}
                                  currentVisit={visit}
                                  currentVisitIdx={visitIdx}
                                  disabled={isLocked}
                                  onChange={(nextVisitId) =>
                                    handleMoveItemToVisit(item.id, nextVisitId)
                                  }
                                />
                              </div>

                              {/* Diş No (FDI) */}
                              <div className="min-w-0">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Diş No (FDI)
                                </label>
                                <input
                                  data-tooth-input
                                  type="text"
                                  disabled={isLocked}
                                  placeholder="16, 21..."
                                  value={toothInputValue}
                                  onMouseDown={() => {
                                    if (isLocked) return;
                                    toggleToothOnClickRef.current =
                                      activeItemToothId === item.id ? item.id : null;
                                  }}
                                  onFocus={() => {
                                    if (!isLocked && activeItemToothId !== item.id) {
                                      setActiveItemToothId(item.id);
                                    }
                                  }}
                                  onClick={() => {
                                    if (isLocked) return;
                                    if (toggleToothOnClickRef.current === item.id) {
                                      toggleToothOnClickRef.current = null;
                                      setActiveItemToothId(null);
                                    } else if (activeItemToothId !== item.id) {
                                      setActiveItemToothId(item.id);
                                    }
                                  }}
                                  onChange={(e) =>
                                    handleToothTextChange(item.id, e.target.value)
                                  }
                                  className={`w-full cursor-pointer rounded-xl border bg-slate-50/50 hover:bg-white focus:bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:cursor-not-allowed disabled:bg-slate-100 ${
                                    activeItemToothId === item.id
                                      ? "border-slate-900 bg-white ring-2 ring-slate-900/10"
                                      : "border-slate-200"
                                  }`}
                                  title="Diş şemasını açmak veya kapatmak için tıklayın"
                                />
                              </div>

                              {/* Adet */}
                              <div className="min-w-0">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Adet
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  disabled={isLocked}
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    handleUpdateItem(item.id, {
                                      quantity: Number.isFinite(val) && val >= 1 ? val : 1,
                                    });
                                  }}
                                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-1.5 py-1.5 text-center text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:bg-slate-100 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                              </div>

                              {/* Birim Fiyat */}
                              <div className="min-w-0">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Birim Fiyat
                                </label>
                                <PriceInput
                                  disabled={isLocked}
                                  value={unitMinor}
                                  onChange={(minorVal) =>
                                    handleUpdateItem(item.id, {
                                      unitPrice: minorVal / 100,
                                    })
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-slate-900 shadow-2xs focus:border-slate-900 focus:outline-hidden transition disabled:bg-slate-100"
                                />
                              </div>

                              {/* Satır Toplamı (Tutar) */}
                              <div className="min-w-0 text-left md:text-right">
                                <label className="block text-[10px] font-bold text-slate-400 md:hidden mb-1">
                                  Tutar
                                </label>
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {formatMoney(money(lineTotalMinor, currency))}
                                </div>
                              </div>

                              {/* Sil Butonu */}
                              <div className="flex items-end justify-end md:items-center md:justify-center">
                                {!isLocked && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 md:p-1"
                                    title="Satırı Sil"
                                  >
                                    <Trash2 className="size-4" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Açılır FDI Diş Şeması Seçicisi */}
                            {activeItemToothId === item.id && !isLocked && (
                              <div
                                data-tooth-picker
                                className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 shadow-xs"
                              >
                                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-xs font-bold text-slate-800">
                                    FDI Diş Numaralandırma Şeması
                                    <span className="ml-2 font-normal text-slate-500 text-[11px]">
                                      (Tıklayarak diş ekleyin veya çıkarın)
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setActiveItemToothId(null)}
                                    className="cursor-pointer rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                                  >
                                    Kapat
                                  </button>
                                </div>

                                <div className="space-y-2">
                                  {/* Üst Çene */}
                                  <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                      Üst Çene (Maksilla)
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-1">
                                      <div className="grid w-full grid-cols-8 gap-1 sm:flex sm:w-auto sm:items-center">
                                        {QUICK_TEETH.upper.slice(0, 8).map((tooth) => {
                                          const isPicked = (item.teeth || []).includes(tooth);
                                          return (
                                            <button
                                              key={tooth}
                                              type="button"
                                              onClick={() =>
                                                handleToggleToothForItem(item.id, tooth)
                                              }
                                              className={`h-8 w-full cursor-pointer rounded-lg text-[11px] font-bold shadow-2xs transition sm:size-7 ${
                                                isPicked
                                                  ? "bg-slate-900 text-white"
                                                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                              }`}
                                            >
                                              {tooth}
                                            </button>
                                          );
                                        })}
                                      </div>
                                      <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block" />
                                      <div className="grid w-full grid-cols-8 gap-1 sm:flex sm:w-auto sm:items-center">
                                        {QUICK_TEETH.upper.slice(8).map((tooth) => {
                                          const isPicked = (item.teeth || []).includes(tooth);
                                          return (
                                            <button
                                              key={tooth}
                                              type="button"
                                              onClick={() =>
                                                handleToggleToothForItem(item.id, tooth)
                                              }
                                              className={`h-8 w-full cursor-pointer rounded-lg text-[11px] font-bold shadow-2xs transition sm:size-7 ${
                                                isPicked
                                                  ? "bg-slate-900 text-white"
                                                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                              }`}
                                            >
                                              {tooth}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Alt Çene */}
                                  <div className="rounded-xl border border-slate-200/80 bg-white p-2">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                      Alt Çene (Mandibula)
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-1">
                                      <div className="grid w-full grid-cols-8 gap-1 sm:flex sm:w-auto sm:items-center">
                                        {QUICK_TEETH.lower.slice(0, 8).map((tooth) => {
                                          const isPicked = (item.teeth || []).includes(tooth);
                                          return (
                                            <button
                                              key={tooth}
                                              type="button"
                                              onClick={() =>
                                                handleToggleToothForItem(item.id, tooth)
                                              }
                                              className={`h-8 w-full cursor-pointer rounded-lg text-[11px] font-bold shadow-2xs transition sm:size-7 ${
                                                isPicked
                                                  ? "bg-slate-900 text-white"
                                                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                              }`}
                                            >
                                              {tooth}
                                            </button>
                                          );
                                        })}
                                      </div>
                                      <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block" />
                                      <div className="grid w-full grid-cols-8 gap-1 sm:flex sm:w-auto sm:items-center">
                                        {QUICK_TEETH.lower.slice(8).map((tooth) => {
                                          const isPicked = (item.teeth || []).includes(tooth);
                                          return (
                                            <button
                                              key={tooth}
                                              type="button"
                                              onClick={() =>
                                                handleToggleToothForItem(item.id, tooth)
                                              }
                                              className={`h-8 w-full cursor-pointer rounded-lg text-[11px] font-bold shadow-2xs transition sm:size-7 ${
                                                isPicked
                                                  ? "bg-slate-900 text-white"
                                                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                                              }`}
                                            >
                                              {tooth}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Seans Notu */}
              <div className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50/50 px-4 py-2.5 sm:px-5 rounded-b-2xl">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200/80 text-slate-500 shadow-2xs">
                  <FileText className="size-3.5" />
                </div>
                <input
                  type="text"
                  disabled={isLocked}
                  value={visit.healingNote || ""}
                  onChange={(e) =>
                    handleUpdateVisitField(visit.id, "healingNote", e.target.value)
                  }
                  placeholder={sc.visitNotePlaceholder}
                  className="w-full rounded-xl border border-transparent bg-transparent px-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 transition hover:border-slate-200 hover:bg-white focus:border-slate-900 focus:bg-white focus:outline-hidden disabled:bg-transparent"
                />
              </div>
            </div>
          );
        })}

        {/* Yeni Seans Ekle Butonu */}
        {!isLocked && (
          <button
            type="button"
            onClick={handleAddVisit}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white py-4 text-xs font-bold text-slate-600 shadow-2xs transition hover:border-[#0b1f4d] hover:bg-slate-50 hover:text-[#0b1f4d]"
          >
            <CalendarPlus className="size-4" />
            <span>+ {sc.addVisit}</span>
          </button>
        )}
      </div>

      {/* Sağ Kolonlar: İndirimler & Fatura Özeti (Sticky Sidebar) */}
      <div className="lg:col-span-4 2xl:col-span-3">
        <div className="space-y-4 lg:sticky lg:top-6">
          {/* İndirimler & İskontolar Kartı */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <BadgePercent className="size-4 shrink-0 text-slate-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 truncate">
                  {sc.discountsTitle}
                </h3>
                {discounts.length > 0 && (
                  <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    - {formatMoney(money(liveDiscountMinor, currency))}
                  </span>
                )}
              </div>
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleAddDiscount}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition"
                >
                  <Plus className="size-3.5" />
                  <span>{sc.addDiscount}</span>
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {discounts.length === 0 ? (
                <p className="py-1.5 text-center text-xs text-slate-400">
                  {sc.noDiscounts}
                </p>
              ) : (
                discounts.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-2 text-xs"
                  >
                    <input
                      type="text"
                      disabled={isLocked}
                      placeholder="İndirim Etiketi"
                      value={d.label}
                      onChange={(e) =>
                        onDiscountsChange(
                          discounts.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-hidden"
                    />
                    <div className="w-20 shrink-0 sm:w-24">
                      <PriceInput
                        disabled={isLocked}
                        placeholder="Tutar"
                        value={d.amount}
                        onChange={(val) =>
                          onDiscountsChange(
                            discounts.map((item, i) =>
                              i === idx ? { ...item, amount: val } : item
                            )
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-hidden"
                      />
                    </div>
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDiscount(idx)}
                        className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="İndirimi Kaldır"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Fatura & Hesap Özeti Kartı */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                  <Receipt className="size-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-tight">
                    {sc.invoiceSummaryTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {sc.invoiceSummarySubtitle}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                {sc.itemsBadge(items.length)}
              </span>
            </div>
          </div>

          {/* Fatura / Masraf Dökümü */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-dashed border-slate-200 pb-2">
              <span>{sc.colService}</span>
              <span>{sc.colTotal}</span>
            </div>

            {items.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                Henüz tedavi kalemi eklenmedi.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-3 pr-1 text-xs">
                {visits.map((visit, vIdx) => {
                  const visitItems = items.filter(
                    (it) =>
                      it.visitId === visit.id ||
                      (!it.visitId && vIdx === 0) ||
                      (!visits.some((v) => v.id === it.visitId) && vIdx === 0)
                  );
                  if (visitItems.length === 0) return null;

                  return (
                    <div key={visit.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-700">
                        <span className="truncate">{localizeDefaultVisitTitle(visit.title, uiLocale)}</span>
                        {visit.visitDate ? (
                          <span className="shrink-0 rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {formatVisitDateDisplay(visit.visitDate)}
                          </span>
                        ) : null}
                      </div>

                      <div className="space-y-1.5 pl-2 border-l-2 border-slate-200">
                        {visitItems.map((item) => {
                          const unitMinor = Math.round((Number(item.unitPrice) || 0) * 100);
                          const itemTotalMinor = item.isPackage
                            ? 0
                            : (Number(item.quantity) || 1) * unitMinor;
                          const toothLabel = (item.teeth || []).join(", ");

                          return (
                            <div
                              key={item.id}
                              className="flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-semibold text-slate-800">
                                  {localizeTreatmentName(item.treatmentCode, item.treatmentName, uiLocale) || STUDIO_UI_DICT[uiLocale].treatments.title}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                                  {toothLabel && (
                                    <span className="rounded bg-slate-200/80 px-1 font-semibold text-slate-700">
                                      {sc.toothPrefix} {toothLabel}
                                    </span>
                                  )}
                                  <span>
                                    {item.quantity} {sc.qtyUnit} ×{" "}
                                    {formatMoney(money(unitMinor, currency))}
                                  </span>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                {item.isPackage ? (
                                  <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                    Paket İçi
                                  </span>
                                ) : (
                                  <span className="font-bold text-slate-900">
                                    {formatMoney(money(itemTotalMinor, currency))}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Uygulanan İndirimler */}
                {discounts.length > 0 && (
                  <div className="pt-2 border-t border-dashed border-slate-200 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                      Uygulanan İndirimler
                    </div>
                    {discounts.map((d, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs text-rose-600"
                      >
                        <span className="truncate">{d.label || "İndirim"}</span>
                        <span className="font-bold shrink-0">
                          - {formatMoney(money(d.amount, currency))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tutar Dökümü */}
          <div className="space-y-2 border-y border-slate-100 py-3 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>{sc.subtotalLabel}</span>
              <span className="font-bold text-slate-900 text-sm">
                {formatMoney(money(liveSubtotalMinor, currency))}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>{sc.totalDiscountLabel}</span>
              <span className="font-bold text-rose-600 text-sm">
                - {formatMoney(money(liveDiscountMinor, currency))}
              </span>
            </div>
          </div>

          {/* Genel Toplam Vurgulu Kartı */}
          <div className="rounded-xl bg-[#0b1f4d] p-4 text-white shadow-xs">
            <div className="text-[10px] font-bold tracking-wider uppercase text-slate-300">
              {sc.grandTotalLabel}
            </div>
            <div className="mt-1 text-2xl font-black tracking-tight">
              {formatMoney(money(liveGrandTotalMinor, currency))}
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
