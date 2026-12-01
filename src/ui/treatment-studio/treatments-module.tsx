"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgePercent,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { createTreatmentWithPriceAction } from "@/app/(clinic)/app/actions";
import { FdiOdontogram, TOOTH_METADATA } from "./fdi-odontogram";
import {
  inferTreatmentType,
  normalizeTurkishText,
  type PlanDiscount,
  type StudioPlanItem,
  type StudioVisit,
  type ToothCondition,
  type TreatmentType,
} from "./types";
import type { Treatment } from "@/modules/catalog/domain/catalog";
import { PriceInput } from "@/ui/price-input";
import { formatMoney, money, type Currency } from "@/shared/money";

function generateStudioItemId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `it-${crypto.randomUUID()}`;
  }
  return `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatToothNo(tooth: string) {
  return `${tooth} no`;
}

function scrollCollapseIntoView(el: HTMLElement | null) {
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  });
  window.setTimeout(() => {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  }, 220);
}

function SoftCollapse({
  open,
  scrollTrigger = 0,
  icon: Icon,
  title,
  meta,
  onToggle,
  children,
  accent = false,
}: {
  open: boolean;
  scrollTrigger?: number;
  icon: typeof Receipt;
  title: string;
  meta?: React.ReactNode;
  onToggle: () => void;
  children: React.ReactNode;
  accent?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  const lastTrigger = useRef(scrollTrigger);

  useEffect(() => {
    const openedNow = open && !wasOpen.current;
    const triggeredNow = open && scrollTrigger !== lastTrigger.current;
    if (openedNow || triggeredNow) {
      scrollCollapseIntoView(rootRef.current);
    }
    wasOpen.current = open;
    lastTrigger.current = scrollTrigger;
  }, [open, scrollTrigger]);

  return (
    <div
      ref={rootRef}
      className={`scroll-mt-24 overflow-hidden rounded-[1.5rem] bg-white shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] ${
        accent ? "ring-[#0b1f4d]/15" : ""
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="tp-tab flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
      >
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
            open ? "bg-[#0b1f4d] text-white" : "bg-slate-50 text-[#0b1f4d]"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-[#0b1f4d]">
          {title}
        </span>
        {meta}
        <ChevronDown
          className={`size-4 shrink-0 text-slate-400 transition ${
            open ? "rotate-180 text-[#0b1f4d]" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100 px-4 pb-4 pt-3 sm:px-5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

interface TreatmentsModuleProps {
  conditions: Record<string, ToothCondition>;
  items: StudioPlanItem[];
  visits: StudioVisit[];
  currency?: "EUR" | "USD" | "TRY";
  onItemsChange: (items: StudioPlanItem[]) => void;
  onVisitsChange: (visits: StudioVisit[]) => void;
  isLocked?: boolean;
  onUnlockPlan?: () => Promise<boolean> | boolean;
  treatmentsCatalog?: Treatment[];
  priceMap?: Map<string, number>;
  discounts?: PlanDiscount[];
  onDiscountsChange?: (discounts: PlanDiscount[]) => void;
  onLockReady?: () => Promise<void> | void;
}

export function TreatmentsModule({
  conditions,
  items,
  visits,
  currency = "EUR",
  onItemsChange,
  onVisitsChange,
  isLocked = false,
  onUnlockPlan,
  treatmentsCatalog,
  priceMap,
  discounts = [],
  onDiscountsChange,
  onLockReady,
}: TreatmentsModuleProps) {
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>([]);
  const [note, setNote] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [planOpen, setPlanOpen] = useState(() => items.length > 0);
  const [planScrollTick, setPlanScrollTick] = useState(0);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [extraTreatments, setExtraTreatments] = useState<
    { id: string; code: string; name: string; price: number; type: TreatmentType }[]
  >([]);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickPriceMinor, setQuickPriceMinor] = useState(0);
  const [isQuickCreating, setIsQuickCreating] = useState(false);
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);

  const handleToggleTooth = async (toothNumber: string) => {
    if (isLocked) {
      if (onUnlockPlan) {
        const unlocked = await onUnlockPlan();
        if (!unlocked) return;
      } else {
        return;
      }
    }
    setSelectedTeeth((prev) =>
      prev.includes(toothNumber)
        ? prev.filter((t) => t !== toothNumber)
        : [...prev, toothNumber]
    );
  };

  const activeTreatmentsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    items.forEach((it) => {
      it.teeth.forEach((t) => {
        if (!map[t]) map[t] = [];
        map[t].push(it.treatmentName);
      });
    });
    return map;
  }, [items]);

  // Strictly active treatments registered in Clinic Settings + Quick Created
  // (Demo fallbacks are only used when no clinic catalog is passed.)
  const clinicCatalog = useMemo(() => {
    const baseList = treatmentsCatalog
      ? treatmentsCatalog
          .filter((t) => t.isActive !== false)
          .map((t) => {
            const minor = priceMap?.get(String(t.id)) ?? 0;
            const price = minor > 0 ? minor / 100 : 0;
            return {
              id: String(t.id),
              code: t.code || "",
              name: t.name,
              price,
              type: inferTreatmentType(t.name, t.code),
            };
          })
      : [
          { id: "demo-tr01", code: "TR01", name: "Kompozit Dolgu (Estetik)", price: 1500, type: "filling" as const },
          { id: "demo-tr02", code: "TR02", name: "Kanal Tedavisi (Endodonti)", price: 3500, type: "root_canal" as const },
          { id: "demo-tr03", code: "TR03", name: "Zirkonyum Porselen Kron", price: 4800, type: "crown" as const },
          { id: "demo-tr04", code: "TR04", name: "Dental İmplant Tedavisi", price: 14000, type: "implant" as const },
          { id: "demo-tr05", code: "TR05", name: "Panoramik Röntgen (Paket İçi)", price: 0, type: "xray" as const },
          { id: "demo-tr06", code: "TR06", name: "Diş Çekimi (Cerrahi Ekstraksiyon)", price: 1800, type: "extraction" as const },
          { id: "demo-tr07", code: "TR07", name: "Multi-Unit Abutment & İyileşme Başlığı", price: 3200, type: "abutment" as const },
          { id: "demo-tr08", code: "TR08", name: "Fissür Örtücü (Koruyucu Sealant)", price: 900, type: "fissure" as const },
          { id: "demo-tr09", code: "TR09", name: "Lamina Veneer (Yaprak Porselen)", price: 6500, type: "veneer" as const },
          { id: "demo-tr10", code: "TR10", name: "Kalıcı Zirkonyum Köprü Protezi", price: 14400, type: "bridge" as const },
          { id: "demo-tr11", code: "TR11", name: "Diş Taşı Temizliği (Detertraj & Polisaj)", price: 1600, type: "scaling" as const },
          { id: "demo-tr12", code: "TR12", name: "Ofis Tipi Diş Beyazlatma (Bleaching)", price: 4200, type: "whitening" as const },
          { id: "demo-tr13", code: "TR13", name: "Sinüs Lifting & Kemik Grefti", price: 8500, type: "sinus_graft" as const },
        ];

    const merged = [...baseList];
    const seenNames = new Set(merged.map((m) => normalizeTurkishText(m.name)));

    for (const ext of extraTreatments) {
      if (!seenNames.has(normalizeTurkishText(ext.name))) {
        merged.push(ext);
        seenNames.add(normalizeTurkishText(ext.name));
      }
    }

    return merged;
  }, [treatmentsCatalog, priceMap, extraTreatments]);

  // Filtered clinic treatments
  const filteredClinicTreatments = useMemo(() => {
    if (!searchQuery.trim()) return clinicCatalog;
    const q = normalizeTurkishText(searchQuery).trim();
    return clinicCatalog.filter(
      (t) =>
        normalizeTurkishText(t.name).includes(q) ||
        (t.code && normalizeTurkishText(t.code).includes(q))
    );
  }, [clinicCatalog, searchQuery]);

  // Adding treatment procedure from catalog
  const handleAddTreatmentItem = async (treatment: {
    id: string;
    code?: string;
    name: string;
    price: number;
    type: TreatmentType;
  }) => {
    if (isLocked) {
      if (onUnlockPlan) {
        const unlocked = await onUnlockPlan();
        if (!unlocked) return;
      } else {
        return;
      }
    }

    const targetTeeth = [...selectedTeeth];
    const targetVisitId = visits[0]?.id || "v-1";

    const newItem: StudioPlanItem = {
      id: generateStudioItemId(),
      treatmentId: treatment.id.startsWith("demo-") ? undefined : treatment.id,
      treatmentCode: treatment.code,
      treatmentType: treatment.type,
      treatmentName: treatment.name,
      teeth: targetTeeth,
      quantity: targetTeeth.length || 1,
      unitPrice: treatment.price,
      visitId: targetVisitId,
    };

    onItemsChange([...items, newItem]);
    setSelectedTeeth([]);
  };

  const handleQuickCreateTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickName.trim();
    if (!trimmed) return;
    setIsQuickCreating(true);
    setQuickFeedback(null);
    try {
      const res = await createTreatmentWithPriceAction({
        name: trimmed,
        priceMinor: quickPriceMinor,
      });
      const priceMajor = quickPriceMinor > 0 ? quickPriceMinor / 100 : 0;
      const createdObj =
        res.success && res.data
          ? {
              id: String(res.data.treatment.id),
              code: res.data.treatment.code || "",
              name: res.data.treatment.name,
              price: res.data.amount > 0 ? res.data.amount / 100 : priceMajor,
              type: inferTreatmentType(res.data.treatment.name, res.data.treatment.code),
            }
          : {
              id: `demo-custom-${Date.now()}`,
              code: `TR${clinicCatalog.length + 1}`,
              name: trimmed,
              price: priceMajor,
              type: inferTreatmentType(trimmed),
            };

      setExtraTreatments((prev) => [...prev, createdObj]);
      await handleAddTreatmentItem(createdObj);
      setQuickName("");
      setQuickPriceMinor(0);
      setShowQuickCreate(false);
      setQuickFeedback(`"${createdObj.name}" eklendi`);
      setTimeout(() => setQuickFeedback(null), 3000);
    } finally {
      setIsQuickCreating(false);
    }
  };

  const handleRemoveItem = (id: string) => {
    if (isLocked) return;
    onItemsChange(items.filter((it) => it.id !== id));
  };

  const handleUpdateItemQuantity = (id: string, delta: number) => {
    if (isLocked) return;
    onItemsChange(
      items.map((it) => {
        if (it.id === id) {
          const current = it.quantity || 1;
          const updated = Math.max(1, current + delta);
          return { ...it, quantity: updated };
        }
        return it;
      })
    );
  };

  /** Patient-specific unit price (major units). Catalog price stays as default on add. */
  const handleUpdateItemUnitPrice = (id: string, unitPriceMajor: number) => {
    if (isLocked) return;
    onItemsChange(
      items.map((it) =>
        it.id === id ? { ...it, unitPrice: Math.max(0, unitPriceMajor) } : it
      )
    );
  };

  // Discount handlers
  const handleAddDiscount = () => {
    if (isLocked) return;
    const nextDiscounts = [
      ...discounts,
      {
        id: undefined,
        label: "Nakit İndirimi",
        amount: 20000,
        order_num: discounts.length + 1,
      },
    ];
    onDiscountsChange?.(nextDiscounts);
  };

  const handleUpdateDiscount = (idx: number, field: "label" | "amount", value: string | number) => {
    if (isLocked) return;
    const nextDiscounts = discounts.map((d, i) =>
      i === idx ? { ...d, [field]: value } : d
    );
    onDiscountsChange?.(nextDiscounts);
  };

  const handleRemoveDiscount = (idx: number) => {
    if (isLocked) return;
    const nextDiscounts = discounts.filter((_, i) => i !== idx);
    onDiscountsChange?.(nextDiscounts);
  };

  // Pricing calculations
  const subtotalMinor = useMemo(() => {
    return items.reduce((acc, it) => {
      if (it.isPackage) return acc;
      return acc + (Number(it.quantity) || 1) * Math.round((Number(it.unitPrice) || 0) * 100);
    }, 0);
  }, [items]);

  const totalDiscountMinor = useMemo(() => {
    return discounts.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
  }, [discounts]);

  const grandTotalMinor = Math.max(0, subtotalMinor - totalDiscountMinor);

  const currSymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";

  const handleConfirmPlan = () => {
    setPlanOpen(true);
    setPlanScrollTick((n) => n + 1);
  };

  return (
    <div className="space-y-4">
      {/* 1. Odontogram + soft treatment picker */}
      <div className="grid grid-cols-1 items-stretch gap-4 rounded-[1.5rem] bg-white p-4 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/[0.04] sm:p-5 xl:grid-cols-12">
        <div className="flex h-full flex-col xl:col-span-8 2xl:col-span-9">
          <FdiOdontogram
            conditions={conditions}
            selectedTeeth={selectedTeeth}
            onToggleTooth={handleToggleTooth}
            activeTreatments={activeTreatmentsMap}
            readonly={isLocked}
            className="flex h-full w-full select-none flex-col justify-between rounded-2xl bg-slate-50/70 p-4 transition-all sm:p-5"
          />
        </div>

        <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-slate-50/80 p-4 xl:col-span-4 2xl:col-span-3 sm:p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0b1f4d]">
                <Layers className="size-4" strokeWidth={1.9} />
                <span className="text-sm font-semibold">Tedavi</span>
                <span className="text-xs font-medium tabular-nums text-slate-300">
                  {clinicCatalog.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowQuickCreate((v) => !v)}
                  className="tp-icon-btn inline-flex size-8 items-center justify-center rounded-xl bg-[#0b1f4d] text-white"
                  title="İşlem ekle"
                  aria-label="İşlem ekle"
                >
                  <Plus className="size-3.5" strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {quickFeedback ? (
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <Check className="size-3.5" strokeWidth={2.2} />
                {quickFeedback}
              </div>
            ) : null}

            {showQuickCreate ? (
              <form
                onSubmit={handleQuickCreateTreatment}
                className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-slate-900/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0b1f4d]">Yeni</span>
                  <button
                    type="button"
                    onClick={() => setShowQuickCreate(false)}
                    className="tp-icon-btn text-slate-400 hover:text-slate-700"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="İşlem adı"
                  autoFocus
                  className="h-10 w-full rounded-xl bg-slate-50 px-3 text-sm text-[#0b1f4d] outline-hidden placeholder:text-slate-300 focus:bg-white focus:ring-1 focus:ring-[#0b1f4d]/15"
                />
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <PriceInput
                      value={quickPriceMinor}
                      onChange={(val) => setQuickPriceMinor(val)}
                      placeholder="Fiyat"
                      className="h-10 w-full rounded-xl bg-slate-50 px-3 pr-7 text-right text-sm text-[#0b1f4d] outline-hidden focus:bg-white focus:ring-1 focus:ring-[#0b1f4d]/15"
                    />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      {currSymbol}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={isQuickCreating || !quickName.trim()}
                    className="tp-btn inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0b1f4d] px-3 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    {isQuickCreating ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                    Ekle
                  </button>
                </div>
              </form>
            ) : null}

            {selectedTeeth.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                  <Layers className="size-4 shrink-0 text-[#0b1f4d]" strokeWidth={1.8} />
                  <span>Seçilen dişler:</span>
                </span>
                {[...selectedTeeth]
                  .sort((a, b) => Number(a) - Number(b))
                  .map((tooth) => (
                    <button
                      key={tooth}
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        setSelectedTeeth((prev) => prev.filter((t) => t !== tooth))
                      }
                      title={`${tooth} dişini seçimden çıkar`}
                      className="group inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0b1f4d] px-2 py-0.5 font-mono text-[11px] font-semibold text-white transition hover:bg-[#142e6b] disabled:cursor-default"
                    >
                      <span>{tooth}</span>
                      {!isLocked ? (
                        <X className="size-2.5 text-white/60 transition group-hover:text-white" />
                      ) : null}
                    </button>
                  ))}
                {!isLocked ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTeeth([])}
                    className="ml-auto cursor-pointer text-[11px] font-medium text-slate-400 transition hover:text-rose-500"
                  >
                    Temizle
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-400">
                <Layers className="size-4" strokeWidth={1.8} />
                <span className="text-xs font-medium">Diş seç</span>
              </div>
            )}

            {clinicCatalog.length > 6 ? (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={isLocked}
                  placeholder="Ara…"
                  className="h-10 w-full rounded-xl bg-white pl-9 pr-8 text-sm text-[#0b1f4d] outline-hidden placeholder:text-slate-300 ring-1 ring-slate-900/[0.04] focus:ring-[#0b1f4d]/15 disabled:opacity-50"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="max-h-[340px] space-y-1 overflow-y-auto pr-0.5">
              {filteredClinicTreatments.length === 0 ? (
                <div className="flex justify-center py-8">
                  <Search className="size-8 text-slate-200" strokeWidth={1.4} />
                </div>
              ) : (
                filteredClinicTreatments.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => void handleAddTreatmentItem(tr)}
                    className="tp-btn group flex w-full items-center gap-2 rounded-xl bg-white px-2.5 py-2 text-left ring-1 ring-slate-900/[0.03] hover:ring-[#0b1f4d]/12"
                    title={tr.name}
                  >
                    {tr.code ? (
                      <span className="shrink-0 font-mono text-[10px] font-bold text-slate-400 group-hover:text-[#0b1f4d]">
                        {tr.code}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0b1f4d]">
                      {tr.name}
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
                      {tr.price > 0
                        ? `${currSymbol}${tr.price.toLocaleString("tr-TR")}`
                        : "—"}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleConfirmPlan}
              disabled={isLocked || items.length === 0}
              className="tp-btn tp-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] text-sm font-semibold text-white shadow-lg shadow-[#0b1f4d]/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="size-4" strokeWidth={2.4} />
              Tamam
            </button>
          </div>
        </div>
      </div>

      {/* 2. Plan + totals — opens after Tamam, scrolls into view */}
      <SoftCollapse
        open={planOpen}
        scrollTrigger={planScrollTick}
        icon={Receipt}
        title="Tedavi Planı"
        accent={planOpen}
        meta={
          items.length > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="text-xs font-medium tabular-nums text-slate-400">
                {items.length}
              </span>
              <CheckCircle2 className="size-4 text-emerald-500" strokeWidth={2} />
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-400">Boş</span>
          )
        }
        onToggle={() => setPlanOpen((v) => !v)}
      >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#0b1f4d]">Eklenen Tedaviler</span>
            <span className="text-xs font-medium tabular-nums text-slate-300">{items.length}</span>
          </div>
          {!isLocked && items.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                onItemsChange([]);
                setSelectedTeeth([]);
              }}
              className="tp-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-100 transition hover:bg-rose-50"
            >
              <RotateCcw className="size-3.5" strokeWidth={2} />
              Sıfırla
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="flex items-center gap-2 py-6 text-slate-300">
            <Layers className="size-5" strokeWidth={1.5} />
            <span className="text-sm font-medium">Henüz tedavi eklenmedi</span>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => {
              const lineTotal = item.isPackage
                ? 0
                : (item.quantity || 1) * (item.unitPrice || 0);
              return (
                <div
                  key={item.id ? `${item.id}-${idx}` : `item-${idx}`}
                  className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50/80 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {item.isPackage ? (
                        <span className="rounded-md bg-[#0b1f4d] px-1.5 py-0.5 text-[9px] font-bold text-white">
                          P
                        </span>
                      ) : null}
                      {item.treatmentCode ? (
                        <span className="font-mono text-[10px] font-bold text-slate-400">
                          {item.treatmentCode}
                        </span>
                      ) : null}
                      <span className="truncate text-sm font-semibold text-[#0b1f4d]">
                        {item.treatmentName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {item.teeth?.length ? (
                        item.teeth.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#0b1f4d] ring-1 ring-slate-200/70"
                          >
                            {t}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-400 ring-1 ring-slate-200/70">
                          Genel
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-600">
                    {item.quantity} adet
                  </span>

                  <span
                    className="min-w-[4.5rem] text-right text-sm font-semibold tabular-nums text-[#0b1f4d]"
                    title="Tutar"
                  >
                    {item.isPackage
                      ? "Paket"
                      : lineTotal > 0
                        ? `${currSymbol}${lineTotal.toLocaleString("tr-TR")}`
                        : "—"}
                  </span>

                  {!isLocked ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="tp-icon-btn flex size-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-rose-500"
                      title="Sil"
                      aria-label="Sil"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
      </SoftCollapse>
    </div>
  );
}