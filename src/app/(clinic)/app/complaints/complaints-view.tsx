"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  Send,
} from "lucide-react";
import { useState, useTransition } from "react";

import type {
  AdminComplaint,
  ComplaintCategory,
  ComplaintStatus,
} from "@/modules/admin/domain/admin";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { submitComplaintAction } from "../actions";
import { PageHeaderPortal } from "../header-context-slot";

const CATEGORIES: Array<{ value: ComplaintCategory; label: string }> = [
  { value: "complaint", label: "Şikayet" },
  { value: "bug", label: "Hata Bildirimi" },
  { value: "suggestion", label: "Öneri" },
  { value: "billing", label: "Fatura / Paket" },
  { value: "general", label: "Genel" },
];

const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  complaint: "Şikayet",
  bug: "Hata Bildirimi",
  suggestion: "Öneri",
  billing: "Fatura / Paket",
  general: "Genel",
};

const STATUS_META: Record<
  ComplaintStatus,
  { label: string; badgeClass: string }
> = {
  open: {
    label: "Bekliyor",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200/80",
  },
  in_progress: {
    label: "İncelendi",
    badgeClass: "bg-blue-50 text-blue-700 ring-blue-200/80",
  },
  resolved: {
    label: "Çözüldü",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  },
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function ComplaintsView({
  clinicName,
  initialComplaints,
}: {
  clinicName: string;
  initialComplaints: AdminComplaint[];
}) {
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;

  const [complaints, setComplaints] = useState<AdminComplaint[]>(initialComplaints);
  const [category, setCategory] = useState<ComplaintCategory>("complaint");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    if (trimmedSubject.length < 2) {
      setFeedback({ kind: "err", text: "Lütfen en az 2 karakterlik bir konu başlığı girin." });
      return;
    }
    if (trimmedMessage.length < 5) {
      setFeedback({ kind: "err", text: "Lütfen en az 5 karakterlik bir açıklama yazın." });
      return;
    }

    startTransition(async () => {
      const res = await submitComplaintAction({
        category,
        subject: trimmedSubject,
        message: trimmedMessage,
      });
      if (!res.success || !res.data) {
        setFeedback({
          kind: "err",
          text: res.error || "Bildiri gönderilirken bir hata oluştu.",
        });
        return;
      }
      setComplaints((prev) => [res.data!, ...prev]);
      setSubject("");
      setMessage("");
      setCategory("complaint");
      setFeedback({
        kind: "ok",
        text: "Bildiriniz başarıyla iletildi. Ekibimiz en kısa sürede inceleyecektir.",
      });
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 pb-8">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{clinicName || nav.settings}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {nav.complaints}
          </h1>
        </div>
      </PageHeaderPortal>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Yeni Bildiri Formu */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-7 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d]/5 text-[#0b1f4d]">
              <MessageSquareWarning className="size-5" strokeWidth={1.8} />
            </span>
            <h2 className="text-base font-bold text-[#0b1f4d]">Yeni Bildiri Gönder</h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CATEGORIES.map((item) => {
                  const active = category === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setCategory(item.value)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[#0b1f4d] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="complaint-subject"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Konu
              </label>
              <input
                id="complaint-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
                placeholder="Örn: PDF çıktısında logo hizalama sorunu"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="complaint-message"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Açıklama
              </label>
              <textarea
                id="complaint-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={5000}
                placeholder="Yaşadığınız sorunu, beklentinizi veya önerinizi detaylı şekilde yazın..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
                required
              />
              <p className="mt-1 text-right text-[11px] text-slate-400">
                {message.length} / 5000
              </p>
            </div>

            {feedback && (
              <div
                className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  feedback.kind === "ok"
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
                }`}
              >
                {feedback.kind === "ok" ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="tp-btn inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#132f70] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="size-4" />
              <span>{isPending ? "Gönderiliyor..." : "Bildiriyi Gönder"}</span>
            </button>
          </form>
        </section>

        {/* Önceki Bildiriler */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 text-base font-bold text-[#0b1f4d]">Gönderdiğiniz Bildiriler</h2>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              {complaints.length} kayıt
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
              <MessageSquareWarning className="size-8 text-slate-300" strokeWidth={1.6} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Henüz bir bildiri göndermediniz
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Sol taraftaki formu kullanarak şikayet, hata bildirimi veya önerilerinizi bize
                ulaştırabilirsiniz.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {complaints.map((c) => {
                const statusMeta = STATUS_META[c.status] ?? STATUS_META.open;
                return (
                  <article
                    key={c.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:bg-slate-50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                            {CATEGORY_LABELS[c.category] ?? c.category}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#0b1f4d]">{c.subject}</h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="size-3" />
                        {formatDateTime(c.createdAt)}
                      </span>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                      {c.message}
                    </p>

                    {c.adminNote && (
                      <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-900">
                        <span className="font-semibold">Yönetici Notu: </span>
                        <span className="whitespace-pre-wrap">{c.adminNote}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
