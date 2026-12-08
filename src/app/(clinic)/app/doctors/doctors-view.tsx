"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from "lucide-react";

import {
  updateClinicSettingsAction,
  uploadMediaAction,
} from "@/app/(clinic)/app/actions";
import type { ClinicDoctor, ClinicSettings } from "@/modules/clinic/domain/clinic";
import {
  formatBytes,
  isBodySizeLimitError,
  MEDIA_MAX_BYTES,
  validateImageFile,
} from "@/shared/media";
import { AlertPopup } from "@/ui/alert-popup";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { PageHeaderPortal } from "../header-context-slot";

type EditableDoctor = ClinicDoctor & { _id: string };

const EMPTY_DOCTOR: ClinicDoctor = {
  name: "",
  title: "",
  subtitle: "",
  bio: "",
  photoKey: "",
  stats: [],
};

function makeLocalId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getMediaUrl(key?: string | null): string | null {
  if (!key || !key.trim()) return null;
  const trimmed = key.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const cleanKey = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
  return `/api/media/${cleanKey}`;
}

function stripDoctor(d: EditableDoctor): ClinicDoctor {
  return {
    name: d.name,
    title: d.title,
    subtitle: d.subtitle,
    bio: d.bio,
    photoKey: d.photoKey,
    stats: d.stats ?? [],
  };
}

function buildInitialDoctors(settings: ClinicSettings): EditableDoctor[] {
  const fromTeam = (settings.team ?? []).filter((d) => d.name.trim().length > 0);
  if (fromTeam.length > 0) {
    return fromTeam.map((d, idx) => ({ ...d, stats: d.stats ?? [], _id: `doc-init-${idx}` }));
  }
  if (settings.doctor?.name?.trim()) {
    return [{ ...settings.doctor, stats: settings.doctor.stats ?? [], _id: "doc-init-0" }];
  }
  return [];
}

function serializePayload(doctors: EditableDoctor[], signerTitle: string): string {
  const valid = doctors
    .map(stripDoctor)
    .filter((d) => d.name.trim().length > 0);
  return JSON.stringify({ team: valid, signerTitle: signerTitle.trim() });
}

