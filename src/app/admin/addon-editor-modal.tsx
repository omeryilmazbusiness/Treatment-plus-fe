"use client";

import { Ban, CheckCircle2, X } from "lucide-react";
import { useState } from "react";

import type { AdminAddonPack } from "@/modules/admin/domain/admin";
import { createAdminAddonAction, updateAdminAddonAction } from "./actions";
import { AdminSelect } from "./admin-select";

const CURRENCY_OPTIONS = [
  { value: "TRY", label: "₺ TL (TRY)" },
  { value: "USD", label: "$ Dolar (USD)" },
  { value: "EUR", label: "€ Euro (EUR)" },
] as const;

type Props = {
  addon?: AdminAddonPack; // undefined = create new addon pack
  onClose: () => void;
  onSaved: (message: string) => void;
};

export function AddonEditorModal({ addon, onClose, onSaved }: Props) {
  const isEdit = Boolean(addon);

  const [id, setId] = useState(addon?.id ?? "");
  const [label, setLabel] = useState(addon?.label ?? "");
  const [credits, setCredits] = useState(String(addon?.credits ?? 20));
  const [priceMajor, setPriceMajor] = useState(
    addon ? String(addon.priceCents / 100) : "45"
  );
  const initialCurrency = (addon?.currency ?? "USD").toUpperCase();
  const [currency, setCurrency] = useState(
    CURRENCY_OPTIONS.some((c) => c.value === initialCurrency) ? initialCurrency : "USD"
  );

  const [saving, setSaving] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleActive = async () => {
    if (!addon) return;
    setTogglingStatus(true);
    setError(null);
    const nextActive = !addon.isActive;
    const res = await updateAdminAddonAction(addon.id, { isActive: nextActive });
    setTogglingStatus(false);
    if (!res.success) {
      setError(res.error || "Ek paket durumu güncellenemedi.");
      return;
    }
    onSaved(nextActive ? "Ek paket aktifleştirildi." : "Ek paket askıya alındı.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const parsedCredits = Math.round(Number(credits) || 0);
    if (parsedCredits <= 0) {
      setSaving(false);
      setError("Kredi sayısı 1 veya üzeri olmalıdır.");
      return;
    }

    const priceCents = Math.round((Number(priceMajor) || 0) * 100);
    if (priceCents < 0) {
      setSaving(false);
      setError("Fiyat 0 veya üzeri olmalıdır.");
      return;
    }

    const payload = {
      label: label.trim(),
      description: addon?.description ?? "",
      credits: parsedCredits,
      priceCents,
      currency: currency.trim().toUpperCase() || "USD",
      popular: addon?.popular ?? false,
      sortOrder: addon?.sortOrder ?? 0,
      isActive: addon?.isActive ?? true,
    };

    const res =
      isEdit && addon
        ? await updateAdminAddonAction(addon.id, payload)
        : await createAdminAddonAction({ id: id.trim().toLowerCase(), ...payload });

    setSaving(false);
    if (!res.success) {
      setError(res.error || "Ek paket kaydedilemedi.");
      return;
    }
    onSaved(isEdit ? "Ek paket güncellendi." : "Yeni ek paket oluşturuldu.");
  };

  return (
    <div className="tp-backdrop-enter fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="tp-modal-enter relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 className="min-w-0 truncate text-base font-bold text-slate-900 sm:text-lg">
            {isEdit ? `Ek Paketi Düzenle: ${addon?.label}` : "Yeni Ek Paket Oluştur"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="tp-icon-btn rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tp-scrollbar flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {!isEdit && (
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Ek Paket Kodu (ID) *
                </span>
                <input
                  required
                  placeholder="addon_100"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                />
              </label>
            )}

            <label className={isEdit ? "block sm:col-span-2" : "block"}>
              <span className="text-xs font-medium text-slate-600">Paket Adı *</span>
              <input
                required
                placeholder="+100 Ek Kredi"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Ek Kredi Sayısı *</span>
              <input
                required
                type="number"
                min={1}
                max={100000}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">Fiyat *</span>
              <input
                required
                type="number"
                step="0.01"
                min={0}
                value={priceMajor}
                onChange={(e) => setPriceMajor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>

            <div className="block">
              <span className="text-xs font-medium text-slate-600">Para Birimi</span>
              <AdminSelect
                ariaLabel="Para Birimi"
                value={currency}
                onChange={setCurrency}
                className="mt-1"
                options={[...CURRENCY_OPTIONS]}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <div>
              {isEdit && addon && (
                <button
                  type="button"
                  disabled={saving || togglingStatus}
                  onClick={handleToggleActive}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                    addon.isActive
                      ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  {addon.isActive ? (
                    <>
                      <Ban className="size-4" />
                      {togglingStatus ? "Askıya Alınıyor..." : "Askıya Al"}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      {togglingStatus ? "Aktifleştiriliyor..." : "Aktifleştir"}
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={saving || togglingStatus}
                className="tp-btn rounded-xl bg-[#0b1f4d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
              >
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
