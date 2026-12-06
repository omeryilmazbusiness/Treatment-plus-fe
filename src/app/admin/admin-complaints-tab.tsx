"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquareWarning,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import type {
  AdminComplaint,
  AdminComplaintCounts,
  AdminComplaintPage,
  ComplaintStatus,
} from "@/modules/admin/domain/admin";
import {
  fetchAdminComplaintsAction,
  updateAdminComplaintAction,
} from "./actions";
import {
  complaintCategoryLabel,
  complaintStatusLabel,
  formatDateTimeTR,
} from "./admin-helpers";
import { AdminSelect } from "./admin-select";

const STATUS_BADGE: Record<ComplaintStatus, string> = {
  open: "bg-amber-50 text-amber-700 ring-amber-200/80",
  in_progress: "bg-blue-50 text-blue-700 ring-blue-200/80",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
};

export function AdminComplaintsTab({
  refreshSignal,
  onNotify,
  onOverviewChange,
}: {
  refreshSignal: number;
  onNotify: (text: string, kind?: "ok" | "err") => void;
  onOverviewChange: () => void;
}) {
  const [page, setPage] = useState<AdminComplaintPage>({
    items: [],
    total: 0,
    limit: 25,
    offset: 0,
    counts: { all: 0, open: 0, inProgress: 0, resolved: 0 },
  });
  const counts: AdminComplaintCounts = page.counts;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<AdminComplaint | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>("open");
  const [editNote, setEditNote] = useState("");
  const [saving, setSaving] = useState(false);

  const searchTimerRef = useRef<number | null>(null);

  const loadComplaints = useCallback(
    async (
      offsetOverride?: number,
      overrides?: { q?: string; status?: string; category?: string }
    ) => {
      setLoading(true);
      const off = offsetOverride ?? offset;
      const q = overrides?.q ?? query;
      const st = overrides?.status ?? status;
      const cat = overrides?.category ?? category;
      const res = await fetchAdminComplaintsAction({
        q: q || undefined,
        status: st || undefined,
        category: cat || undefined,
        limit: 25,
        offset: off,
      });
      setLoading(false);
      if (res.success && res.data) {
        setPage(res.data);
      } else if (res.error) {
        onNotify(res.error, "err");
      }
    },
    [query, status, category, offset, onNotify]
  );

  const loadRef = useRef(loadComplaints);
  useEffect(() => {
    loadRef.current = loadComplaints;
  }, [loadComplaints]);

  useEffect(() => {
    void loadRef.current();
  }, [refreshSignal]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    };
  }, []);

  const openDetail = (c: AdminComplaint) => {
    setSelected(c);
    setEditStatus(c.status);
    setEditNote(c.adminNote || "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await updateAdminComplaintAction(selected.id, {
      status: editStatus,
      adminNote: editNote.trim(),
    });
    setSaving(false);
    if (!res.success || !res.data) {
      onNotify(res.error || "Şikayet güncellenemedi.", "err");
      return;
    }
    const updated = res.data;
    setSelected(updated);
    onNotify("Şikayet durumu güncellendi.");
    onOverviewChange();
    void loadComplaints();
  };

  const hasFilters = Boolean(query || status || category);

  const resetFilters = () => {
    setQuery("");
    setStatus("");
    setCategory("");
    setOffset(0);
    void loadComplaints(0, { q: "", status: "", category: "" });
  };

  return (
    <div className="min-w-0 space-y-4">
      {/* Filters */}
      <div className="grid min-w-0 gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              setOffset(0);
              if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
              searchTimerRef.current = window.setTimeout(() => {
                void loadComplaints(0, { q: next });
              }, 300);
            }}
            placeholder="Konu, mesaj, e-posta veya klinik ara..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
          />
        </div>

        <AdminSelect
          value={status}
          onChange={(next) => {
            setStatus(next);
            setOffset(0);
            void loadComplaints(0, { status: next });
          }}
          options={[
            { value: "", label: `Tüm Durumlar (${counts.all})` },
            { value: "open", label: `Bekliyor (${counts.open})` },
            { value: "in_progress", label: `İncelendi (${counts.inProgress})` },
            { value: "resolved", label: `Çözüldü (${counts.resolved})` },
          ]}
        />

        <AdminSelect
          value={category}
          onChange={(next) => {
            setCategory(next);
            setOffset(0);
            void loadComplaints(0, { category: next });
          }}
          options={[
            { value: "", label: "Tüm Kategoriler" },
            { value: "complaint", label: "Şikayet" },
            { value: "bug", label: "Hata Bildirimi" },
            { value: "suggestion", label: "Öneri" },
            { value: "billing", label: "Fatura / Paket" },
            { value: "general", label: "Genel" },
          ]}
        />

        <button
          type="button"
          disabled={!hasFilters}
          onClick={resetFilters}
          title="Filtreleri sıfırla"
          aria-label="Filtreleri sıfırla"
          className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2 lg:col-span-1 lg:size-[38px] lg:px-0"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span className="lg:hidden">Sıfırla</span>
        </button>
      </div>

      {/* Table / Mobile Cards */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {/* Mobile list */}
        <div className="divide-y divide-slate-100 md:hidden">
          {loading ? (
            <div className="px-4 py-12 text-center text-xs text-slate-400">
              Şikayetler yükleniyor...
            </div>
          ) : page.items.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                <MessageSquareWarning className="size-7 text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">
                  Henüz şikayet veya bildiri bulunmuyor
                </p>
              </div>
            </div>
          ) : (
            page.items.map((c) => (
              <div
                key={c.id}
                onClick={() => openDetail(c)}
                className="cursor-pointer space-y-2 p-3.5 transition hover:bg-slate-50/80"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900">
                      {c.clinicName || c.userName || "—"}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {c.userEmail || "—"}
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                      STATUS_BADGE[c.status] ?? STATUS_BADGE.open
                    }`}
                  >
                    {complaintStatusLabel(c.status)}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900">{c.subject}</div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="inline-flex rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {complaintCategoryLabel(c.category)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTimeTR(c.createdAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDetail(c);
                    }}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    İncele
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Gönderen</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Konu</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Tarih</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                    Şikayetler yükleniyor...
                  </td>
                </tr>
              ) : page.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                      <MessageSquareWarning className="size-7 text-slate-300" />
                      <p className="text-xs font-semibold text-slate-600">
                        Henüz şikayet veya bildiri bulunmuyor
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                page.items.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => openDetail(c)}
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 align-top">
                      <div className="font-semibold text-slate-900">
                        {c.clinicName || c.userName || "—"}
                      </div>
                      <div className="text-[11px] text-slate-500">{c.userEmail || "—"}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {complaintCategoryLabel(c.category)}
                      </span>
                    </td>
                    <td className="max-w-md px-4 py-3 align-top">
                      <div className="font-semibold text-slate-900">{c.subject}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                          STATUS_BADGE[c.status] ?? STATUS_BADGE.open
                        }`}
                      >
                        {complaintStatusLabel(c.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top text-slate-500">
                      {formatDateTimeTR(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(c);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        İncele
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {page.total > page.limit && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>
              {page.offset + 1}–{Math.min(page.total, page.offset + page.limit)} / {page.total}{" "}
              kayıt
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page.offset <= 0}
                onClick={() => {
                  const next = Math.max(0, page.offset - page.limit);
                  setOffset(next);
                  void loadComplaints(next);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" /> Önceki
              </button>
              <button
                type="button"
                disabled={page.offset + page.limit >= page.total}
                onClick={() => {
                  const next = page.offset + page.limit;
                  setOffset(next);
                  void loadComplaints(next);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Sonraki <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {complaintCategoryLabel(selected.category)}
                  </span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                      STATUS_BADGE[selected.status] ?? STATUS_BADGE.open
                    }`}
                  >
                    {complaintStatusLabel(selected.status)}
                  </span>
                </div>
                <h2 className="mt-2 text-base font-bold text-slate-900">{selected.subject}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selected.clinicName || selected.userName} · {selected.userEmail} ·{" "}
                  {formatDateTimeTR(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Kapat"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Kullanıcı Mesajı
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {selected.message}
              </p>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Durum
                </label>
                <AdminSelect
                  value={editStatus}
                  onChange={(v) => setEditStatus(v as ComplaintStatus)}
                  options={[
                    { value: "open", label: "Bekliyor" },
                    { value: "in_progress", label: "İncelendi" },
                    { value: "resolved", label: "Çözüldü" },
                  ]}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-complaint-note"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Yönetici Notu / Yanıtı (Kullanıcı tarafından görülebilir)
                </label>
                <textarea
                  id="admin-complaint-note"
                  rows={4}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  maxLength={3000}
                  placeholder="Kullanıcıya iletmek istediğiniz yanıtı veya çözüm notunu yazın..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Kapat
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132f70] disabled:opacity-60"
                >
                  <Check className="size-3.5" />
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