export function DoctorsView({ initialSettings }: { initialSettings: ClinicSettings }) {
  const [doctors, setDoctors] = useState<EditableDoctor[]>(() =>
    buildInitialDoctors(initialSettings)
  );
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initial = buildInitialDoctors(initialSettings);
    return initial[0]?._id ?? null;
  });
  const [signerTitle, setSignerTitle] = useState(initialSettings.signerTitle ?? "");
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    serializePayload(buildInitialDoctors(initialSettings), initialSettings.signerTitle ?? "")
  );

  const [isPending, startTransition] = useTransition();
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  const photoInputId = useId();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Keep selectedId pointing at a valid doctor
  const selectedIndex = useMemo(() => {
    if (doctors.length === 0) return -1;
    const idx = doctors.findIndex((d) => d._id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [doctors, selectedId]);

  const selectedDoctor = selectedIndex >= 0 ? doctors[selectedIndex] : null;
  const currentSnapshot = useMemo(
    () => serializePayload(doctors, signerTitle),
    [doctors, signerTitle]
  );
  const isDirty = currentSnapshot !== savedSnapshot;

  const persistDoctors = (
    nextDoctors: EditableDoctor[],
    nextSignerTitle: string,
    successText = "Kaydedildi"
  ) => {
    const validTeam = nextDoctors
      .map(stripDoctor)
      .filter((d) => d.name.trim().length > 0);
    const primary = validTeam[0] ?? EMPTY_DOCTOR;
    const nextSnapshot = serializePayload(nextDoctors, nextSignerTitle);

    startTransition(async () => {
      const res = await updateClinicSettingsAction({
        workspaceId: initialSettings.workspaceId,
        doctor: primary,
        team: validTeam,
        signerName: primary.name,
        signerTitle: nextSignerTitle,
      });
      if (res.success) {
        setSavedSnapshot(nextSnapshot);
        setSaveStatus("success");
        setStatusMessage(successText);
        setTimeout(() => setSaveStatus("idle"), 2500);
      } else {
        setSaveStatus("error");
        setStatusMessage(res.error || "Hekim bilgileri kaydedilemedi.");
      }
    });
  };

  // Debounced auto-save when valid data changes
  useEffect(() => {
    if (!isDirty || isPending || isUploading) return;
    const timer = window.setTimeout(() => {
      persistDoctors(doctors, signerTitle);
    }, 800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSnapshot, isDirty, isPending, isUploading]);

  const handleAddDoctor = () => {
    const newDoc: EditableDoctor = {
      ...EMPTY_DOCTOR,
      _id: makeLocalId(),
    };
    setDoctors((prev) => [...prev, newDoc]);
    setSelectedId(newDoc._id);
    setSaveStatus("idle");
    window.setTimeout(() => nameInputRef.current?.focus(), 50);
  };

  const handleUpdateSelected = <K extends keyof ClinicDoctor>(
    field: K,
    value: ClinicDoctor[K]
  ) => {
    if (!selectedDoctor) return;
    const targetId = selectedDoctor._id;
    setDoctors((prev) =>
      prev.map((d) => (d._id === targetId ? { ...d, [field]: value } : d))
    );
    setSaveStatus("idle");
  };

  const handleMakePrimary = (id: string) => {
    const idx = doctors.findIndex((d) => d._id === id);
    if (idx <= 0) return;
    const target = doctors[idx]!;
    const next = [target, ...doctors.filter((d) => d._id !== id)];
    setDoctors(next);
    setSelectedId(target._id);
    persistDoctors(next, signerTitle, "Ana hekim güncellendi");
  };

  const handleDeleteDoctor = (id: string) => {
    const idx = doctors.findIndex((d) => d._id === id);
    if (idx < 0) return;
    const next = doctors.filter((d) => d._id !== id);
    setDoctors(next);
    const nextSelected = next[idx] ?? next[idx - 1] ?? null;
    setSelectedId(nextSelected?._id ?? null);
    persistDoctors(next, signerTitle, "Hekim kaldırıldı");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedDoctor) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setAlertMessage(validationError);
      setSaveStatus("error");
      setStatusMessage(validationError);
      return;
    }

    const targetId = selectedDoctor._id;
    setIsUploading(true);
    setStatusMessage("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "doctor");

    try {
      const res = await uploadMediaAction(formData);
      setIsUploading(false);

      if (res.success && res.data?.key) {
        const newKey = res.data.key;
        const next = doctors.map((d) =>
          d._id === targetId ? { ...d, photoKey: newKey } : d
        );
        setDoctors(next);
        if (next.some((d) => d.name.trim().length > 0)) {
          persistDoctors(next, signerTitle, "Fotoğraf yüklendi ve kaydedildi");
        }
      } else {
        const msg = res.error || "Fotoğraf yüklenirken bir hata oluştu.";
        setSaveStatus("error");
        setStatusMessage(msg);
        setAlertMessage(msg);
      }
    } catch (err: unknown) {
      setIsUploading(false);
      const msg = isBodySizeLimitError(err)
        ? `Dosya çok büyük. En fazla ${formatBytes(MEDIA_MAX_BYTES)} yükleyebilirsiniz.`
        : err instanceof Error
          ? err.message
          : "Fotoğraf yüklenirken bir hata oluştu.";
      setSaveStatus("error");
      setStatusMessage(msg);
      setAlertMessage(msg);
    }
  };

  const fieldCls =
    "mt-1.5 w-full rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20";
  const labelCls = "block text-xs font-semibold text-slate-500";

  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const docDict = PANEL_VIEWS_DICT[locale].doctors;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">
            {initialSettings.name?.trim() || dict.nav.clinic}
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {dict.pages.doctorsTitle}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isPending ? (
            <div className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100/80 px-3 text-xs font-semibold text-slate-500">
              <Loader2 className="size-3.5 animate-spin" />
              <span>{dict.common.saving}</span>
            </div>
          ) : saveStatus !== "idle" ? (
            <div
              className={`inline-flex h-9 max-w-[140px] items-center gap-1.5 truncate rounded-xl px-3 text-xs font-semibold sm:max-w-[260px] ${
                saveStatus === "success"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200/80"
              }`}
            >
              {saveStatus === "success" ? (
                <CheckCircle2 className="size-3.5 shrink-0" />
              ) : (
                <AlertCircle className="size-3.5 shrink-0" />
              )}
              <span className="truncate">{statusMessage}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleAddDoctor}
            aria-label={dict.pages.addDoctor}
            title={dict.pages.addDoctor}
            className="tp-btn tp-btn-primary inline-flex size-10 cursor-pointer items-center justify-center rounded-xl bg-[#0b1f4d] text-xs font-semibold text-white shadow-md shadow-[#0b1f4d]/20 sm:h-10 sm:w-auto sm:gap-2 sm:px-4"
          >
            <Plus className="size-5 sm:size-4" />
            <span className="hidden sm:inline">{dict.pages.addDoctor}</span>
          </button>
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">
        {doctors.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 ring-1 ring-slate-900/[0.05]">
              <Users className="size-8" strokeWidth={1.6} />
            </div>
            <h2 className="mt-5 text-lg font-bold text-[#0b1f4d]">
              {docDict.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
              {docDict.emptyDesc}
            </p>
            <button
              type="button"
              onClick={handleAddDoctor}
              className="tp-btn tp-btn-primary mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-5 text-sm font-semibold text-white shadow-md shadow-[#0b1f4d]/20"
            >
              <Plus className="size-4" />
              {docDict.addNewDoctor}
            </button>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)]">
            {/* Sol liste: Hekimler */}
            <aside className="flex flex-col border-b border-slate-100 bg-slate-50/40 px-4 py-3 lg:min-h-0 lg:border-b-0 lg:border-e lg:p-5">
              <div className="mb-2 flex items-center justify-between px-0.5 lg:mb-3 lg:px-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {docDict.listHeader} ({doctors.length})
                </p>
              </div>

              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-1 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:pb-0">
                {doctors.map((doc, idx) => {
                  const active = selectedDoctor?._id === doc._id;
                  const photoUrl = getMediaUrl(doc.photoKey);
                  return (
                    <button
                      key={doc._id}
                      type="button"
                      onClick={() => setSelectedId(doc._id)}
                      className={`group flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-3.5 py-2 text-left transition lg:w-full lg:gap-3 lg:p-3 ${
                        active
                          ? "bg-[#0b1f4d] text-white shadow-[0_10px_24px_-14px_rgba(11,31,77,0.55)]"
                          : "bg-white text-[#0b1f4d] ring-1 ring-slate-900/[0.06] hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`hidden size-11 shrink-0 items-center justify-center overflow-hidden rounded-full lg:flex ${
                          active
                            ? "bg-white/15 ring-1 ring-white/20"
                            : "bg-slate-100 ring-1 ring-slate-900/[0.05]"
                        }`}
                      >
                        {photoUrl && !failedPhotos[photoUrl] ? (
                          <img
                            src={photoUrl}
                            alt={doc.name || "Hekim"}
                            onError={() =>
                              setFailedPhotos((prev) => ({ ...prev, [photoUrl]: true }))
                            }
                            className="size-full object-cover"
                          />
                        ) : (
                          <UserCheck
                            className={`size-5 ${active ? "text-white/75" : "text-slate-400"}`}
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="max-w-[130px] truncate text-xs font-semibold sm:text-sm lg:max-w-none">
                            {doc.name.trim() || "Yeni Hekim"}
                          </span>
                          {idx === 0 ? (
                            <span
                              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                active
                                  ? "bg-white/15 text-white"
                                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70"
                              }`}
                            >
                              {docDict.primaryBadgeShort}
                            </span>
                          ) : null}
                        </div>
                        <p
                          className={`mt-0.5 hidden truncate text-xs lg:block ${
                            active ? "text-white/70" : "text-slate-400"
                          }`}
                        >
                          {doc.title.trim() || "—"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddDoctor}
                className="mt-3 hidden w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#0b1f4d]/40 hover:bg-white hover:text-[#0b1f4d] lg:inline-flex"
              >
                <Plus className="size-3.5" />
                {docDict.addNewDoctor}
              </button>
            </aside>

            {/* Sağ detay: Seçili hekimin ayrı bilgileri */}
            {selectedDoctor ? (
              <div
                key={selectedDoctor._id}
                className="tp-panel-enter flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
              >
                <div className="mx-auto w-full max-w-3xl space-y-6">
                  {/* Üst aksiyon satırı */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-wrap sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="truncate text-lg font-bold text-[#0b1f4d]">
                          {selectedDoctor.name.trim() || docDict.addNewDoctor}
                        </h2>
                        {selectedIndex === 0 ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/70">
                            <Star className="size-3 fill-amber-500 text-amber-500" />
                            {docDict.primaryBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 hidden text-xs text-slate-400 sm:block">
                        {selectedIndex === 0 ? docDict.primaryDesc : dict.pages.doctorsSubtitle}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {selectedIndex > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleMakePrimary(selectedDoctor._id)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80 transition hover:bg-amber-100/70 sm:px-3 sm:py-2"
                        >
                          <Star className="size-3.5 shrink-0" />
                          {docDict.setAsPrimary}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleDeleteDoctor(selectedDoctor._id)}
                        className="hidden cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200/70 transition hover:bg-rose-100/70 sm:inline-flex"
                      >
                        <Trash2 className="size-3.5 shrink-0" />
                        {docDict.deleteDoctor}
                      </button>
                    </div>
                  </div>

                  {/* Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      persistDoctors(doctors, signerTitle);
                    }}
                    className="grid grid-cols-1 gap-5 md:grid-cols-2"
                  >
                    <div>
                      <label className={labelCls}>{docDict.nameLabel} *</label>
                      <input
                        ref={nameInputRef}
                        type="text"
                        required
                        value={selectedDoctor.name}
                        onChange={(e) => handleUpdateSelected("name", e.target.value)}
                        placeholder="Dr. …"
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{docDict.titleLabel}</label>
                      <input
                        type="text"
                        value={selectedDoctor.title}
                        onChange={(e) => handleUpdateSelected("title", e.target.value)}
                        placeholder={docDict.titleLabel}
                        className={fieldCls}
                      />
                    </div>
                    <div className={selectedIndex === 0 ? "" : "md:col-span-2"}>
                      <label className={labelCls}>{docDict.subtitleLabel}</label>
                      <input
                        type="text"
                        value={selectedDoctor.subtitle}
                        onChange={(e) => handleUpdateSelected("subtitle", e.target.value)}
                        placeholder={docDict.subtitleLabel}
                        className={fieldCls}
                      />
                    </div>
                    {selectedIndex === 0 ? (
                      <div>
                        <label className={labelCls}>{docDict.signerTitleLabel}</label>
                        <input
                          type="text"
                          value={signerTitle}
                          onChange={(e) => {
                            setSignerTitle(e.target.value);
                            setSaveStatus("idle");
                          }}
                          placeholder={docDict.signerTitleLabel}
                          className={fieldCls}
                        />
                      </div>
                    ) : null}
                    <div className="md:col-span-2">
                      <label className={labelCls}>{docDict.bioLabel}</label>
                      <textarea
                        rows={4}
                        value={selectedDoctor.bio}
                        onChange={(e) => handleUpdateSelected("bio", e.target.value)}
                        placeholder={docDict.bioLabel}
                        className={`${fieldCls} min-h-[120px] resize-y`}
                      />
                    </div>

                    {/* Portre fotoğrafı */}
                    <div className="md:col-span-2 flex flex-col items-center gap-4 rounded-[1.75rem] bg-slate-50/70 p-5 ring-1 ring-slate-900/[0.04] sm:flex-row">
                      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-slate-900/[0.06]">
                        {selectedDoctor.photoKey &&
                        !failedPhotos[getMediaUrl(selectedDoctor.photoKey)!] ? (
                          <img
                            src={getMediaUrl(selectedDoctor.photoKey)!}
                            alt={selectedDoctor.name || docDict.nameLabel}
                            onError={() => {
                              const url = getMediaUrl(selectedDoctor.photoKey);
                              if (url) {
                                setFailedPhotos((prev) => ({ ...prev, [url]: true }));
                              }
                            }}
                            className="size-full object-cover"
                          />
                        ) : (
                          <UserCheck className="size-7 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-center sm:text-start">
                        <p className="text-sm font-semibold text-[#0b1f4d]">
                          {docDict.portraitTitle}
                        </p>
                        <p className="hidden text-xs text-slate-400 sm:block">
                          {docDict.portraitDesc}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id={photoInputId}
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <label
                          htmlFor={photoInputId}
                          className="tp-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1f4d] ring-1 ring-slate-900/[0.06]"
                        >
                          {isUploading ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Upload className="size-3.5" />
                          )}
                          {selectedDoctor.photoKey ? docDict.changePhoto : docDict.uploadPhoto}
                        </label>
                        {selectedDoctor.photoKey ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateSelected("photoKey", "")}
                            className="tp-icon-btn inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-rose-500 ring-1 ring-rose-100 hover:bg-rose-50"
                            title="Fotoğrafı kaldır"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </form>

                  {!selectedDoctor.name.trim() ? (
                    <p className="text-xs text-amber-600">
                      {locale === "ru"
                        ? "Введите хотя бы имя врача для сохранения."
                        : locale === "en"
                          ? "Enter at least the clinician's name to save."
                          : locale === "ar"
                            ? "أدخل اسم الطبيب على الأقل للحفظ."
                            : "Bu hekimin kaydedilmesi için en azından hekim adını girin."}
                    </p>
                  ) : null}

                  <div className="border-t border-slate-100 pt-4 sm:hidden">
                    <button
                      type="button"
                      onClick={() => handleDeleteDoctor(selectedDoctor._id)}
                      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 text-xs font-bold text-rose-700 ring-1 ring-rose-200/70 transition hover:bg-rose-100/70"
                    >
                      <Trash2 className="size-4 shrink-0" />
                      {locale === "ru" ? "Удалить врача" : locale === "en" ? "Delete Clinician" : locale === "ar" ? "حذف الطبيب" : "Hekimi Sil"}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>

      <AlertPopup
        open={Boolean(alertMessage)}
        title="Dosya yüklenemedi"
        message={alertMessage ?? ""}
        onClose={() => setAlertMessage(null)}
      />
    </div>
  );
}
