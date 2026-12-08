"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Film,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";

import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { localizeTreatmentName } from "@/ui/i18n/dictionaries/treatments";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { PageHeaderPortal } from "../header-context-slot";

import {
  batchSaveTreatmentPricesAction,
  createTreatmentWithPriceAction,
  deleteTreatmentAction,
  updateTreatmentItemAction,
} from "@/app/(clinic)/app/actions";
import type { PriceList, Treatment } from "@/modules/catalog/domain/catalog";
import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import type { Currency } from "@/shared/money";
import { PriceInput } from "@/ui/price-input";
import { hasTreatmentAnimation } from "@/ui/treatment-studio/types";

interface PricingViewProps {
  initialSettings: ClinicSettings;
  initialTreatments?: Treatment[];
  initialPriceList?: PriceList | null;
}

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  TRY: "₺",
  EUR: "€",
  USD: "$",
};

export function PricingView({
  initialSettings,
  initialTreatments = [],
  initialPriceList = null,
}: PricingViewProps) {
  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const priceDict = PANEL_VIEWS_DICT[locale].pricing;
  const [treatmentsList, setTreatmentsList] = useState<Treatment[]>(initialTreatments || []);
  const [priceMap, setPriceMap] = useState<Map<string, number>>(() => {
    const m = new Map<string, number>();
    if (initialPriceList?.items) {
      for (const it of initialPriceList.items) {
        m.set(String(it.treatmentId), it.amount);
      }
    }
    return m;
  });

  const [dirtyPrices, setDirtyPrices] = useState<Map<string, number>>(new Map());
  const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string>>(new Set());
  const [isSavingPrices, setIsSavingPrices] = useState(false);

  const totalChanges = dirtyPrices.size + pendingDeleteIds.size;

  const [newTreatName, setNewTreatName] = useState("");
  const [newTreatCode, setNewTreatCode] = useState("");
  const [newTreatPrice, setNewTreatPrice] = useState(0);
  const [isAddingTreatment, setIsAddingTreatment] = useState(false);
  const treatNameInputRef = useRef<HTMLInputElement | null>(null);

  const [editingTreatmentId, setEditingTreatmentId] = useState<string | null>(null);
  const [editingTreatmentName, setEditingTreatmentName] = useState("");
  const [isUpdatingTreatment, setIsUpdatingTreatment] = useState(false);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  const [searchQuery, setSearchQuery] = useState("");
  const [pricingStatus, setPricingStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const currencySymbol = CURRENCY_SYMBOLS[initialSettings.currency] || "₺";

  const filteredTreatments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return treatmentsList;
    return treatmentsList.filter((t) => {
      const localized = localizeTreatmentName(t.code, t.name, locale).toLowerCase();
      return (
        localized.includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
      );
    });
  }, [treatmentsList, searchQuery, locale]);

  const submitNewTreatment = async (params: {
    name: string;
    code?: string;
    priceMinor: number;
  }) => {
    const name = params.name.trim();
    if (!name) {
      setPricingStatus({
        type: "error",
        message: "Lütfen eklenecek tedavi işleminin adını yazın.",
      });
      treatNameInputRef.current?.focus();
      return;
    }
    setIsAddingTreatment(true);
    setPricingStatus(null);
    try {
      const res = await createTreatmentWithPriceAction({
        name,
        code: params.code?.trim() || undefined,
        priceMinor: params.priceMinor,
      });
      if (!res.success || !res.data) {
        setPricingStatus({ type: "error", message: res.error || "İşlem eklenemedi." });
        return;
      }
      const { treatment: newTr, amount } = res.data;
      setTreatmentsList((prev) => [...prev, newTr]);
      setPriceMap((prev) => new Map(prev).set(String(newTr.id), amount));
      setNewTreatName("");
      setNewTreatCode("");
      setNewTreatPrice(0);
      setPricingStatus({
        type: "success",
        message: `"${newTr.name}" (${newTr.code}) başarıyla kaydedildi ve tedavi planlarında kullanıma açıldı.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bir hata oluştu.";
      setPricingStatus({ type: "error", message: msg });
    } finally {
      setIsAddingTreatment(false);
    }
  };

  const handleAddTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitNewTreatment({
      name: newTreatName,
      code: newTreatCode,
      priceMinor: newTreatPrice,
    });
  };

  const handlePriceChange = (treatId: string, newMinorAmount: number) => {
    const originalAmount = priceMap.get(treatId) ?? 0;
    setDirtyPrices((prev) => {
      const next = new Map(prev);
      if (newMinorAmount === originalAmount) {
        next.delete(treatId);
      } else {
        next.set(treatId, newMinorAmount);
      }
      return next;
    });
  };

  const handleMarkDelete = (treatId: string) => {
    const target = treatmentsList.find((t) => String(t.id) === treatId);
    if (target && hasTreatmentAnimation(target.name, target.code)) {
      setPricingStatus({
        type: "error",
        message: "Animasyonlu tedaviler silinemez, yalnızca pasife alınabilir.",
      });
      return;
    }
    setPendingDeleteIds((prev) => new Set(prev).add(treatId));
  };

  const handleUndoDelete = (treatId: string) => {
    setPendingDeleteIds((prev) => {
      const next = new Set(prev);
      next.delete(treatId);
      return next;
    });
  };

  const handleSaveAllChanges = async () => {
    if (dirtyPrices.size === 0 && pendingDeleteIds.size === 0) return;
    setIsSavingPrices(true);
    setPricingStatus(null);
    try {
      // 1. Process deletions
      if (pendingDeleteIds.size > 0) {
        for (const id of pendingDeleteIds) {
          const res = await deleteTreatmentAction(id);
          if (!res.success) {
            setPricingStatus({ type: "error", message: res.error || "İşlem silinemedi." });
            return;
          }
        }
        setTreatmentsList((prev) =>
          prev.filter((t) => !pendingDeleteIds.has(String(t.id)))
        );
        setPriceMap((prev) => {
          const next = new Map(prev);
          for (const id of pendingDeleteIds) {
            next.delete(id);
          }
          return next;
        });
      }

      // 2. Process price updates (skipping deleted ones)
      const validUpdates = Array.from(dirtyPrices.entries())
        .filter(([id]) => !pendingDeleteIds.has(id))
        .map(([treatmentId, amount]) => ({
          treatmentId,
          amount,
        }));

      if (validUpdates.length > 0) {
        const res = await batchSaveTreatmentPricesAction(validUpdates);
        if (!res.success) {
          setPricingStatus({ type: "error", message: res.error || "Fiyatlar kaydedilemedi." });
          return;
        }
        setPriceMap((prev) => {
          const next = new Map(prev);
          for (const u of validUpdates) {
            next.set(u.treatmentId, u.amount);
          }
          return next;
        });
      }

      const delCount = pendingDeleteIds.size;
      const priceCount = validUpdates.length;

      setDirtyPrices(new Map());
      setPendingDeleteIds(new Set());

      let msg = "Tüm değişiklikler başarıyla kaydedildi.";
      if (delCount > 0 && priceCount > 0) {
        msg = `${delCount} işlem silindi, ${priceCount} işlemin fiyatı güncellendi.`;
      } else if (delCount > 0) {
        msg = `${delCount} tedavi işlemi başarıyla silindi.`;
      } else if (priceCount > 0) {
        msg = `${priceCount} işlemin fiyatı güncellendi.`;
      }

      setPricingStatus({
        type: "success",
        message: msg,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Değişiklikler kaydedilemedi.";
      setPricingStatus({ type: "error", message: msg });
    } finally {
      setIsSavingPrices(false);
    }
  };

  const handleSaveTreatmentName = async (treatId: string) => {
    if (!editingTreatmentName.trim()) return;
    setIsUpdatingTreatment(true);
    try {
      const res = await updateTreatmentItemAction({
        id: treatId,
        name: editingTreatmentName.trim(),
      });
      if (!res.success || !res.data) {
        setPricingStatus({ type: "error", message: res.error || "İsim güncellenemedi." });
        return;
      }
      setTreatmentsList((prev) =>
        prev.map((t) => (t.id === treatId ? { ...t, name: res.data!.name } : t))
      );
      setEditingTreatmentId(null);
      setPricingStatus({
        type: "success",
        message: "İşlem adı güncellendi.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Hata oluştu.";
      setPricingStatus({ type: "error", message: msg });
    } finally {
      setIsUpdatingTreatment(false);
    }
  };

  const handleToggleActive = async (treatId: string, currentActive: boolean) => {
    if (togglingIds.has(treatId)) return;
    setTogglingIds((prev) => new Set(prev).add(treatId));
    try {
      const res = await updateTreatmentItemAction({
        id: treatId,
        isActive: !currentActive,
      });
      if (!res.success || !res.data) {
        setPricingStatus({ type: "error", message: res.error || "Durum değiştirilemedi." });
        return;
      }
      setTreatmentsList((prev) =>
        prev.map((t) => (t.id === treatId ? { ...t, isActive: res.data!.isActive } : t))
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Hata oluştu.";
      setPricingStatus({ type: "error", message: msg });
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(treatId);
        return next;
      });
    }
  };

  // Debounced auto-save for pricing edits / pending deletes
  useEffect(() => {
    if (totalChanges === 0 || isSavingPrices) return;
    const timer = window.setTimeout(() => {
      void handleSaveAllChanges();
    }, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirtyPrices, pendingDeleteIds, totalChanges, isSavingPrices]);

  const fieldCls =
    "mt-1.5 w-full rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20";
  const labelCls = "block text-xs font-semibold text-slate-500";
  const softCard =
    "rounded-[1.75rem] bg-slate-50/70 p-4 ring-1 ring-slate-900/[0.04] sm:p-6";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">
            {initialSettings.name?.trim() || dict.nav.clinic}
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {dict.pages.pricingTitle}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isSavingPrices ? (
            <div className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100/80 px-3 text-xs font-semibold text-slate-500">
              <Loader2 className="size-3.5 animate-spin" />
              <span>{dict.common.saving}</span>
            </div>
          ) : null}
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">
        <div className="tp-panel-enter flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto px-4 py-4 sm:px-8 sm:py-6 lg:py-6">
          <div className="tp-stagger mx-auto flex w-full max-w-5xl flex-col gap-5">
            {pricingStatus ? (
              <div
                className={`inline-flex items-center gap-2 self-start rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${pricingStatus.type === "success"
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200/80"
                  }`}
              >
                {pricingStatus.type === "success" ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : (
                  <AlertCircle className="size-4 shrink-0" />
                )}
                <span>{pricingStatus.message}</span>
                <button
                  type="button"
                  onClick={() => setPricingStatus(null)}
                  className="ml-1 rounded-lg p-0.5 opacity-60 hover:opacity-100"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : null}

            <div className={softCard}>
              <form
                onSubmit={handleAddTreatment}
                noValidate
                className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-5">
                  <label className={labelCls}>{priceDict.newTreatment}</label>
                  <input
                    ref={treatNameInputRef}
                    type="text"
                    value={newTreatName}
                    onChange={(e) => setNewTreatName(e.target.value)}
                    placeholder={priceDict.treatmentNamePlaceholder}
                    className={fieldCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>{priceDict.code}</label>
                  <input
                    type="text"
                    value={newTreatCode}
                    onChange={(e) => setNewTreatCode(e.target.value)}
                    placeholder="TR…"
                    className={fieldCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>
                    {priceDict.price} ({currencySymbol})
                  </label>
                  <div className="mt-1.5">
                    <PriceInput
                      value={newTreatPrice}
                      onChange={setNewTreatPrice}
                      className="w-full rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b1f4d] outline-hidden ring-1 ring-slate-900/[0.05] focus:bg-white focus:ring-[#0b1f4d]/20"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={isAddingTreatment}
                    className="tp-btn tp-btn-primary inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] text-sm font-semibold text-white shadow-md shadow-[#0b1f4d]/20 disabled:opacity-60"
                  >
                    {isAddingTreatment ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                    {priceDict.add}
                  </button>
                </div>
              </form>
            </div>

            <div className={softCard}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={priceDict.searchPlaceholder}
                    className="h-11 w-full rounded-2xl bg-white ps-10 pe-9 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:ring-[#0b1f4d]/20"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : null}
                </div>
                {totalChanges > 0 ? (
                  <p className="text-xs font-semibold text-amber-700">
                    {totalChanges}
                  </p>
                ) : null}
              </div>

              {/* Mobil kart listesi (< md) */}
              <div className="mt-4 space-y-2.5 md:hidden">
                {filteredTreatments.length === 0 ? (
                  <div className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-slate-400 ring-1 ring-slate-900/[0.05]">
                    {priceDict.noResults}
                  </div>
                ) : (
                  filteredTreatments.map((t) => {
                    const treatId = String(t.id);
                    const isPendingDelete = pendingDeleteIds.has(treatId);
                    const dirty = dirtyPrices.has(treatId);
                    const displayPrice =
                      dirtyPrices.get(treatId) ?? priceMap.get(treatId) ?? 0;
                    const isEditing = editingTreatmentId === treatId;
                    const isActive = t.isActive ?? true;
                    const isAnimated = hasTreatmentAnimation(t.name, t.code);
                    const isToggling = togglingIds.has(treatId);
                    const displayName = localizeTreatmentName(t.code, t.name, locale);

                    return (
                      <div
                        key={treatId}
                        className={`rounded-2xl bg-white p-3.5 ring-1 ring-slate-900/[0.06] transition ${
                          isPendingDelete
                            ? "bg-rose-50/50 opacity-60"
                            : dirty
                              ? "bg-amber-50/40"
                              : !isActive
                                ? "bg-slate-50/60 opacity-70"
                                : ""
                        }`}
                      >
                        {/* Üst satır: Tedavi ismi */}
                        <div className="min-w-0">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingTreatmentName}
                                onChange={(e) =>
                                  setEditingTreatmentName(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter")
                                    void handleSaveTreatmentName(treatId);
                                  if (e.key === "Escape")
                                    setEditingTreatmentId(null);
                                }}
                                className="w-full rounded-xl bg-slate-50 px-2.5 py-2 text-base text-[#0b1f4d] outline-hidden ring-1 ring-[#0b1f4d]/20"
                                autoFocus
                              />
                              <button
                                type="button"
                                disabled={isUpdatingTreatment}
                                onClick={() =>
                                  void handleSaveTreatmentName(treatId)
                                }
                                className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                              >
                                {isUpdatingTreatment ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <Check className="size-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTreatmentId(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                              >
                                <X className="size-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isPendingDelete}
                              onClick={() => {
                                setEditingTreatmentId(treatId);
                                setEditingTreatmentName(displayName);
                              }}
                              className="inline-flex max-w-full items-center gap-1.5 text-start text-sm font-semibold leading-snug text-[#0b1f4d] disabled:cursor-default"
                            >
                              <span>{displayName}</span>
                              <Pencil className="size-3 shrink-0 text-slate-400" />
                            </button>
                          )}
                        </div>

                        {/* Orta satır: Kod (+ 3D) ve aktiflik anahtarı */}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] text-slate-400">
                              {t.code}
                            </span>
                            {isAnimated ? (
                              <span
                                title="3D"
                                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 ring-1 ring-indigo-200/70"
                              >
                                <Film className="size-2.5" />
                                3D
                              </span>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            aria-label={displayName}
                            disabled={isPendingDelete || isToggling}
                            onClick={() =>
                              void handleToggleActive(treatId, isActive)
                            }
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                              isActive ? "bg-emerald-500" : "bg-slate-200"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm ring-1 ring-slate-900/5 transition-transform duration-200 ${
                                isActive
                                  ? "translate-x-[22px] rtl:-translate-x-[22px]"
                                  : "translate-x-0.5 rtl:-translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          <div className="flex flex-1 items-center gap-2">
                            <span className="text-xs font-medium text-slate-400">
                              {currencySymbol}
                            </span>
                            <PriceInput
                              value={displayPrice}
                              onChange={(val) =>
                                handlePriceChange(treatId, val)
                              }
                              disabled={isPendingDelete}
                              className="w-full max-w-[160px] rounded-xl bg-slate-50 px-3 py-2 text-end text-base font-semibold tabular-nums text-[#0b1f4d] outline-hidden ring-1 ring-slate-900/[0.05] focus:bg-white focus:ring-[#0b1f4d]/20 disabled:opacity-50"
                            />
                          </div>

                          {isAnimated ? (
                            <span
                              title="3D"
                              className="inline-flex size-9 items-center justify-center rounded-xl text-slate-300"
                            >
                              <Lock className="size-4" />
                            </span>
                          ) : isPendingDelete ? (
                            <button
                              type="button"
                              onClick={() => handleUndoDelete(treatId)}
                              className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-700"
                            >
                              <Undo2 className="size-3.5" />
                              {dict.common.back}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkDelete(treatId)}
                              className="inline-flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title={dict.common.delete}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 hidden overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/[0.05] md:block">
                <table className="w-full text-start text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3 w-24">{priceDict.colCode}</th>
                      <th className="px-4 py-3">{priceDict.colTreatment}</th>
                      <th className="px-4 py-3 w-44 text-end">
                        {priceDict.colPrice} ({currencySymbol})
                      </th>
                      <th className="px-4 py-3 w-28 text-center">
                        {priceDict.colStatus}
                      </th>
                      <th className="px-4 py-3 w-24 text-end" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredTreatments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-12 text-center text-sm text-slate-400"
                        >
                          {priceDict.noResults}
                        </td>
                      </tr>
                    ) : (
                      filteredTreatments.map((t) => {
                        const treatId = String(t.id);
                        const isPendingDelete = pendingDeleteIds.has(treatId);
                        const dirty = dirtyPrices.has(treatId);
                        const displayPrice =
                          dirtyPrices.get(treatId) ?? priceMap.get(treatId) ?? 0;
                        const isEditing = editingTreatmentId === treatId;
                        const isActive = t.isActive ?? true;
                        const isAnimated = hasTreatmentAnimation(t.name, t.code);
                        const isToggling = togglingIds.has(treatId);

                        return (
                          <tr
                            key={treatId}
                            className={`transition ${isPendingDelete
                              ? "bg-rose-50/50 opacity-60"
                              : dirty
                                ? "bg-amber-50/40"
                                : !isActive
                                  ? "bg-slate-50/40 opacity-65 hover:opacity-100"
                                  : "hover:bg-slate-50/80"
                              }`}
                          >
                            <td className="px-4 py-3 font-mono text-xs text-slate-400">
                              {t.code}
                            </td>
                            <td className="px-4 py-3">
                              {isEditing ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={editingTreatmentName}
                                    onChange={(e) =>
                                      setEditingTreatmentName(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter")
                                        void handleSaveTreatmentName(treatId);
                                      if (e.key === "Escape")
                                        setEditingTreatmentId(null);
                                    }}
                                    className="w-full rounded-xl bg-slate-50 px-2.5 py-1.5 text-sm text-[#0b1f4d] outline-hidden ring-1 ring-[#0b1f4d]/20"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    disabled={isUpdatingTreatment}
                                    onClick={() =>
                                      void handleSaveTreatmentName(treatId)
                                    }
                                    className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
                                  >
                                    {isUpdatingTreatment ? (
                                      <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                      <Check className="size-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingTreatmentId(null)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isPendingDelete}
                                    onClick={() => {
                                      setEditingTreatmentId(treatId);
                                      setEditingTreatmentName(
                                        localizeTreatmentName(t.code, t.name, locale)
                                      );
                                    }}
                                    className="group inline-flex max-w-full items-center gap-1.5 text-start font-semibold text-[#0b1f4d] disabled:cursor-default"
                                  >
                                    <span className="truncate">
                                      {localizeTreatmentName(t.code, t.name, locale)}
                                    </span>
                                    <Pencil className="size-3 shrink-0 text-slate-300 opacity-0 transition group-hover:opacity-100" />
                                  </button>
                                  {isAnimated ? (
                                    <span
                                      title="3D animasyonlu tedavi — silinemez, pasife alınabilir"
                                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 ring-1 ring-indigo-200/70"
                                    >
                                      <Film className="size-2.5" />
                                      3D
                                    </span>
                                  ) : null}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <PriceInput
                                value={displayPrice}
                                onChange={(val) =>
                                  handlePriceChange(treatId, val)
                                }
                                disabled={isPendingDelete}
                                className="ml-auto w-36 rounded-xl bg-slate-50 px-2.5 py-1.5 text-right text-sm font-semibold tabular-nums text-[#0b1f4d] outline-hidden ring-1 ring-slate-900/[0.05] focus:bg-white focus:ring-[#0b1f4d]/20 disabled:opacity-50"
                              />
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={isActive}
                                aria-label={`${t.name} — ${isActive ? "Aktif" : "Pasif"}`}
                                title={isActive ? "Pasife al" : "Aktife al"}
                                disabled={isPendingDelete || isToggling}
                                onClick={() =>
                                  void handleToggleActive(treatId, isActive)
                                }
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b1f4d] disabled:cursor-not-allowed disabled:opacity-50 ${
                                  isActive ? "bg-emerald-500" : "bg-slate-200"
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm ring-1 ring-slate-900/5 transition-transform duration-200 ${
                                    isActive
                                      ? "translate-x-[22px] rtl:-translate-x-[22px]"
                                      : "translate-x-0.5 rtl:-translate-x-0.5"
                                  }`}
                                />
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              {isAnimated ? (
                                <span
                                  title="Animasyonlu tedavi silinemez, yalnızca pasife alınabilir"
                                  className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-300"
                                >
                                  <Lock className="size-3.5" />
                                </span>
                              ) : isPendingDelete ? (
                                <button
                                  type="button"
                                  onClick={() => handleUndoDelete(treatId)}
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white"
                                >
                                  <Undo2 className="size-3.5" />
                                  Geri
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleMarkDelete(treatId)}
                                  className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-600"
                                  title="Sil"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
