"use client";

import {
  Ban,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  Shield,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import type {
  AdminPlan,
  AdminSubscriptionPatch,
  AdminUserDetail,
} from "@/modules/admin/domain/admin";
import {
  PLAN_ID_FREE_TRIAL,
  isFreeStarterPlan,
} from "@/modules/subscription/domain/subscription";
import {
  fetchAdminUserDetailAction,
  setAdminUserStatusAction,
  updateAdminUserSubscriptionAction,
} from "./actions";
import {
  docStatusLabel,
  formatDateTR,
  formatMoneyCents,
  formatQuota,
  roleLabel,
} from "./admin-helpers";
import { AdminSelect } from "./admin-select";

type Props = {
  userId: string;
  currentAdminId: string;
  isRootAdmin: boolean;
  plans: AdminPlan[];
  onClose: () => void;
  onChanged: (message: string) => void;
};

export function UserDetailModal({
  userId,
  currentAdminId,
  isRootAdmin,
  plans,
  onClose,
  onChanged,
}: Props) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Subscription form state
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [subStatus, setSubStatus] = useState("active");
  const [bonusQuota, setBonusQuota] = useState("0");
  const [plansUsed, setPlansUsed] = useState("0");
  const [webUsed, setWebUsed] = useState("0");
  const [periodEndDate, setPeriodEndDate] = useState("");
  const [addCredits, setAddCredits] = useState("");

  const syncFromDetail = (d: AdminUserDetail) => {
    setDetail(d);
    if (d.subscription) {
      setSelectedPlanId(d.subscription.planId);
      setSubStatus(
        d.subscription.status === "active" || d.subscription.status === "trialing"
          ? "active"
          : "paused"
      );
      setBonusQuota(String(d.subscription.bonusPlanQuota));
      setPlansUsed(String(d.subscription.plansCreatedCount));
      setWebUsed(String(d.subscription.webPresentationsCreatedCount));
      setPeriodEndDate(
        d.subscription.currentPeriodEnd
          ? d.subscription.currentPeriodEnd.slice(0, 10)
          : ""
      );
    } else {
      const selectable = plans.filter(
        (p) => !isFreeStarterPlan(p.id) && !p.id.startsWith("test_") && p.isActive
      );
      setSelectedPlanId(selectable[0]?.id || plans.find((p) => p.isActive)?.id || plans[0]?.id || "");
      setSubStatus("active");
      setBonusQuota("0");
      setPlansUsed("0");
      setWebUsed("0");
      setPeriodEndDate("");
    }
    setAddCredits("");
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminUserDetailAction(userId);
    setLoading(false);
    if (!res.success || !res.data) {
      setError(res.error || "Kullanıcı detayı yüklenemedi.");
      return;
    }
    syncFromDetail(res.data);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setSaving(true);
    setError(null);

    const patch: AdminSubscriptionPatch = {};
    const cur = detail.subscription;

    if (!cur || selectedPlanId !== cur.planId) {
      patch.planId = selectedPlanId;
    }
    const curNormalizedStatus = cur
      ? cur.status === "active" || cur.status === "trialing"
        ? "active"
        : "paused"
      : null;
    if (!cur || subStatus !== curNormalizedStatus) {
      patch.status = subStatus;
    }
    const parsedAdd = addCredits.trim() !== "" ? Number(addCredits) : undefined;
    const parsedBonus = Number(bonusQuota);
    if (!Number.isNaN(parsedBonus) && (!cur ? parsedBonus !== 0 : parsedBonus !== cur.bonusPlanQuota)) {
      patch.bonusPlanQuota = parsedBonus;
    }
    if (parsedAdd !== undefined && !Number.isNaN(parsedAdd) && parsedAdd !== 0) {
      patch.addCredits = parsedAdd;
    }

    const parsedUsed = Number(plansUsed);
    if (!Number.isNaN(parsedUsed) && (!cur ? parsedUsed !== 0 : parsedUsed !== cur.plansCreatedCount)) {
      patch.plansCreatedCount = parsedUsed;
    }
    const parsedWeb = Number(webUsed);
    if (!Number.isNaN(parsedWeb) && (!cur ? parsedWeb !== 0 : parsedWeb !== cur.webPresentationsCreatedCount)) {
      patch.webPresentationsCreatedCount = parsedWeb;
    }
    if (periodEndDate && (!cur || periodEndDate !== cur.currentPeriodEnd.slice(0, 10))) {
      patch.periodEnd = new Date(`${periodEndDate}T23:59:59Z`).toISOString();
    }

    const res = await updateAdminUserSubscriptionAction(userId, patch);
    setSaving(false);
    if (!res.success) {
      setError(res.error || "Abonelik güncellenemedi.");
      return;
    }
    await load();
    onChanged("Abonelik ve hak bilgileri güncellendi.");
  };

  const handleToggleDisable = async () => {
    if (!detail) return;
    setSaving(true);
    setError(null);
    const nextDisabled = !detail.disabled;
    const res = await setAdminUserStatusAction(userId, nextDisabled);
    setSaving(false);
    if (!res.success) {
      setError(res.error || "Hesap durumu değiştirilemedi.");
      return;
    }
    await load();
    onChanged(nextDisabled ? "Hesap askıya alındı." : "Hesap yeniden aktifleştirildi.");
  };

  const canManageAccount =
    detail &&
    detail.userId !== currentAdminId &&
    !(detail.role === "admin" && (!isRootAdmin || detail.isRootAdmin));

  return (
    <div className="tp-backdrop-enter fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="tp-modal-enter relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="max-w-full truncate text-base font-bold text-slate-900 sm:text-lg">
                {detail ? detail.name : "Hesap Detayı"}
              </h2>
              {detail && (
                <span className="shrink-0 rounded-full bg-[#0b1f4d]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0b1f4d] sm:text-xs">
                  {roleLabel(detail.role)}
                </span>
              )}
              {detail?.isRootAdmin && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 sm:text-xs">
                  <Shield className="size-3" /> Ana Admin
                </span>
              )}
              {detail?.disabled && (
                <span className="shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 sm:text-xs">
                  Askıda
                </span>
              )}
            </div>
            {detail && (
              <p className="mt-1 break-all text-xs text-slate-500 sm:break-normal">
                {detail.email} · Kayıt: {formatDateTR(detail.createdAt)}
                {detail.lastActiveAt ? ` · Son aktivite: ${formatDateTR(detail.lastActiveAt)}` : ""}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tp-icon-btn shrink-0 rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 sm:p-2"
            aria-label="Kapat"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="tp-scrollbar min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-4 sm:space-y-6 sm:p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading || !detail ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Hesap bilgileri yükleniyor...
            </div>
          ) : (
            <>
              {/* Quick stats */}
              <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:p-4">
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  <div className="min-w-0">
                    <div className="text-lg font-bold tabular-nums text-slate-900 sm:text-2xl">
                      {detail.documentsTotal}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
                      Toplam Belge ({detail.documentsReady} hazır)
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-lg font-bold tabular-nums text-slate-900 sm:text-2xl">
                      {detail.patientsCount}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
                      Hasta
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-lg font-bold tabular-nums text-[#0b1f4d] sm:text-2xl">
                      {detail.subscription ? (
                        <>
                          {formatQuota(detail.subscription.quotaRemaining)}
                          <span className="text-xs font-medium text-slate-400 sm:text-lg">
                            /{formatQuota(detail.subscription.planQuota)}
                          </span>
                        </>
                      ) : (
                        "—"
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
                      Kalan / Toplam Hak
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscription & Credits Management (only non-admin accounts) */}
              {detail.role !== "admin" && (
                <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <Package className="size-4 shrink-0 text-[#0b1f4d]" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Paket ve Hak Yönetimi
                    </h3>
                  </div>

                  <form onSubmit={handleSaveSubscription} className="mt-4 space-y-4">
                    <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">Paket</span>
                        <AdminSelect
                          ariaLabel="Paket"
                          placeholder="Paket seçiniz"
                          value={selectedPlanId}
                          onChange={setSelectedPlanId}
                          className="mt-1"
                          options={plans
                            .filter(
                              (p) =>
                                p.id === selectedPlanId ||
                                p.id === PLAN_ID_FREE_TRIAL ||
                                (!isFreeStarterPlan(p.id) &&
                                  !p.id.startsWith("test_") &&
                                  p.isActive)
                            )
                            .sort((a, b) => {
                              if (a.id === PLAN_ID_FREE_TRIAL) return -1;
                              if (b.id === PLAN_ID_FREE_TRIAL) return 1;
                              return 0;
                            })
                            .map((p) => ({
                              value: p.id,
                              label: p.name,
                              hint: `${formatQuota(p.planQuota)} hak`,
                            }))}
                        />
                      </div>

                      <div className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">Durum</span>
                        <AdminSelect
                          ariaLabel="Durum"
                          value={subStatus}
                          onChange={setSubStatus}
                          className="mt-1"
                          options={[
                            { value: "active", label: "Aktif" },
                            { value: "paused", label: "Duraklatıldı" },
                          ]}
                        />
                      </div>

                      <label className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">
                          Dönem Bitiş Tarihi
                        </span>
                        <input
                          type="date"
                          value={periodEndDate}
                          onChange={(e) => setPeriodEndDate(e.target.value)}
                          className="mt-1 block w-full min-w-0 max-w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">
                          Ek Hak Ekle (+/-)
                        </span>
                        <input
                          type="number"
                          placeholder="Örn: 10"
                          value={addCredits}
                          onChange={(e) => setAddCredits(e.target.value)}
                          className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">
                          Toplam Bonus Hak
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={bonusQuota}
                          onChange={(e) => setBonusQuota(e.target.value)}
                          className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block min-w-0">
                        <span className="text-xs font-medium text-slate-600">
                          Kullanılan Belge Hakkı
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={plansUsed}
                          onChange={(e) => setPlansUsed(e.target.value)}
                          className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="tp-btn w-full rounded-xl bg-[#0b1f4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14306e] disabled:opacity-50 sm:w-auto"
                      >
                        {saving ? "Kaydediliyor..." : "Paket & Hakları Kaydet"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Contact & Account Status */}
              <div className={`grid min-w-0 gap-4 ${canManageAccount ? "md:grid-cols-2" : ""}`}>
                <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Klinik / İletişim Bilgileri
                  </div>
                  <div className="mt-3 space-y-2 text-xs text-slate-600">
                    <div className="flex min-w-0 items-center gap-2">
                      <Phone className="size-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 truncate">{detail.contact.phone || "—"}</span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <Mail className="size-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 truncate">{detail.contact.email || detail.email}</span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin className="size-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 truncate">{detail.contact.address || "—"}</span>
                    </div>
                  </div>
                </div>

                {canManageAccount && (
                  <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        {detail.disabled ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Ban className="size-4 shrink-0 text-rose-600" />
                        )}
                        {detail.disabled ? "Hesabı Yeniden Aktifleştir" : "Hesabı Askıya Al"}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {detail.disabled
                          ? "Hesap şu an askıda ve giriş yapamıyor."
                          : "Askıya alınan hesap giriş yapamaz ve mevcut oturumları sonlandırılır."}
                      </p>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleToggleDisable}
                        className={`w-full rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 sm:w-auto ${
                          detail.disabled
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-rose-600 hover:bg-rose-700"
                        }`}
                      >
                        {detail.disabled ? "Hesabı Aç" : "Askıya Al"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Documents */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-[#0b1f4d]" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Son Belgeler ({detail.recentDocuments.length})
                  </h3>
                </div>
                {detail.recentDocuments.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-400">
                    Henüz oluşturulmuş belge bulunmuyor.
                  </p>
                ) : (
                  <>
                    <div className="mt-3 divide-y divide-slate-100 md:hidden">
                      {detail.recentDocuments.map((doc) => (
                        <div key={doc.id} className="space-y-1 py-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <span className="min-w-0 truncate font-medium text-slate-800">
                              {doc.title || "İsimsiz Plan"}
                            </span>
                            <span className="shrink-0 font-semibold text-slate-700">
                              {formatMoneyCents(doc.totalsGrand, doc.currency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span>{docStatusLabel(doc.status)}</span>
                            <span>{formatDateTR(doc.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[440px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400">
                            <th className="pb-2 font-medium">Başlık</th>
                            <th className="pb-2 font-medium">Durum</th>
                            <th className="pb-2 font-medium">Tutar</th>
                            <th className="pb-2 font-medium">Tarih</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {detail.recentDocuments.map((doc) => (
                            <tr key={doc.id}>
                              <td className="py-2 font-medium text-slate-800">
                                {doc.title || "İsimsiz Plan"}
                              </td>
                              <td className="py-2 text-slate-600">
                                {docStatusLabel(doc.status)}
                              </td>
                              <td className="py-2 text-slate-700">
                                {formatMoneyCents(doc.totalsGrand, doc.currency)}
                              </td>
                              <td className="py-2 text-slate-500">
                                {formatDateTR(doc.createdAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
