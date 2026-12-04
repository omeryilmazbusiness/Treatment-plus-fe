"use client";

import { X } from "lucide-react";
import { useState } from "react";

import type { AdminPlan } from "@/modules/admin/domain/admin";
import { createAdminPlanAction, updateAdminPlanAction } from "./actions";

type Props = {
  plan?: AdminPlan; // undefined = create new plan
  onClose: () => void;
  onSaved: (message: string) => void;
};

export function PlanEditorModal({ plan, onClose, onSaved }: Props) {
  const isEdit = Boolean(plan);

  const [id, setId] = useState(plan?.id ?? "");
  const [name, setName] = useState(plan?.name ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [tier, setTier] = useState(plan?.tier ?? "classic");
  const [billingInterval, setBillingInterval] = useState(plan?.billingInterval ?? "month");
  const [priceMajor, setPriceMajor] = useState(
    plan ? String(plan.priceCents / 100) : "60"
  );
  const [currency, setCurrency] = useState(plan?.currency ?? "USD");
  const [planQuota, setPlanQuota] = useState(String(plan?.planQuota ?? 30));
  const [webQuota, setWebQuota] = useState(String(plan?.webPresentationQuota ?? 0));
  const [has3dViz, setHas3dViz] = useState(plan?.has3dViz ?? true);
  const [hasPatientPortal, setHasPatientPortal] = useState(
    plan?.hasPatientPortal ?? false
  );
  const [hasTelemetry, setHasTelemetry] = useState(plan?.hasTelemetry ?? false);
  const [hasDigitalSignature, setHasDigitalSignature] = useState(
    plan?.hasDigitalSignature ?? false
  );
  const [hasOnboardingSession, setHasOnboardingSession] = useState(
    plan?.hasOnboardingSession ?? false
  );
  const [isActive, setIsActive] = useState(plan?.isActive ?? true);
  const [featuresText, setFeaturesText] = useState((plan?.features ?? []).join("\n"));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      tier,
      name: name.trim(),
      description: description.trim(),
      billingInterval,
      priceCents,
      currency: currency.trim().toUpperCase() || "USD",
      planQuota: Number(planQuota),
      webPresentationQuota: Number(webQuota),
      has3dViz,
      hasPatientPortal,
      hasTelemetry,
      hasDigitalSignature,
      hasOnboardingSession,
      features,
      isActive,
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
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            {isEdit ? `Paketi Düzenle: ${plan?.name}` : "Yeni Paket Oluştur"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="tp-icon-btn rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tp-scrollbar flex-1 space-y-4 overflow-y-auto p-6">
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
              <span className="text-xs font-medium text-slate-600">Seviye (Tier)</span>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              >
                <option value="classic">Classic (Communication)</option>
                <option value="ultimate">Ultimate (Professional)</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">Faturalama Dönemi</span>
              <select
                value={billingInterval}
                onChange={(e) => setBillingInterval(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              >
                <option value="month">Aylık</option>
                <option value="year">Yıllık</option>
              </select>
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

            <label className="block">
              <span className="text-xs font-medium text-slate-600">Para Birimi</span>
              <input
                maxLength={3}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>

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

            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Web Sunum Hakkı (-1 = Sınırsız, 0 = Yok)
              </span>
              <input
                type="number"
                min={-1}
                value={webQuota}
                onChange={(e) => setWebQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Özellikler & Durum
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                { label: "Satışta (Aktif)", checked: isActive, set: setIsActive },
                { label: "3D Simülasyon", checked: has3dViz, set: setHas3dViz },
                { label: "Hasta Portalı / Web", checked: hasPatientPortal, set: setHasPatientPortal },
                { label: "Telemetri / Analitik", checked: hasTelemetry, set: setHasTelemetry },
                { label: "Dijital İmza", checked: hasDigitalSignature, set: setHasDigitalSignature },
                { label: "Onboarding Eğitimi", checked: hasOnboardingSession, set: setHasOnboardingSession },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.set(e.target.checked)}
                    className="size-4 rounded accent-[#0b1f4d]"
                  />
                  {item.label}
                </label>
              ))}
            </div>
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

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="tp-btn rounded-xl bg-[#0b1f4d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
            >
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
