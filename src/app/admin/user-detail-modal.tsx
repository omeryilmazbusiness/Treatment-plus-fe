"use client";

import {
  Ban,
  CheckCircle2,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RotateCcw,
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
  fetchAdminUserDetailAction,
  resetAdminUserPasswordAction,
  setAdminUserStatusAction,
  updateAdminUserSubscriptionAction,
} from "./actions";
import {
  docStatusLabel,
  formatDateTimeTR,
  formatDateTR,
  formatMoneyCents,
  formatQuota,
  roleLabel,
  subStatusLabel,
} from "./admin-helpers";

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

  // Password reset state
  const [newPassword, setNewPassword] = useState("");

  const syncFromDetail = (d: AdminUserDetail) => {
    setDetail(d);
    if (d.subscription) {
      setSelectedPlanId(d.subscription.planId);
      setSubStatus(d.subscription.status);
      setBonusQuota(String(d.subscription.bonusPlanQuota));
      setPlansUsed(String(d.subscription.plansCreatedCount));
      setWebUsed(String(d.subscription.webPresentationsCreatedCount));
      setPeriodEndDate(
        d.subscription.currentPeriodEnd
          ? d.subscription.currentPeriodEnd.slice(0, 10)
          : ""
      );
    } else {
      setSelectedPlanId(plans.find((p) => p.isActive)?.id || plans[0]?.id || "");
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
    if (!cur || subStatus !== cur.status) {
      patch.status = subStatus;
    }
    const parsedAdd = addCredits.trim() !== "" ? Number(addCredits) : undefined;
    const parsedBonus = Number(bonusQuota);
    if (parsedAdd !== undefined && !Number.isNaN(parsedAdd) && parsedAdd !== 0) {
      patch.addCredits = parsedAdd;
    } else if (!cur || (!Number.isNaN(parsedBonus) && parsedBonus !== cur.bonusPlanQuota)) {
      patch.bonusPlanQuota = parsedBonus;
    }

    const parsedUsed = Number(plansUsed);
    if (cur && !Number.isNaN(parsedUsed) && parsedUsed !== cur.plansCreatedCount) {
      patch.plansCreatedCount = parsedUsed;
    }
    const parsedWeb = Number(webUsed);
    if (cur && !Number.isNaN(parsedWeb) && parsedWeb !== cur.webPresentationsCreatedCount) {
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

  const handleQuickAddCredits = async (amount: number) => {
    setSaving(true);
    setError(null);
    const res = await updateAdminUserSubscriptionAction(userId, { addCredits: amount });
    setSaving(false);
    if (!res.success) {
      setError(res.error || "Kredi eklenemedi.");
      return;
    }
    await load();
    onChanged(`+${amount} ek hak tanımlandı.`);
  };

  const handleResetUsage = async () => {
    setSaving(true);
    setError(null);
    const res = await updateAdminUserSubscriptionAction(userId, { resetUsage: true });
    setSaving(false);
    if (!res.success) {
      setError(res.error || "Kullanım sıfırlanamadı.");
      return;
    }
    await load();
    onChanged("Dönem kullanımı sıfırlandı.");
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

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Yeni şifre en az 8 karakter olmalıdır.");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await resetAdminUserPasswordAction(userId, newPassword);
    setSaving(false);
    if (!res.success) {
      setError(res.error || "Şifre sıfırlanamadı.");
      return;
    }
    setNewPassword("");
    onChanged("Şifre sıfırlandı ve aktif oturumlar sonlandırıldı.");
  };

  const canManageAccount =
    detail &&
    detail.userId !== currentAdminId &&
    !(detail.role === "admin" && (!isRootAdmin || detail.isRootAdmin));

  return (
    <div className="tp-backdrop-enter fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div className="tp-modal-enter relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-slate-900">
                {detail ? detail.name : "Hesap Detayı"}
              </h2>
              {detail && (
                <span className="rounded-full bg-[#0b1f4d]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0b1f4d]">
                  {roleLabel(detail.role)}
                </span>
              )}
              {detail?.isRootAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  <Shield className="size-3" /> Ana Admin
                </span>
              )}
              {detail?.disabled && (
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  Askıda
                </span>
              )}
            </div>
            {detail && (
              <p className="mt-0.5 text-xs text-slate-500">
                {detail.email} · Kayıt: {formatDateTimeTR(detail.createdAt)}
                {detail.lastActiveAt ? ` · Son aktivite: ${formatDateTimeTR(detail.lastActiveAt)}` : ""}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tp-icon-btn rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
            aria-label="Kapat"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="tp-scrollbar flex-1 space-y-6 overflow-y-auto p-6">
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
              {/* Quick stats + contact */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Kullanım Özeti
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <div>
                      <div className="text-2xl font-bold text-slate-900">
                        {detail.documentsTotal}
                      </div>
                      <div className="text-xs text-slate-500">
                        Toplam Belge ({detail.documentsReady} hazır)
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-900">
                        {detail.patientsCount}
                      </div>
                      <div className="text-xs text-slate-500">Hasta</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#0b1f4d]">
                        {detail.subscription
                          ? formatQuota(detail.subscription.quotaRemaining)
                          : "—"}
                      </div>
                      <div className="text-xs text-slate-500">Kalan Hak</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Klinik / İletişim Bilgileri
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Phone className="size-3.5 text-slate-400" />
                      <span>{detail.contact.phone || "—"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="size-3.5 text-slate-400" />
                      <span>{detail.contact.email || detail.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-slate-400" />
                      <span className="truncate">{detail.contact.address || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscription & Credits Management (only non-admin accounts) */}
              {detail.role !== "admin" && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Package className="size-4 text-[#0b1f4d]" />
                      <h3 className="text-sm font-bold text-slate-900">
                        Paket ve Hak Yönetimi
                      </h3>
                    </div>
                    {detail.subscription && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[5, 10, 30].map((n) => (
                          <button
                            key={n}
                            type="button"
                            disabled={saving}
                            onClick={() => handleQuickAddCredits(n)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d] hover:text-[#0b1f4d] disabled:opacity-50"
                          >
                            <Plus className="size-3" /> {n} Hak
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleResetUsage}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <RotateCcw className="size-3" /> Kullanımı Sıfırla
                        </button>
                      </div>
                    )}
                  </div>

                  {detail.subscription && (
                    <div className="mt-3 flex flex-wrap gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                      <span>
                        Mevcut Paket:{" "}
                        <strong className="text-slate-900">
                          {detail.subscription.planName}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>
                        Durum:{" "}
                        <strong className="text-slate-900">
                          {subStatusLabel(detail.subscription.status)}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>
                        Belge Hakkı:{" "}
                        <strong className="text-slate-900">
                          {detail.subscription.plansCreatedCount} /{" "}
                          {formatQuota(detail.subscription.planQuota)}
                        </strong>{" "}
                        (Baz: {formatQuota(detail.subscription.basePlanQuota)}, Bonus: +
                        {detail.subscription.bonusPlanQuota})
                      </span>
                      <span>·</span>
                      <span>
                        Web Sunum:{" "}
                        <strong className="text-slate-900">
                          {detail.subscription.webPresentationsCreatedCount} /{" "}
                          {formatQuota(detail.subscription.webPresentationQuota)}
                        </strong>
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleSaveSubscription} className="mt-4 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">Paket</span>
                        <select
                          value={selectedPlanId}
                          onChange={(e) => setSelectedPlanId(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        >
                          {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({formatQuota(p.planQuota)} hak)
                              {!p.isActive ? " [Pasif/Özel]" : ""}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">Durum</span>
                        <select
                          value={subStatus}
                          onChange={(e) => setSubStatus(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        >
                          <option value="active">Aktif</option>
                          <option value="trialing">Deneme</option>
                          <option value="paused">Duraklatıldı</option>
                          <option value="past_due">Gecikmiş</option>
                          <option value="canceled">İptal</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">
                          Dönem Bitiş Tarihi
                        </span>
                        <input
                          type="date"
                          value={periodEndDate}
                          onChange={(e) => setPeriodEndDate(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">
                          Ek Hak Ekle (+/-)
                        </span>
                        <input
                          type="number"
                          placeholder="Örn: 10"
                          value={addCredits}
                          onChange={(e) => setAddCredits(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">
                          Toplam Bonus Hak
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={bonusQuota}
                          onChange={(e) => setBonusQuota(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-slate-600">
                          Kullanılan Belge Hakkı
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={plansUsed}
                          onChange={(e) => setPlansUsed(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="tp-btn rounded-xl bg-[#0b1f4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
                      >
                        {saving ? "Kaydediliyor..." : "Paket & Hakları Kaydet"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Account Security Actions */}
              {canManageAccount && (
                <div className="grid gap-4 md:grid-cols-2">
                  <form
                    onSubmit={handleResetPassword}
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <KeyRound className="size-4 text-slate-500" />
                      Şifre Sıfırla
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Yeni şifre belirler ve kullanıcının tüm açık oturumlarını kapatır.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="password"
                        minLength={8}
                        placeholder="Yeni şifre (min 8 karakter)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={saving || newPassword.length < 8}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                      >
                        Güncelle
                      </button>
                    </div>
                  </form>

                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        {detail.disabled ? (
                          <CheckCircle2 className="size-4 text-emerald-600" />
                        ) : (
                          <Ban className="size-4 text-rose-600" />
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
                        className={`rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                          detail.disabled
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-rose-600 hover:bg-rose-700"
                        }`}
                      >
                        {detail.disabled ? "Hesabı Aç" : "Askıya Al"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Documents */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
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
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400">
                          <th className="pb-2 font-medium">Başlık</th>
                          <th className="pb-2 font-medium">Tür</th>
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
                            <td className="py-2 capitalize text-slate-600">{doc.kind}</td>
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
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
