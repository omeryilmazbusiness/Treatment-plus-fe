"use client";

import { Ban, CheckCircle2, X } from "lucide-react";
import { useState } from "react";

import type { AdminPlan } from "@/modules/admin/domain/admin";
import { createAdminPlanAction, updateAdminPlanAction } from "./actions";
import { AdminSelect } from "./admin-select";

const CURRENCY_OPTIONS = [
  { value: "TRY", label: "₺ TL (TRY)" },
  { value: "USD", label: "$ Dolar (USD)" },
  { value: "EUR", label: "€ Euro (EUR)" },
] as const;

type Props = {
  plan?: AdminPlan; // undefined = create new plan
  defaultBillingInterval?: "month" | "year";
  onClose: () => void;
  onSaved: (message: string) => void;
};

export function PlanEditorModal({
  plan,
  defaultBillingInterval = "month",
  onClose,
  onSaved,
}: Props) {
  const isEdit = Boolean(plan);

  const [id, setId] = useState(plan?.id ?? "");
  const [name, setName] = useState(plan?.name ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const billingInterval = plan?.billingInterval ?? defaultBillingInterval;
  const [priceMajor, setPriceMajor] = useState(
    plan ? String(plan.priceCents / 100) : "60"
  );
  const initialCurrency = (plan?.currency ?? "USD").toUpperCase();
  const [currency, setCurrency] = useState(
    CURRENCY_OPTIONS.some((c) => c.value === initialCurrency) ? initialCurrency : "USD"
  );
  const [planQuota, setPlanQuota] = useState(String(plan?.planQuota ?? 30));
  const [hasPdfPresentation, setHasPdfPresentation] = useState(plan?.has3dViz ?? true);
  const [hasWebPresentation, setHasWebPresentation] = useState(
    plan?.hasPatientPortal ?? false
  );
  const [featuresText, setFeaturesText] = useState((plan?.features ?? []).join("\n"));

  const [saving, setSaving] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleActive = async () => {
    if (!plan) return;
    setTogglingStatus(true);
    setError(null);
    const nextActive = !plan.isActive;
    const res = await updateAdminPlanAction(plan.id, { isActive: nextActive });
    setTogglingStatus(false);
    if (!res.success) {
      setError(res.error || "Paket durumu güncellenemedi.");
      return;
    }
    onSaved(nextActive ? "Paket aktifleştirildi." : "Paket askıya alındı.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const priceCents = Math.round((Number(priceMajor) || 0) * 100);
    const features = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      tier: hasWebPresentation ? "ultimate" : "classic",
      name: name.trim(),
      description: description.trim(),
      billingInterval,
      priceCents,
      currency: currency.trim().toUpperCase() || "USD",
      planQuota: Number(planQuota),
      webPresentationQuota: plan?.webPresentationQuota ?? 0,
      has3dViz: hasPdfPresentation,
      hasPatientPortal: hasWebPresentation,
      hasTelemetry: plan?.hasTelemetry ?? false,
      hasDigitalSignature: plan?.hasDigitalSignature ?? false,
      hasOnboardingSession: plan?.hasOnboardingSession ?? false,
      features,
      isActive: plan?.isActive ?? true,
    };

    const res = isEdit && plan
      ? await updateAdminPlanAction(plan.id, payload)
      : await createAdminPlanAction({ id: id.trim().toLowerCase(), ...payload });

    setSaving(false);
    if (!res.success) {
      setError(res.error || "Paket kaydedilemedi.");
      return;
    }
    onSaved(isEdit ? "Paket güncellendi." : "Yeni paket oluşturuldu.");
  };

  return (
    <div className="tp-backdrop-enter fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="tp-modal-enter relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 className="min-w-0 truncate text-base font-bold text-slate-900 sm:text-lg">
            {isEdit
              ? `Paketi Düzenle: ${plan?.name}`
              : billingInterval === "year"
                ? "Yeni Yıllık Paket Oluştur"
                : "Yeni Aylık Paket Oluştur"}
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
                  Paket Kodu (ID) *
                </span>
                <input
                  required
                  placeholder="pro_monthly"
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-600">Açıklama</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">Fiyat</span>
              <input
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

          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Belge Hakkı (-1 = Sınırsız)
              </span>
              <input
                type="number"
                min={-1}
                value={planQuota}
                onChange={(e) => setPlanQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>
            <label className="flex h-[38px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d]/40">
              <input
                type="checkbox"
                checked={hasPdfPresentation}
                onChange={(e) => setHasPdfPresentation(e.target.checked)}
                className="size-4 rounded accent-[#0b1f4d]"
              />
              PDF Sunumu
            </label>
            <label className="flex h-[38px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d]/40">
              <input
                type="checkbox"
                checked={hasWebPresentation}
                onChange={(e) => setHasWebPresentation(e.target.checked)}
                className="size-4 rounded accent-[#0b1f4d]"
              />
              Web Sunumu
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">
              Paket Özellik Maddeleri (her satıra bir madde)
            </span>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <div>
              {isEdit && plan && (
                <button
                  type="button"
                  disabled={saving || togglingStatus}
                  onClick={handleToggleActive}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                    plan.isActive
                      ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  {plan.isActive ? (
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
