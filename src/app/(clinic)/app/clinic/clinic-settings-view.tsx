"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useId, useState, useTransition } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  FileCheck2,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Trash2,
  Upload,
} from "lucide-react";

import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { PANEL_VIEWS_DICT } from "@/ui/i18n/dictionaries/panel-views";
import { useUiLocale } from "@/ui/i18n/locale-provider";
import { PageHeaderPortal } from "../header-context-slot";

import {
  updateClinicSettingsAction,
  uploadMediaAction,
} from "@/app/(clinic)/app/actions";
import type { ClinicSettings } from "@/modules/clinic/domain/clinic";
import {
  formatBytes,
  isBodySizeLimitError,
  MEDIA_MAX_BYTES,
  validateImageFile,
} from "@/shared/media";
import { AlertPopup } from "@/ui/alert-popup";
import { normalizeTemplateId } from "@/ui/pdf-templates";
import { TemplatePanel } from "../template/template-view";

interface ClinicSettingsViewProps {
  initialSettings: ClinicSettings;
  initialTab?: TabType;
  userEmail?: string;
}

type TabType = "general" | "media" | "template";

function isDeepEqual(obj1: unknown, obj2: unknown): boolean {
  if (obj1 === obj2) return true;
  if (
    typeof obj1 !== "object" ||
    obj1 === null ||
    typeof obj2 !== "object" ||
    obj2 === null
  ) {
    return false;
  }
  const keys1 = Object.keys(obj1) as (keyof typeof obj1)[];
  const keys2 = Object.keys(obj2) as (keyof typeof obj2)[];
  if (keys1.length !== keys2.length) return false;
  for (const key of keys1) {
    if (!Object.prototype.hasOwnProperty.call(obj2, key)) return false;
    if (
      !isDeepEqual(
        (obj1 as Record<string, unknown>)[key as string],
        (obj2 as Record<string, unknown>)[key as string]
      )
    ) {
      return false;
    }
  }
  return true;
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

export function ClinicSettingsView({
  initialSettings,
  initialTab = "general",
  userEmail = "",
}: ClinicSettingsViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>(() =>
    initialTab && ["general", "media", "template"].includes(initialTab)
      ? initialTab
      : "general"
  );

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.toString());
  };

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (!sp.get("tab")) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", activeTab);
      window.history.replaceState(null, "", url.toString());
    }

    const onPopState = () => {
      const next = new URLSearchParams(window.location.search).get("tab") as TabType | null;
      if (next && ["general", "media", "template"].includes(next)) {
        setActiveTab(next);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [settings, setSettings] = useState<ClinicSettings>(() => ({
    ...initialSettings,
    templateId: normalizeTemplateId(initialSettings.templateId),
    showMotifs: initialSettings.showMotifs !== false,
  }));
  const [savedSettings, setSavedSettings] = useState<ClinicSettings>(() => ({
    ...initialSettings,
    templateId: normalizeTemplateId(initialSettings.templateId),
    showMotifs: initialSettings.showMotifs !== false,
  }));
  const [isPending, startTransition] = useTransition();
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [uploadingKind, setUploadingKind] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [brokenMediaKeys, setBrokenMediaKeys] = useState<Record<string, boolean>>({});

  const isDirty = !isDeepEqual(settings, savedSettings);

  const logoInputId = useId();
  const coverInputId = useId();
  const coordinatorInputId = useId();
  const aboutInputId = useId();
  const smileResultInputId = useId();
  const labInputId = useId();
  const awardInputId = useId();
  const hotelInputId = useId();

  const handleFieldChange = <K extends keyof ClinicSettings>(
    field: K,
    val: ClinicSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [field]: val }));
    setSaveStatus("idle");
  };

  // Save Settings Action (called by auto-save debounce or Enter submit)
  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isDirty || isPending) return;
    setStatusMessage("");
    const payload = settings;

    startTransition(async () => {
      const res = await updateClinicSettingsAction(payload);
      if (res.success && res.data) {
        setSavedSettings(payload);
        setSaveStatus("success");
        setStatusMessage("Kaydedildi");
        setTimeout(() => setSaveStatus("idle"), 2500);
      } else {
        setSaveStatus("error");
        setStatusMessage(res.error || "Ayarlar kaydedilirken bir hata oluştu.");
      }
    });
  };

  // Debounced auto-save for clinic settings
  useEffect(() => {
    if (!isDirty || isPending || uploadingKind) return;
    const timer = window.setTimeout(() => {
      handleSave();
    }, 800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, isDirty, isPending, uploadingKind]);

  // Image File Upload Helper
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind:
      | "logo"
      | "cover"
      | "coordinator"
      | "about"
      | "smileResult"
      | "lab"
      | "award"
      | "hotel"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setAlertMessage(validationError);
      setSaveStatus("error");
      setStatusMessage(validationError);
      return;
    }

    setUploadingKind(kind);
    setStatusMessage("");

    const uploadKind =
      kind === "award"
        ? "other"
        : kind === "coordinator"
          ? "team"
          : kind === "smileResult"
            ? "after"
            : kind;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", uploadKind);

    try {
      const res = await uploadMediaAction(formData);
      setUploadingKind(null);

      if (res.success && res.data?.key) {
        const newKey = res.data.key;
        const updated: ClinicSettings = {
          ...settings,
          ...(kind === "logo" && { logoKey: newKey }),
          ...(kind === "cover" && { coverKey: newKey }),
          ...(kind === "coordinator" && { coordinatorKey: newKey }),
          ...(kind === "about" && { aboutKey: newKey }),
          ...(kind === "smileResult" && { smileResultKey: newKey }),
          ...(kind === "lab" && {
            lab: {
              title: settings.lab?.title ?? "",
              text: settings.lab?.text ?? "",
              stats: settings.lab?.stats ?? [],
              imageKey: newKey,
            },
          }),
          ...(kind === "award" && {
            awards: {
              text: settings.awards?.text ?? "",
              badgeKeys: [
                newKey,
                ...(settings.awards?.badgeKeys?.slice(1) ?? []),
              ],
            },
          }),
          ...(kind === "hotel" && {
            hotel: {
              name: settings.hotel?.name ?? "",
              text: settings.hotel?.text ?? "",
              imageKey: newKey,
            },
          }),
        };
        setSettings(updated);

        const saveRes = await updateClinicSettingsAction(updated);
        const kindLabel =
          kind === "logo"
            ? "Logo"
            : kind === "cover"
              ? "Kapak fotoğrafı"
              : kind === "coordinator"
                ? "Hasta koordinatörü fotoğrafı"
                : kind === "about"
                  ? "Klinik tanıtım görseli"
                  : kind === "smileResult"
                    ? "Tedavi sonucu görseli"
                    : kind === "lab"
                      ? "Laboratuvar fotoğrafı"
                      : kind === "award"
                        ? "Ödül / sertifika görseli"
                        : "Otel fotoğrafı";

        if (saveRes.success && saveRes.data) {
          setSettings(saveRes.data);
          setSavedSettings(saveRes.data);
          setSaveStatus("success");
          setStatusMessage(`${kindLabel} başarıyla yüklendi ve kaydedildi.`);
        } else {
          setSaveStatus("success");
          setStatusMessage(
            `${kindLabel} yüklendi. Değişikliği onaylamak için lütfen "Kaydet" butonuna tıklayın.`
          );
        }
        setTimeout(() => setSaveStatus("idle"), 4000);
      } else {
        const msg = res.error || "Dosya yüklenirken bir hata oluştu.";
        setSaveStatus("error");
        setStatusMessage(msg);
        setAlertMessage(msg);
      }
    } catch (err: unknown) {
      setUploadingKind(null);
      const msg = isBodySizeLimitError(err)
        ? `Dosya çok büyük. En fazla ${formatBytes(MEDIA_MAX_BYTES)} yükleyebilirsiniz.`
        : err instanceof Error
          ? err.message
          : "Dosya yüklenirken bir hata oluştu.";
      setSaveStatus("error");
      setStatusMessage(msg);
      setAlertMessage(msg);
    }
  };

  const STEPS: { id: TabType; label: string; icon: typeof Building2 }[] = [
    { id: "general", label: "Profil", icon: Building2 },
    { id: "template", label: "Şablon", icon: FileCheck2 },
    { id: "media", label: "Medya", icon: ImageIcon },
  ];
  const stepIndex = Math.max(0, STEPS.findIndex((s) => s.id === activeTab));

  const fieldCls =
    "mt-1.5 w-full rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm text-[#0b1f4d] placeholder:text-slate-400 outline-hidden ring-1 ring-slate-900/[0.05] transition focus:bg-white focus:ring-[#0b1f4d]/20";
  const labelCls = "block text-xs font-semibold text-slate-500";
  const softCard =
    "rounded-[1.75rem] bg-slate-50/70 p-4 ring-1 ring-slate-900/[0.04] sm:p-6";

  const { locale } = useUiLocale();
  const dict = PANEL_DICT[locale];
  const clinicDict = PANEL_VIEWS_DICT[locale].clinic;
  const stepLabel = (id: string) =>
    id === "general"
      ? clinicDict.stepProfile
      : id === "template"
        ? clinicDict.stepTemplate
        : clinicDict.stepMedia;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12.5rem)] w-full max-w-[1500px] flex-col pb-4 lg:h-[calc(100dvh-8.5rem)] lg:min-h-[480px]">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">
            {dict.pages.clinicTitle}
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {settings.name?.trim() || dict.pages.clinicTitle}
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
              className={`inline-flex h-9 max-w-[150px] items-center gap-1.5 truncate rounded-xl px-3 text-xs font-semibold sm:max-w-[260px] ${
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
        </div>
      </PageHeaderPortal>

      <section className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:rounded-[2.25rem] lg:min-h-0">

        {/* Stepped tabs */}
        <div className="relative px-4 pt-3 sm:px-8 sm:pt-4">
          <div className="mb-3 h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0b1f4d] transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            />
          </div>
          <div
            role="tablist"
            aria-label="Klinik profil adımları"
            className="no-scrollbar flex gap-1 overflow-x-auto pb-1"
          >
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const active = activeTab === step.id;
              const done = i < stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabChange(step.id)}
                  className={`tp-tab group inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-semibold sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-sm ${active
                    ? "bg-[#0b1f4d] text-white shadow-[0_10px_28px_-14px_rgba(11,31,77,0.45)]"
                    : done
                      ? "bg-slate-50 text-[#0b1f4d] ring-1 ring-slate-900/[0.04]"
                      : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                    }`}
                >
                  <span
                    className={`hidden size-7 items-center justify-center rounded-xl text-xs font-bold tabular-nums sm:flex ${active
                      ? "bg-white/15 text-white"
                      : done
                        ? "bg-[#0b1f4d]/10 text-[#0b1f4d]"
                        : "bg-slate-100 text-slate-400"
                      }`}
                  >
                    {done && !active ? (
                      <Check className="size-3.5" strokeWidth={2.6} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <Icon className="size-4 opacity-80" strokeWidth={1.9} />
                  <span>{stepLabel(step.id)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative mt-3 h-px bg-slate-100" />

        {/* Panel */}
        <div
          key={activeTab}
          className="tp-panel-enter flex min-h-0 flex-1 flex-col overflow-x-clip overflow-y-auto px-4 py-4 sm:px-8 sm:py-6 lg:py-5"
        >
          {/* 1. PROFİL */}
          {activeTab === "general" && (
            <form
              onSubmit={handleSave}
              className="tp-stagger mx-auto grid w-full max-w-4xl grid-cols-1 gap-5 md:grid-cols-2"
            >
              <div>
                <label className={labelCls}>{clinicDict.clinicName} *</label>
                <input
                  type="text"
                  required
                  value={settings.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  placeholder="DentArt"
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>{clinicDict.slogan}</label>
                <input
                  type="text"
                  value={settings.slogan}
                  onChange={(e) => handleFieldChange("slogan", e.target.value)}
                  placeholder={clinicDict.slogan}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5" /> {clinicDict.phone}
                  </span>
                </label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  placeholder="+90 …"
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5" /> {clinicDict.email}
                  </span>
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  placeholder="info@clinic.com"
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>{clinicDict.website}</label>
                <input
                  type="url"
                  value={settings.website}
                  onChange={(e) => handleFieldChange("website", e.target.value)}
                  placeholder="https://"
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>{clinicDict.hours}</label>
                <input
                  type="text"
                  value={settings.hours}
                  onChange={(e) => handleFieldChange("hours", e.target.value)}
                  placeholder="09:00–18:00"
                  className={fieldCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5" /> {clinicDict.address}
                  </span>
                </label>
                <textarea
                  rows={3}
                  value={settings.address}
                  onChange={(e) => handleFieldChange("address", e.target.value)}
                  placeholder={clinicDict.address}
                  className={`${fieldCls} min-h-[88px] resize-y`}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>{clinicDict.mapUrl}</label>
                <input
                  type="url"
                  value={settings.mapUrl}
                  onChange={(e) => handleFieldChange("mapUrl", e.target.value)}
                  placeholder="Google Maps URL"
                  className={fieldCls}
                />
              </div>
            </form>
          )}

          {/* 2. MEDYA */}
          {activeTab === "media" && (() => {
            const mediaCopy = {
              tr: {
                visibilityPrefix: "PDF Görünürlük Bilgisi:",
                visibilityBody: "Laboratuvar, Ödül & Sertifika ve Otel & Konaklama bölümleri yalnızca fotoğraf yüklendiğinde PDF sunumuna dahil edilir; fotoğraf yüklenmeyen bölümler PDF'te gösterilmez.",
                logo: ["Logo", "Kapak ve sayfa altlıkları"],
                cover: ["Kapak", "1. Sayfa · PDF Kapak"],
                coordinator: ["Hasta Koordinatörü", "3. Sayfa · Karşılama & Koordinatör"],
                about: ["Klinik Tanıtım", "4. Sayfa · Kliniğimiz"],
                smileResult: ["Tedavi Sonucu", "17. Sayfa · Gülüş Örneği"],
                lab: ["Laboratuvar", "18. Sayfa · Yüklenmezse PDF'te gizlenir"],
                award: ["Ödül & Sertifika", "21. Sayfa · Yüklenmezse PDF'te gizlenir"],
                hotel: ["Otel & Konaklama", "22. Sayfa · Yüklenmezse PDF'te gizlenir"],
                notFound: "Bulunamadı",
                ready: "Hazır",
                brokenHint: "Görsel depoda bulunamadı, tekrar yükleyin",
                replace: "Değiştir",
                upload: "Yükle",
                remove: "Kaldır",
              },
              en: {
                visibilityPrefix: "PDF Visibility Info:",
                visibilityBody: "Laboratory, Awards & Certificates, and Hotel & Stay sections are only included in the PDF when a photo is uploaded; sections without photos are hidden.",
                logo: ["Logo", "Cover and page footers"],
                cover: ["Cover", "Page 1 · PDF Cover"],
                coordinator: ["Patient Coordinator", "Page 3 · Welcome & Coordinator"],
                about: ["Clinic Intro", "Page 4 · About Clinic"],
                smileResult: ["Treatment Result", "Page 17 · Smile Example"],
                lab: ["Laboratory", "Page 18 · Hidden in PDF if empty"],
                award: ["Awards & Certificates", "Page 21 · Hidden in PDF if empty"],
                hotel: ["Hotel & Stay", "Page 22 · Hidden in PDF if empty"],
                notFound: "Not Found",
                ready: "Ready",
                brokenHint: "Image not found in storage, please re-upload",
                replace: "Replace",
                upload: "Upload",
                remove: "Remove",
              },
              ru: {
                visibilityPrefix: "Видимость в PDF:",
                visibilityBody: "Разделы «Лаборатория», «Награды и сертификаты» и «Отель и проживание» включаются в PDF только при наличии загруженного фото; пустые разделы скрываются.",
                logo: ["Логотип", "Обложка и колонтитулы"],
                cover: ["Обложка", "Стр. 1 · Обложка PDF"],
                coordinator: ["Координатор пациентов", "Стр. 3 · Приветствие и координатор"],
                about: ["О клинике", "Стр. 4 · Презентация клиники"],
                smileResult: ["Результат лечения", "Стр. 17 · Пример улыбки"],
                lab: ["Лаборатория", "Стр. 18 · Скрыт в PDF без фото"],
                award: ["Награды и сертификаты", "Стр. 21 · Скрыт в PDF без фото"],
                hotel: ["Отель и проживание", "Стр. 22 · Скрыт в PDF без фото"],
                notFound: "Не найдено",
                ready: "Готово",
                brokenHint: "Изображение не найдено в хранилище, загрузите повторно",
                replace: "Заменить",
                upload: "Загрузить",
                remove: "Удалить",
              },
              ar: {
                visibilityPrefix: "معلومة العرض في PDF:",
                visibilityBody: "تُعرض أقسام المختبر والجوائز والشهادات والفندق والإقامة في ملف PDF فقط عند رفع صورة لها؛ وتُخفى الأقسام بدون صور.",
                logo: ["الشعار", "الغلاف وتذييل الصفحات"],
                cover: ["الغلاف", "صفحة 1 · غلاف PDF"],
                coordinator: ["منسق المرضى", "صفحة 3 · الترحيب والمنسق"],
                about: ["التعريف بالعيادة", "صفحة 4 · عن العيادة"],
                smileResult: ["نتيجة العلاج", "صفحة 17 · نموذج الابتسامة"],
                lab: ["المختبر", "صفحة 18 · يُخفى في PDF بدون صورة"],
                award: ["الجوائز والشهادات", "صفحة 21 · يُخفى في PDF بدون صورة"],
                hotel: ["الفندق والإقامة", "صفحة 22 · يُخفى في PDF بدون صورة"],
                notFound: "غير موجود",
                ready: "جاهز",
                brokenHint: "الصورة غير موجودة في التخزين، يرجى إعادة الرفع",
                replace: "تغيير",
                upload: "رفع",
                remove: "حذف",
              },
            }[locale];
            return (
            <div className="mx-auto w-full max-w-6xl space-y-4">
              <div className="block rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:flex sm:items-start sm:gap-2.5">
                <AlertCircle className="mt-0.5 hidden size-4 shrink-0 text-[#0b1f4d] sm:block" />
                <span>
                  <AlertCircle className="-mt-0.5 mr-1.5 inline-block size-4 text-[#0b1f4d] sm:hidden" />
                  <strong className="font-semibold text-[#0b1f4d]">{mediaCopy.visibilityPrefix}</strong>{" "}
                  {mediaCopy.visibilityBody}
                </span>
              </div>

              <div className="tp-stagger grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  {
                    kind: "logo" as const,
                    title: mediaCopy.logo[0],
                    subtitle: mediaCopy.logo[1],
                    key: settings.logoKey,
                    inputId: logoInputId,
                    clear: () => handleFieldChange("logoKey", ""),
                    fit: "object-contain p-3",
                  },
                  {
                    kind: "cover" as const,
                    title: mediaCopy.cover[0],
                    subtitle: mediaCopy.cover[1],
                    key: settings.coverKey,
                    inputId: coverInputId,
                    clear: () => handleFieldChange("coverKey", ""),
                    fit: "object-cover",
                  },
                  {
                    kind: "coordinator" as const,
                    title: mediaCopy.coordinator[0],
                    subtitle: mediaCopy.coordinator[1],
                    key: settings.coordinatorKey || "",
                    inputId: coordinatorInputId,
                    clear: () => handleFieldChange("coordinatorKey", ""),
                    fit: "object-cover object-top",
                  },
                  {
                    kind: "about" as const,
                    title: mediaCopy.about[0],
                    subtitle: mediaCopy.about[1],
                    key: settings.aboutKey,
                    inputId: aboutInputId,
                    clear: () => handleFieldChange("aboutKey", ""),
                    fit: "object-cover",
                  },
                  {
                    kind: "smileResult" as const,
                    title: mediaCopy.smileResult[0],
                    subtitle: mediaCopy.smileResult[1],
                    key: settings.smileResultKey || "",
                    inputId: smileResultInputId,
                    clear: () => handleFieldChange("smileResultKey", ""),
                    fit: "object-cover object-top",
                  },
                  {
                    kind: "lab" as const,
                    title: mediaCopy.lab[0],
                    subtitle: mediaCopy.lab[1],
                    key: settings.lab?.imageKey || "",
                    inputId: labInputId,
                    clear: () =>
                      handleFieldChange("lab", {
                        title: settings.lab?.title ?? "",
                        text: settings.lab?.text ?? "",
                        stats: settings.lab?.stats ?? [],
                        imageKey: "",
                      }),
                    fit: "object-cover",
                  },
                  {
                    kind: "award" as const,
                    title: mediaCopy.award[0],
                    subtitle: mediaCopy.award[1],
                    key: settings.awards?.badgeKeys?.[0] || "",
                    inputId: awardInputId,
                    clear: () =>
                      handleFieldChange("awards", {
                        text: settings.awards?.text ?? "",
                        badgeKeys: settings.awards?.badgeKeys?.slice(1) ?? [],
                      }),
                    fit: "object-cover",
                  },
                  {
                    kind: "hotel" as const,
                    title: mediaCopy.hotel[0],
                    subtitle: mediaCopy.hotel[1],
                    key: settings.hotel?.imageKey || "",
                    inputId: hotelInputId,
                    clear: () =>
                      handleFieldChange("hotel", {
                        name: settings.hotel?.name ?? "",
                        text: settings.hotel?.text ?? "",
                        imageKey: "",
                      }),
                    fit: "object-cover",
                  },
                ] as const
              ).map((item) => {
                const isBroken = Boolean(item.key && brokenMediaKeys[item.key]);
                return (
                <div key={item.kind} className={`${softCard} flex flex-col`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#0b1f4d]">{item.title}</h3>
                      <p className="text-[11px] text-slate-400">{item.subtitle}</p>
                    </div>
                    {item.key ? (
                      isBroken ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          <AlertCircle className="size-3" /> {mediaCopy.notFound}
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <Check className="size-3" /> {mediaCopy.ready}
                        </span>
                      )
                    ) : null}
                  </div>
                  <div className="mt-3 flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/[0.05]">
                    {item.key && !isBroken ? (
                      <img
                        src={getMediaUrl(item.key)!}
                        alt={item.title}
                        onError={() =>
                          setBrokenMediaKeys((prev) =>
                            prev[item.key] ? prev : { ...prev, [item.key]: true }
                          )
                        }
                        className={`size-full ${item.fit}`}
                      />
                    ) : isBroken ? (
                      <div className="flex flex-col items-center gap-1.5 px-4 text-center">
                        <ImageIcon className="size-7 text-amber-400" strokeWidth={1.6} />
                        <span className="text-[11px] font-medium text-slate-500">
                          {mediaCopy.brokenHint}
                        </span>
                      </div>
                    ) : (
                      <ImageIcon className="size-8 text-slate-300" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <input
                      id={item.inputId}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, item.kind)}
                      className="hidden"
                    />
                    <label
                      htmlFor={item.inputId}
                      className="tp-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-[#0b1f4d] ring-1 ring-slate-900/[0.06]"
                    >
                      {uploadingKind === item.kind ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Upload className="size-3.5" />
                      )}
                      {item.key ? mediaCopy.replace : mediaCopy.upload}
                    </label>
                    {item.key ? (
                      <button
                        type="button"
                        onClick={item.clear}
                        className="tp-icon-btn inline-flex size-10 items-center justify-center rounded-xl text-rose-500 ring-1 ring-rose-100 hover:bg-rose-50"
                        title={mediaCopy.remove}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
                );
              })}
              </div>
            </div>
            );
          })()}

          {/* 3. ŞABLON */}
          {activeTab === "template" && (
            <TemplatePanel
              settings={settings}
              onFieldChange={handleFieldChange}
              userEmail={userEmail}
            />
          )}
        </div>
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
