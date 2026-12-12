"use client";

import React, { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { STUDIO_UI_DICT } from "@/ui/i18n/dictionaries/studio-ui";
import { localizeDefaultVisitTitle, localizeTreatmentName } from "@/ui/i18n/dictionaries/treatments";
import { localeToIntl, useUiLocale } from "@/ui/i18n/locale-provider";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Coins,
  Copy,
  Crown,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  Layers,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24h.02zm-3.6 3.82c-.2 0-.43.08-.66.33-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.16 1.72 2.69 4.23 3.73.6.25 1.07.4 1.43.51.6.19 1.15.16 1.58.1.48-.07 1.48-.6 1.69-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28s-1.48-.73-1.71-.81c-.23-.08-.4-.12-.57.12-.17.25-.66.81-.81.98-.15.17-.3.19-.55.07-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.48-1.39-1.73-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.57-1.37-.78-1.87-.2-.5-.41-.43-.57-.44-.15-.01-.32-.01-.49-.01z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}
import { CONDITION_CONFIG } from "./diagnosis-module";
import type {
  ClinicBrandInfo,
  PatientInfo,
  PlanDiscount,
  StudioPlanItem,
  StudioVisit,
  ToothCondition,
} from "./types";
import type { ClinicDoctor, ClinicSettings } from "@/modules/clinic/domain/clinic";
import {
  A4Document,
  exportPlanElementToPdf,
  normalizeTemplateId,
  resolveBookletConfig,
  resolvePdfDoctors,
  TEMPLATE_META,
  type TemplateId,
  type PaletteKey,
  type TreatmentItem,
  type PdfPlanData,
  type PdfToothCondition,
  type ToothFinding,
  type PlanVisit,
} from "@/ui/pdf-templates";
import {
  createShareLinkAction,
  generatePdfAction,
  getPlanAnalyticsAction,
  listShareLinksAction,
  readyPlanAction,
  revokeShareLinkAction,
} from "@/app/(clinic)/app/plans/actions";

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

interface OverviewModuleProps {
  patient: PatientInfo;
  clinic: ClinicBrandInfo;
  items: StudioPlanItem[];
  visits: StudioVisit[];
  conditions?: Record<string, ToothCondition>;
  discounts?: PlanDiscount[];
  generalDiagnoses?: string[];
  xrayUrl?: string | null;
  currency?: "EUR" | "USD" | "TRY";
  planId?: string;
  planTitle?: string;
  planStatus?: string;
  isLocked?: boolean;
  pdfQuotaChargedAt?: string;
  freeEditsUsed?: number;
  onLockReady?: () => Promise<void> | void;
  onPatientDobChange?: (dob: string) => void;
  clinicSettings?: ClinicSettings;
  selectedDoctors?: ClinicDoctor[];
  allowsWebPresentation?: boolean;
}

export function OverviewModule({
  patient,
  clinic,
  items,
  visits,
  conditions = {},
  discounts = [],
  generalDiagnoses = [],
  xrayUrl,
  currency = "EUR",
  planId,
  planTitle,
  planStatus,
  isLocked: isLockedProp,
  pdfQuotaChargedAt,
  freeEditsUsed = 0,
  onLockReady,
  clinicSettings,
  selectedDoctors,
  allowsWebPresentation = false,
}: OverviewModuleProps) {
  const router = useRouter();
  const { locale: uiLocale } = useUiLocale();
  const presCopy = STUDIO_UI_DICT[uiLocale].presentation;
  const intlUiLocale = localeToIntl(uiLocale);
  const isInitiallyLocked = Boolean(
    isLockedProp ?? (planStatus && planStatus.toLowerCase() !== "draft")
  );
  const [isLocked, setIsLocked] = useState(isInitiallyLocked);
  const [showConfirmLock, setShowConfirmLock] = useState(false);
  const [isLocking, setIsLocking] = useState(false);

  useEffect(() => {
    if (isLockedProp !== undefined) {
      setIsLocked(isLockedProp);
    } else if (planStatus) {
      setIsLocked(planStatus.toLowerCase() !== "draft");
    }
  }, [isLockedProp, planStatus]);
  const [isCopied, setIsCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showQrInline, setShowQrInline] = useState(true);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Phone preview mode: "pdf" (PDF Sunumu) or "web" (İnteraktif Web Sunumu)
  const [previewMode, setPreviewMode] = useState<"pdf" | "web">("pdf");
  const [pdfKey, setPdfKey] = useState(0);
  const [webFrameLoaded, setWebFrameLoaded] = useState(false);

  // Web Presentation Link & Analytics State
  const [isPending, startTransition] = useTransition();
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [activeLink, setActiveLink] = useState<any | null>(null);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // PDF Generation State
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccessMsg, setPdfSuccessMsg] = useState<string | null>(null);

  const pdfPrintRef = useRef<HTMLDivElement>(null);
  const [activeTemplateId, setActiveTemplateId] = useState<TemplateId>(() => {
    return normalizeTemplateId(
      (clinicSettings as any)?.template_id || clinicSettings?.templateId
    );
  });

  useEffect(() => {
    const incoming = (clinicSettings as any)?.template_id || clinicSettings?.templateId;
    if (incoming) {
      setActiveTemplateId(normalizeTemplateId(incoming));
    }
  }, [clinicSettings]);

  useEffect(() => {
    const nextTpl = (clinicSettings as any)?.template_id || clinicSettings?.templateId;
    if (nextTpl) {
      setActiveTemplateId(normalizeTemplateId(nextTpl));
    }
  }, [clinicSettings]);

  const [appBase, setAppBase] = useState<string>("");
  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setAppBase(window.location.origin);
    }
  }, []);

  // Effective plan id (fallback to patient.id if it's a valid ULID)
  const effectivePlanId =
    planId || (patient?.id && patient.id.length >= 20 ? patient.id : undefined);

  // Current Share & 3D Simulation URL
  const currentToken =
    activeToken && activeToken.length >= 16
      ? activeToken
      : patient?.id
      ? `demo-${patient.id}`
      : "demo-preview";
  const shareUrl = `${appBase}/p/${currentToken}`;
  const simulationUrl = `${appBase}/viz/${currentToken}`;

  const pdfPlanData: PdfPlanData = useMemo(() => {
    const resolvedLocale = (clinicSettings?.locale || "tr") as "tr" | "en" | "ar" | "ru";
    const isEn = resolvedLocale === "en";
    const isAr = resolvedLocale === "ar";
    const isRu = resolvedLocale === "ru";
    const defaultVisitId = visits[0]?.id;
    const defaultVisitTitle =
      visits[0]?.title ||
      (isAr ? "الزيارة الأولى" : isRu ? "1-й Визит" : isEn ? "1st Visit" : "1. Seans");

    const mappedItems: TreatmentItem[] = items.map((it) => {
      const visitMatch = visits.find((v) => v.id === it.visitId) || visits[0];
      const qty = it.quantity || 1;
      const unitPrice = it.unitPrice || 0;
      const amount = it.isPackage ? 0 : unitPrice * qty;
      return {
        name: it.treatmentName || (isEn ? "Treatment Item" : "Tedavi Kalemi"),
        treatmentName: it.treatmentName || (isEn ? "Treatment Item" : "Tedavi Kalemi"),
        treatmentType: typeof it.treatmentType === "string" ? it.treatmentType : undefined,
        session: visitMatch?.title || defaultVisitTitle,
        visitId: visitMatch?.id || it.visitId || defaultVisitId,
        toothNumber: it.teeth && it.teeth.length > 0 ? it.teeth.join(", ") : undefined,
        teeth: it.teeth,
        quantity: qty,
        qty,
        unitPrice,
        amount,
        description: it.description,
        isPackage: Boolean(it.isPackage),
        category: typeof it.treatmentType === "string" ? it.treatmentType : undefined,
      };
    });

    const subtotal = mappedItems.reduce(
      (acc, it) => acc + (it.isPackage ? 0 : it.amount || 0),
      0
    );
    const mappedDiscounts = (discounts || []).map((d) => ({
      id: d.id,
      label: d.label || (isEn ? "Discount" : "İndirim"),
      amount: (Number(d.amount) || 0) / 100,
    }));
    const discountTotal = mappedDiscounts.reduce((acc, d) => acc + (d.amount || 0), 0);
    const grandTotal = Math.max(0, subtotal - discountTotal);

    const mappedVisits: PlanVisit[] =
      visits && visits.length > 0
        ? visits.map((v, vIdx) => {
            const vItems = mappedItems.filter(
              (it) =>
                it.visitId === v.id ||
                (!it.visitId && vIdx === 0) ||
                (!visits.some((vis) => vis.id === it.visitId) && vIdx === 0)
            );
            return {
              id: v.id || `v-${vIdx + 1}`,
              title: v.title || `${vIdx + 1}. Seans`,
              phaseLabel: v.phaseLabel || `${vIdx + 1}. Aşama`,
              visitDate: v.visitDate || undefined,
              healingPeriod: v.healingNote || undefined,
              chartTeeth: v.chartTeeth || [],
              items: vItems,
              subtotal: vItems.reduce((s, it) => s + (it.isPackage ? 0 : it.amount || 0), 0),
              note: v.healingNote || undefined,
            };
          })
        : [
            {
              id: "v1",
              title: isEn ? "1st Visit: Planned Treatments" : "1. Seans: Planlanan Tedaviler",
              phaseLabel: isEn ? "Phase 1" : "1. Aşama",
              items: mappedItems,
              subtotal,
            },
          ];

    const toothConditions: Record<string, PdfToothCondition> = {};
    const mappedDiagnoses: ToothFinding[] = [];

    for (const [tooth, cond] of Object.entries(conditions || {})) {
      if (!tooth || !cond) continue;
      toothConditions[tooth] = cond as PdfToothCondition;
      mappedDiagnoses.push({
        toothNumber: tooth,
        condition: cond,
        status: cond as ToothFinding["status"],
      });
    }

    const resolvedDoctors = resolvePdfDoctors({
      planDoctors:
        selectedDoctors && selectedDoctors.length > 0
          ? selectedDoctors
          : undefined,
      clinicTeam: clinicSettings?.team,
      clinicDoctor: clinicSettings?.doctor,
      resolveMediaUrl: getMediaUrl,
    });
    const primaryDoctor = resolvedDoctors[0];
    const activeDoctorNames = resolvedDoctors
      .map((d) => d.name)
      .filter(Boolean)
      .join(", ");

    return {
      templateId: activeTemplateId,
      paletteKey: (clinicSettings?.palette as PaletteKey) || "navy",
      palette: (clinicSettings?.palette as PaletteKey) || "navy",
      clinicName: clinicSettings?.name || clinic.name || "Klinik Adı",
      slogan: clinicSettings?.slogan || "Gülüşünüz Estetikle Buluşuyor",
      logoUrl: getMediaUrl(clinicSettings?.logoKey) || "",
      coverUrl: getMediaUrl(clinicSettings?.coverKey),
      aboutImageUrl: getMediaUrl(clinicSettings?.aboutKey),
      coordinatorPhotoUrl: getMediaUrl(clinicSettings?.coordinatorKey),
      patientPhotoUrl: getMediaUrl(clinicSettings?.smileResultKey),
      labImageUrl: getMediaUrl(clinicSettings?.lab?.imageKey),
      hotelImageUrl: getMediaUrl(clinicSettings?.hotel?.imageKey),
      awardImageUrl: getMediaUrl(clinicSettings?.awards?.badgeKeys?.[0]),
      phone: clinicSettings?.phone || clinic.phone || "+90 (212) 555 0199",
      email: clinicSettings?.email || "info@klinik.com",
      website: clinicSettings?.website || "www.klinik.com",
      address: clinicSettings?.address || clinic.address || "İstanbul",
      hours: clinicSettings?.hours,
      doctorName:
        activeDoctorNames ||
        clinicSettings?.signerName ||
        clinic.doctorName ||
        "Dr. Sorumlu Hekim",
      doctorTitle:
        primaryDoctor?.title ||
        clinicSettings?.signerTitle ||
        (isEn ? "Medical Director" : "Klinik Direktörü"),
      doctorSubtitle: primaryDoctor?.subtitle,
      doctorBio: primaryDoctor?.bio,
      doctorPhotoUrl: primaryDoctor?.photoUrl ?? null,
      doctorStats: primaryDoctor?.stats,
      doctors: resolvedDoctors.length > 0 ? resolvedDoctors : undefined,
      aboutText: clinicSettings?.aboutText,
      highlights: clinicSettings?.highlights,
      labStats: clinicSettings?.lab?.stats,
      hotelDetails: clinicSettings?.hotel,
      patientName: patient?.name || "Sayın Hastamız",
      planTitle:
        planTitle ||
        (isAr
          ? "خطة علاج مخصصة"
          : isRu
          ? "Индивидуальный план лечения"
          : isEn
          ? "Personalized Treatment Plan"
          : "Kişiye Özel Tedavi Planı"),
      planNo: planId ? `#TP-${planId.slice(0, 8).toUpperCase()}` : "#TP-2026-001",
      dateStr: new Date().toLocaleDateString(
        isAr ? "ar-SA" : isRu ? "ru-RU" : isEn ? "en-US" : "tr-TR",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      ),
      locale: resolvedLocale,
      currency: (currency || clinicSettings?.currency || "TRY") as "TRY" | "EUR" | "USD",
      welcomeText: clinicSettings?.welcomeBody || "",
      welcomeBody: clinicSettings?.welcomeBody || "",
      kvkkText: clinicSettings?.legal || "",
      legalText: clinicSettings?.legal || "",
      showMotifs: clinicSettings?.showMotifs !== false,
      format: "booklet",
      xrayUrl: xrayUrl || null,
      items: mappedItems,
      discounts: mappedDiscounts,
      subtotal,
      discountTotal,
      grandTotal,
      visits: mappedVisits,
      toothConditions,
      generalDiagnoses,
      diagnoses: mappedDiagnoses,
      shareUrl,
      simulationUrl,
    };
  }, [
    activeTemplateId,
    clinicSettings,
    selectedDoctors,
    clinic,
    items,
    visits,
    conditions,
    discounts,
    generalDiagnoses,
    xrayUrl,
    currency,
    patient?.name,
    planId,
    planTitle,
    shareUrl,
    simulationUrl,
  ]);

  const currSymbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "₺";
  const subtotal = items.reduce(
    (acc, it) => acc + (it.unitPrice || 0) * (it.quantity || 1),
    0
  );

  // Clean Patient Display Name (Title Cased)
  const patientDisplayName = patient?.name
    ? patient.name
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ")
    : "Sayın Hastamız";

  // Load existing links and analytics when effectivePlanId is available
  useEffect(() => {
    if (!effectivePlanId) return;

    let mounted = true;
    setLoadingLinks(true);
    setErrorMsg(null);

    const savedToken =
      typeof window !== "undefined"
        ? localStorage.getItem(`tp_share_token_${effectivePlanId}`)
        : null;

    if (savedToken) {
      setActiveToken(savedToken);
    }

    Promise.all([
      listShareLinksAction(effectivePlanId),
      getPlanAnalyticsAction(effectivePlanId),
    ])
      .then(([linksRes, analyticsRes]) => {
        if (!mounted) return;
        if (linksRes.success && linksRes.data) {
          const linksList = Array.isArray(linksRes.data)
            ? linksRes.data
            : (linksRes.data as any)?.links || [];
          const valid = linksList.find(
            (l: any) =>
              l?.scope !== "viz_only" &&
              !l.revoked_at &&
              new Date(l.expires_at) > new Date()
          );
          if (valid) {
            setActiveLink(valid);
            if (
              savedToken &&
              savedToken.length >= 16 &&
              savedToken.startsWith(valid.token_prefix || "")
            ) {
              setActiveToken(savedToken);
            }
          } else {
            setActiveLink(null);
            setActiveToken(null);
          }
        }
        if (analyticsRes.success && analyticsRes.data) {
          setAnalytics(analyticsRes.data);
        }
      })
      .catch(() => {
        if (mounted) setErrorMsg("Paylaşım bilgileri alınamadı.");
      })
      .finally(() => {
        if (mounted) setLoadingLinks(false);
      });

    return () => {
      mounted = false;
    };
  }, [effectivePlanId, isLocked]);

  const totalViews = activeLink
    ? analytics?.total_views ?? activeLink.views_count ?? 0
    : 0;
  const lastViewed = activeLink
    ? analytics?.last_viewed_at || activeLink.last_viewed_at
    : null;
  const formattedLastViewed = lastViewed
    ? new Date(lastViewed).toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
    : null;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleCreateLink = () => {
    if (!effectivePlanId) {
      setActiveToken(`demo-${patient.id || "preview"}`);
      return;
    }

    startTransition(async () => {
      setErrorMsg(null);
      const res = await createShareLinkAction(effectivePlanId, 720); // 30 days
      if (res.success && res.data) {
        setActiveLink(res.data.link);
        setActiveToken(res.data.token);
        if (typeof window !== "undefined") {
          localStorage.setItem(`tp_share_token_${effectivePlanId}`, res.data.token);
        }
        const aRes = await getPlanAnalyticsAction(effectivePlanId);
        if (aRes.success && aRes.data) setAnalytics(aRes.data);
      } else {
        setErrorMsg(res.error || "Paylaşım linki oluşturulamadı");
      }
    });
  };

  const handleRevoke = (linkId: string) => {
    if (!effectivePlanId) {
      setActiveLink(null);
      setActiveToken(null);
      return;
    }

    startTransition(async () => {
      setErrorMsg(null);
      const res = await revokeShareLinkAction(effectivePlanId, linkId);
      if (res.success) {
        setActiveLink(null);
        setActiveToken(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem(`tp_share_token_${effectivePlanId}`);
        }
      } else {
        setErrorMsg(res.error || "İptal edilemedi");
      }
    });
  };

  const handleLockAndGenerate = async () => {
    setIsLocking(true);
    setErrorMsg(null);
    try {
      if (onLockReady) {
        await onLockReady();
      } else if (effectivePlanId) {
        await readyPlanAction(effectivePlanId);
        await generatePdfAction(effectivePlanId).catch(() => { });
      }

      setIsLocked(true);
      setShowConfirmLock(false);
      setPdfKey((prev) => prev + 1);
      setPdfSuccessMsg("Plan başarıyla kilitlendi ve PDF sunumu hazırlandı!");
      setTimeout(() => setPdfSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Plan onaylanırken bir hata oluştu.");
    } finally {
      setIsLocking(false);
    }
  };

  const handleDownloadPdf = async (format: "booklet" | "summary" = "booklet") => {
    try {
      setIsGeneratingPdf(true);
      setErrorMsg(null);

      // Trigger backend ready action in background if needed
      if (effectivePlanId && isLocked) {
        readyPlanAction(effectivePlanId).catch(() => { });
      }

      if (effectivePlanId) {
        const tokenQuery =
          activeToken && activeToken.length >= 16
            ? `&token=${encodeURIComponent(activeToken)}`
            : "";
        const templateQuery = activeTemplateId
          ? `&template=${encodeURIComponent(activeTemplateId)}`
          : "";
        const localeQuery = pdfPlanData.locale
          ? `&locale=${encodeURIComponent(pdfPlanData.locale)}`
          : "";
        const formatQuery = format === "summary" ? "&format=summary" : "";
        const pdfUrl = `/api/plans/${effectivePlanId}/pdf?download=1${formatQuery}${tokenQuery}${templateQuery}${localeQuery}`;

        const { routePdfRequest, isPdfResponse } = await import("@/app/pdf-view/dispatch");
        const res = await routePdfRequest(pdfUrl);
        if (!res || !res.ok) {
          throw new Error(`PDF request failed (${res?.status ?? 0})`);
        }
        if (!isPdfResponse(res)) {
          // No server-side PDF available: open the booklet with the print dialog.
          window.open(pdfUrl.replace("download=1", "print=1"), "_blank", "noopener");
          return;
        }
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const safeFileName = `${pdfPlanData.clinicName || "Treatment"}-${pdfPlanData.patientName || "Hasta"}-Tedavi-Plani.pdf`
          .replace(/[\\/:*?"<>|]+/g, "-")
          .replace(/\s+/g, "-");

        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = safeFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);

        setPdfSuccessMsg("PDF başarıyla indirildi.");
        setTimeout(() => setPdfSuccessMsg(null), 3000);
      } else {
        const targetEl = pdfPrintRef.current;
        if (targetEl) {
          await exportPlanElementToPdf(
            targetEl,
            `${pdfPlanData.clinicName}-${pdfPlanData.patientName}-Tedavi-Plani.pdf`,
            pdfPlanData.locale
          );
          setPdfSuccessMsg("PDF başarıyla oluşturuldu.");
          setTimeout(() => setPdfSuccessMsg(null), 3000);
        } else {
          window.print();
        }
      }
    } catch (err: any) {
      console.error("PDF download error:", err);
      setErrorMsg("PDF oluşturulurken bir hata oluştu.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleRegeneratePdf = async () => {
    if (!effectivePlanId) return;
    setIsGeneratingPdf(true);
    setPdfSuccessMsg(null);
    setErrorMsg(null);
    try {
      if (isLocked) {
        // 1. Snapshot the latest plan
        await readyPlanAction(effectivePlanId);
        // 2. Request PDF generation
        const res = await generatePdfAction(effectivePlanId);
        if (!res.success) {
          setErrorMsg(res.error || "PDF güncellenemedi.");
          return;
        }
      }
      setPdfKey((prev) => prev + 1);
      setPdfSuccessMsg("PDF teklifi başarıyla güncellendi.");
      setTimeout(() => setPdfSuccessMsg(null), 3000);
    } catch {
      setErrorMsg("PDF oluşturma sırasında hata oluştu.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Direct frictionless WhatsApp message
  const cleanPhone = (patient.phone || "").replace(/[^0-9]/g, "");
  const whatsappText = `Sayın ${patientDisplayName}, kliniğimiz tarafından hazırlanan kişisel tedavi planınızı ve 3D simülasyonunuzu aşağıdaki bağlantıdan inceleyebilirsiniz:\n\n${shareUrl}`;
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappText)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  // Safe Visits List
  const safeVisits: StudioVisit[] =
    visits && visits.length > 0
      ? visits
      : [
        {
          id: "v-1",
          orderNum: 1,
          title: "1. Seans: Cerrahi, Çekim & İmplantasyon",
          phaseLabel: "1. Cerrahi Aşama",
          chartTeeth: ["11", "12", "14", "21", "22", "24"],
        },
        {
          id: "v-2",
          orderNum: 2,
          title: "2. Seans: Kalıcı Zirkonyum Köprü Simantasyonu",
          phaseLabel: "2. Protetik Tamamlama",
          healingNote: "6 Ay İyileşme ve Osteointegrasyon Süresi",
          healingMonths: 6,
          chartTeeth: ["16", "26", "36", "46"],
        },
      ];

  // Distinct treated teeth set
  const allTreatedTeeth = Array.from(
    new Set(items.flatMap((it) => it.teeth || []))
  );

  const isDarkPhoneScreen = isLocked && previewMode === "pdf";
  const bookletPageCount = useMemo(
    () => resolveBookletConfig(pdfPlanData).totalPages,
    [pdfPlanData]
  );

  const groupedDiagnoses = useMemo(() => {
    const groups = new Map<ToothCondition, string[]>();
    Object.entries(conditions || {}).forEach(([tooth, cond]) => {
      if (!cond || cond === "intact") return;
      const list = groups.get(cond) ?? [];
      list.push(tooth);
      groups.set(cond, list);
    });
    return Array.from(groups.entries()).map(([cond, teeth]) => ({
      cond,
      config: CONDITION_CONFIG[cond],
      teeth: teeth.sort((a, b) => Number(a) - Number(b)),
    }));
  }, [conditions]);

  const totalDiagnosedTeeth = groupedDiagnoses.reduce(
    (sum, g) => sum + g.teeth.length,
    0
  );

  const summaryDoctors = useMemo(() => {
    if (selectedDoctors && selectedDoctors.length > 0) return selectedDoctors;
    if (clinicSettings?.doctor?.name?.trim()) return [clinicSettings.doctor];
    return [];
  }, [selectedDoctors, clinicSettings]);

  const summaryLocaleLabel = useMemo(() => {
    const loc = clinicSettings?.locale || "tr";
    if (loc === "en") return "English";
    if (loc === "ar") return "Arabic";
    if (loc === "ru") return "Русский";
    return "Türkçe";
  }, [clinicSettings?.locale]);

  const summaryTemplateName = useMemo(
    () =>
      TEMPLATE_META.find((t) => t.id === activeTemplateId)?.name ??
      activeTemplateId,
    [activeTemplateId]
  );

  const summaryDiscountTotal = useMemo(
    () =>
      (discounts || []).reduce((acc, d) => acc + (Number(d.amount) || 0) / 100, 0),
    [discounts]
  );

  const summaryGrandTotal = Math.max(0, subtotal - summaryDiscountTotal);

  const [creditNowMs, setCreditNowMs] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCreditNowMs(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, [showConfirmLock, pdfQuotaChargedAt]);

  const creditInfo = useMemo(() => {
    const MAX_FREE_EDITS = 3;
    const FREE_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
    const hasBeenCharged = Boolean(pdfQuotaChargedAt);
    const used = Math.max(0, Number(freeEditsUsed) || 0);
    const remainingEdits = Math.max(0, MAX_FREE_EDITS - used);
    const chargedMs = pdfQuotaChargedAt ? Date.parse(pdfQuotaChargedAt) : NaN;
    const remainingMs =
      hasBeenCharged && Number.isFinite(chargedMs) && creditNowMs !== null
        ? Math.max(0, chargedMs + FREE_WINDOW_MS - creditNowMs)
        : 0;

    let remainingTimeLabel = "Süre doldu";
    if (remainingMs > 0) {
      const totalMinutes = Math.ceil(remainingMs / (60 * 1000));
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
      const mins = totalMinutes % 60;
      if (days > 0) {
        remainingTimeLabel = hours > 0 ? `${days} gün ${hours} saat` : `${days} gün`;
      } else if (hours > 0) {
        remainingTimeLabel = `${hours} saat`;
      } else {
        remainingTimeLabel = `${Math.max(1, mins)} dk`;
      }
    }

    const editsExhausted = hasBeenCharged && remainingEdits <= 0;
    const timeExhausted = hasBeenCharged && remainingMs <= 0;
    const needsCredit = !hasBeenCharged || editsExhausted || timeExhausted;
    const expiredReason =
      editsExhausted && timeExhausted
        ? "3 düzenleme hakkı ve 3 günlük süre doldu"
        : editsExhausted
          ? "3 düzenleme hakkı doldu"
          : "3 günlük süre doldu";

    return {
      maxFreeEdits: MAX_FREE_EDITS,
      hasBeenCharged,
      remainingEdits,
      remainingMs,
      remainingTimeLabel,
      needsCredit,
      expiredReason,
    };
  }, [pdfQuotaChargedAt, freeEditsUsed, creditNowMs]);

  const summaryVisitGroups = useMemo(() => {
    const sortedVisits = [...visits].sort(
      (a, b) => (a.orderNum || 0) - (b.orderNum || 0)
    );
    const matchedIds = new Set<string>();
    const groups: {
      id: string;
      title: string;
      phaseLabel?: string;
      items: StudioPlanItem[];
    }[] = sortedVisits
      .map((v, idx) => {
        const vItems = items.filter((it) => it.visitId === v.id);
        vItems.forEach((it) => matchedIds.add(it.id));
        return {
          id: v.id,
          title: v.title?.trim() || `${idx + 1}. Seans`,
          phaseLabel: v.phaseLabel,
          items: vItems,
        };
      })
      .filter((g) => g.items.length > 0);

    const unassigned = items.filter((it) => !matchedIds.has(it.id));
    if (unassigned.length > 0) {
      if (groups.length === 1) {
        groups[0]!.items = [...groups[0]!.items, ...unassigned];
      } else {
        groups.push({
          id: "unassigned",
          title: sortedVisits.length > 0 ? "Diğer İşlemler" : "1. Seans",
          items: unassigned,
        });
      }
    }
    return groups;
  }, [visits, items]);

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-8">
      {/* Sol Kolon: Cep Telefonu Simülatörü */}
      <div className="order-2 flex flex-col items-center lg:order-1 lg:col-span-5 2xl:col-span-5">
        {/* iPhone Frame */}
        <div className="relative h-[560px] w-full max-w-[340px] rounded-[40px] border-4 border-slate-800 bg-slate-950 p-2.5 shadow-2xl ring-1 ring-white/20 sm:h-[720px] sm:w-[360px] sm:max-w-none sm:rounded-[52px] sm:p-3.5">
          {/* Screen Display Container (Scrollable with NO scrollbar visible) */}
          <div
            className={`relative flex h-full w-full select-none flex-col justify-between overflow-hidden rounded-[32px] font-sans no-scrollbar transition-colors sm:rounded-[40px] ${isDarkPhoneScreen ? "bg-slate-950" : "bg-white"
              }`}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {/* Top Status Bar + PDF/Web Switcher (kamera yerinde) */}
            <div
              className={`sticky top-0 z-30 px-4 pt-2.5 pb-2 flex items-center justify-between gap-2 text-[11px] font-bold border-b transition-colors ${isDarkPhoneScreen
                  ? "bg-slate-950 text-white border-white/10"
                  : "bg-white/95 backdrop-blur-md text-slate-800 border-slate-100/80"
                }`}
            >
              <span className="shrink-0">09:41</span>

              <div
                className={`flex items-center gap-0.5 rounded-full p-0.5 ${
                  isDarkPhoneScreen ? "bg-white/10" : "bg-slate-100"
                }`}
              >
                <button
                  type="button"
                  disabled={!isLocked}
                  onClick={() => setPreviewMode("pdf")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                    !isLocked
                      ? "text-slate-400 cursor-not-allowed opacity-60"
                      : previewMode === "pdf"
                        ? "bg-white text-slate-900 shadow-2xs font-bold cursor-pointer"
                        : isDarkPhoneScreen
                          ? "text-slate-300 hover:text-white cursor-pointer"
                          : "text-slate-500 hover:text-slate-900 cursor-pointer"
                  }`}
                >
                  <FileText className="size-3 text-slate-800" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  disabled={!isLocked && allowsWebPresentation}
                  onClick={() => {
                    if (!allowsWebPresentation) {
                      router.push("/app/packages");
                      return;
                    }
                    if (previewMode !== "web") {
                      setWebFrameLoaded(false);
                      setPreviewMode("web");
                    }
                  }}
                  title={
                    !allowsWebPresentation
                      ? "Professional Paket ile açılır — yükseltmek için tıklayın"
                      : "İnteraktif Web Sunumu Önizleme"
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                    !allowsWebPresentation
                      ? "text-amber-700 hover:bg-amber-50 cursor-pointer"
                      : !isLocked
                        ? "text-slate-400 cursor-not-allowed opacity-60"
                        : previewMode === "web"
                          ? "bg-white text-slate-900 shadow-2xs font-bold cursor-pointer"
                          : isDarkPhoneScreen
                            ? "text-slate-300 hover:text-white cursor-pointer"
                            : "text-slate-500 hover:text-slate-900 cursor-pointer"
                  }`}
                >
                  {!allowsWebPresentation ? (
                    <Lock className="size-3 text-amber-600" />
                  ) : (
                    <Globe className="size-3 text-blue-600" />
                  )}
                  <span>Web</span>
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-[9px]">5G</span>
                <div className={`w-4 h-2 border rounded-xs p-0.5 flex items-center ${isDarkPhoneScreen ? "border-slate-500" : "border-slate-700"}`}>
                  <div className={`w-full h-full rounded-2xs ${isDarkPhoneScreen ? "bg-white" : "bg-slate-900"}`}></div>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* TASLAK KİLİTLİ DEĞİLSE: TELEFONDA BASİT BİLGİLENDİRME         */}
            {/* ============================================================== */}
            {!isLocked ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-slate-50/70">
                <div className="size-12 rounded-2xl bg-slate-200/80 text-slate-500 flex items-center justify-center mb-4">
                  <Lock className="size-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1.5">
                  {uiLocale === "ru"
                    ? "Предпросмотр заблокирован"
                    : uiLocale === "en"
                      ? "Preview Locked"
                      : uiLocale === "ar"
                        ? "المعاينة مقفلة"
                        : "Önizleme Kilitli"}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed max-w-[220px]">
                  {uiLocale === "ru"
                    ? "Заблокируйте черновик, чтобы открыть презентацию."
                    : uiLocale === "en"
                      ? "Lock the draft first to view the presentation."
                      : uiLocale === "ar"
                        ? "اقفل المسودة أولاً لعرض التقديم."
                        : "Sunumu görüntülemek için önce taslağı kilitleyin."}
                </p>
              </div>
            ) : previewMode === "web" && effectivePlanId && !activeLink ? (
              /* ============================================================== */
              /* KİLİTLİ AMA WEB SUNUMU HENÜZ OLUŞTURULMAMIŞSA                 */
              /* ============================================================== */
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-slate-50/70">
                <div className="size-12 rounded-2xl bg-slate-200/80 text-slate-500 flex items-center justify-center mb-4">
                  <Globe className="size-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1.5">
                  Web Sunumu Oluşturulmadı
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed max-w-[220px]">
                  Web sunumu oluşturulduğunda burada görüntülenecektir.
                </p>
              </div>
            ) : previewMode === "web" && (!activeToken || activeToken.length < 16) ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-slate-50/70">
                <div className="size-12 rounded-2xl bg-slate-200/80 text-slate-500 flex items-center justify-center mb-4">
                  <Globe className="size-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1.5">
                  Canlı Önizleme Hazır Değil
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed max-w-[220px]">
                  Bu tarayıcıda paylaşım linki bulunamadı. Yeni paylaşım linki oluşturarak canlı web sunumunu önizleyebilirsiniz.
                </p>
              </div>
            ) : previewMode === "web" ? (
              /* ============================================================== */
              /* 1. SEÇENEK: GERÇEK İNTERAKTİF WEB SUNUMU (CANLI IFRAME)       */
              /* ============================================================== */
              <div className="relative flex-1 w-full bg-white overflow-hidden">
                {!webFrameLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-50/90">
                    <Loader2 className="size-5 animate-spin text-slate-500" />
                    <span className="text-[11px] font-medium text-slate-500">
                      Web sunumu yükleniyor...
                    </span>
                  </div>
                )}
                <iframe
                  key={`web-preview-${activeToken}-${pdfKey}`}
                  src={`/p/${activeToken}?preview=1`}
                  title="İnteraktif Web Sunumu Önizleme"
                  onLoad={() => setWebFrameLoaded(true)}
                  className="w-full h-full border-0 bg-white"
                />
              </div>
            ) : (
              /* ============================================================== */
              /* 2. SEÇENEK: DETAYLI 23 SAYFALIK KURUMSAL SUNUM KİTAPÇIĞI       */
              /* ============================================================== */
              <div
                className="flex-1 w-full overflow-y-auto overflow-x-hidden scroll-smooth no-scrollbar bg-slate-900 flex flex-col items-center py-2.5 select-none"
                style={{
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                <div
                  className="relative overflow-hidden shrink-0"
                  style={{
                    width: "calc(210mm * 0.38)",
                    height: `calc((${bookletPageCount} * 297mm + ${Math.max(0, bookletPageCount - 1)} * 32px) * 0.38)`,
                  }}
                >
                  <div
                    ref={pdfPrintRef}
                    style={{
                      width: "210mm",
                      transform: "scale(0.38)",
                      transformOrigin: "top left",
                    }}
                  >
                    <A4Document
                      data={{
                        ...pdfPlanData,
                        templateId: activeTemplateId,
                        activePage: undefined,
                        format: "booklet",
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Home Indicator */}
            <div
              className={`py-2 flex justify-center pointer-events-none transition-colors ${isDarkPhoneScreen ? "bg-slate-950" : "bg-white"
                }`}
            >
              <div
                className={`w-28 h-1 rounded-full ${isDarkPhoneScreen ? "bg-slate-700" : "bg-slate-300"
                  }`}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Sağ Kolon: Dokümanlar ve Sunum Dağıtım Merkezi */}
      <div className="order-1 space-y-5 lg:order-2 lg:col-span-7 2xl:col-span-7">
        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
            {errorMsg}
          </div>
        )}

        {pdfSuccessMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-600" />
            <span>{pdfSuccessMsg}</span>
          </div>
        )}

        {!isLocked ? (
          /* ============================================================== */
          /* İLK ÖNCE: TÜM DOSYANIN ÖZETİ + TASLAĞI KİLİTLE BUTONU          */
          /* ============================================================== */
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
            {/* Başlık */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d] text-white shadow-xs">
                  <FileCheck2 className="size-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#0b1f4d]">
                    {uiLocale === "ru"
                      ? "Сводка плана"
                      : uiLocale === "en"
                        ? "Plan Summary"
                        : uiLocale === "ar"
                          ? "ملخص الخطة"
                          : "Plan Özeti"}
                  </h4>
                  <p className="truncate text-xs text-slate-400">
                    {patient?.name || (uiLocale === "ru" ? "Пациент" : uiLocale === "en" ? "Patient" : uiLocale === "ar" ? "المريض" : "Hasta")} · {STUDIO_UI_DICT[uiLocale].header.visitsCount(visits.length)} · {STUDIO_UI_DICT[uiLocale].header.itemsCount(items.length)}
                  </p>
                </div>
              </div>
            </div>

            {/* Belge Ayarları Özeti (Hekimler, Dil, Para Birimi, Tema) */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-900/[0.04]">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <UserCheck className="size-3 text-[#0b1f4d]" />
                  <span>{uiLocale === "ru" ? "Врачи" : uiLocale === "en" ? "Clinicians" : uiLocale === "ar" ? "الأطباء" : "Hekimler"}</span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-[#0b1f4d]" title={summaryDoctors.map((d) => d.name).join(", ")}>
                  {summaryDoctors.length > 0
                    ? summaryDoctors.map((d) => d.name).join(", ")
                    : uiLocale === "ru" ? "Не указан" : uiLocale === "en" ? "Not specified" : uiLocale === "ar" ? "غير محدد" : "Belirtilmedi"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-900/[0.04]">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <Globe className="size-3 text-[#0b1f4d]" />
                  <span>{STUDIO_UI_DICT[uiLocale].document.documentLanguage}</span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-[#0b1f4d]">
                  {summaryLocaleLabel}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-900/[0.04]">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <Coins className="size-3 text-[#0b1f4d]" />
                  <span>{STUDIO_UI_DICT[uiLocale].document.currency}</span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-[#0b1f4d]">
                  {currSymbol} {currency}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-900/[0.04]">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <Layers className="size-3 text-[#0b1f4d]" />
                  <span>{STUDIO_UI_DICT[uiLocale].document.theme}</span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-[#0b1f4d]">
                  {summaryTemplateName}
                </p>
              </div>
            </div>

            {/* Teşhisler */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Stethoscope className="size-3.5 text-[#0b1f4d]" />
                  <span>{STUDIO_UI_DICT[uiLocale].diagnosis.title}</span>
                </div>
                {totalDiagnosedTeeth > 0 ? (
                  <span className="text-[11px] font-medium text-slate-400">
                    {totalDiagnosedTeeth} {uiLocale === "ru" ? "зуб." : uiLocale === "en" ? "teeth" : uiLocale === "ar" ? "أسنان" : "diş"}
                  </span>
                ) : null}
              </div>

              {groupedDiagnoses.length === 0 && generalDiagnoses.length === 0 ? (
                <p className="rounded-xl bg-slate-50/70 px-3 py-2 text-xs text-slate-400">
                  {uiLocale === "ru"
                    ? "Диагнозы ещё не добавлены."
                    : uiLocale === "en"
                      ? "No diagnoses added yet."
                      : uiLocale === "ar"
                        ? "لم تتم إضافة تشخيصات بعد."
                        : "Henüz teşhis eklenmedi."}
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {groupedDiagnoses.map(({ cond, config, teeth }) => (
                    <div
                      key={cond}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-1 text-xs ring-1 ring-slate-900/[0.05]"
                    >
                      <span
                        className={`size-2 shrink-0 rounded-full ${config?.dotColor || "bg-slate-400"}`}
                      />
                      <span className="font-semibold text-[#0b1f4d]">
                        {STUDIO_UI_DICT[uiLocale].odontogram.conditionShort[cond] || STUDIO_UI_DICT[uiLocale].odontogram.conditionFull[cond] || cond}
                      </span>
                      <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 ring-1 ring-slate-900/[0.05]">
                        {teeth.join(", ")}
                      </span>
                    </div>
                  ))}
                  {generalDiagnoses.map((diag, idx) => (
                    <span
                      key={`${diag}-${idx}`}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                      {diag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Tedaviler */}
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Layers className="size-3.5 text-[#0b1f4d]" />
                  <span>{STUDIO_UI_DICT[uiLocale].treatments.title}</span>
                </div>
                {items.length > 0 ? (
                  <span className="text-[11px] font-medium text-slate-400">
                    {STUDIO_UI_DICT[uiLocale].header.itemsCount(items.length)}
                  </span>
                ) : null}
              </div>

              {items.length === 0 ? (
                <p className="rounded-xl bg-slate-50/70 px-3 py-2 text-xs text-slate-400">
                  {STUDIO_UI_DICT[uiLocale].treatments.emptyAdded}
                </p>
              ) : (
                <div className="overflow-hidden rounded-2xl bg-slate-50/70 ring-1 ring-slate-900/[0.05]">
                  <div className="max-h-72 divide-y divide-slate-200/70 overflow-y-auto tp-scrollbar">
                    {summaryVisitGroups.map((group) => (
                      <div key={group.id}>
                        <div className="flex items-center justify-between gap-2 bg-slate-100/75 px-3.5 py-1.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <Calendar className="size-3 shrink-0 text-[#0b1f4d]" />
                            <span className="truncate text-[11px] font-bold text-[#0b1f4d]">
                              {localizeDefaultVisitTitle(group.title, uiLocale)}
                            </span>
                            {group.phaseLabel ? (
                              <span className="shrink-0 rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                {group.phaseLabel}
                              </span>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                            {STUDIO_UI_DICT[uiLocale].header.itemsCount(group.items.length)}
                          </span>
                        </div>
                        <div className="divide-y divide-slate-200/50">
                          {group.items.map((it) => {
                            const lineTotal = it.isPackage
                              ? 0
                              : (it.unitPrice || 0) * (it.quantity || 1);
                            return (
                              <div
                                key={it.id}
                                className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-semibold text-[#0b1f4d]">
                                      {localizeTreatmentName(it.treatmentCode, it.treatmentName, uiLocale)}
                                    </span>
                                    {it.teeth && it.teeth.length > 0 ? (
                                      <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 ring-1 ring-slate-900/[0.06]">
                                        {it.teeth.join(", ")}
                                      </span>
                                    ) : null}
                                    {it.quantity > 1 ? (
                                      <span className="text-[11px] font-semibold text-slate-400">
                                        ×{it.quantity}
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                                <span className="shrink-0 font-semibold tabular-nums text-[#0b1f4d]">
                                  {it.isPackage
                                    ? uiLocale === "ru" ? "В пакете" : uiLocale === "en" ? "Included" : uiLocale === "ar" ? "ضمن الباقة" : "Paket İçi"
                                    : lineTotal > 0
                                      ? `${currSymbol}${Math.round(lineTotal).toLocaleString(intlUiLocale)}`
                                      : "—"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {summaryDiscountTotal > 0 ? (
                    <div className="flex items-center justify-between border-t border-slate-200/60 bg-emerald-50/50 px-3.5 py-2 text-xs">
                      <span className="font-semibold text-emerald-700">
                        {uiLocale === "ru" ? "Скидка" : uiLocale === "en" ? "Discount" : uiLocale === "ar" ? "خصم" : "İndirim"}
                      </span>
                      <span className="font-bold tabular-nums text-emerald-700">
                        -{currSymbol}{Math.round(summaryDiscountTotal).toLocaleString(intlUiLocale)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between border-t border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-slate-500">
                      {uiLocale === "ru" ? "Итого" : uiLocale === "en" ? "Total" : uiLocale === "ar" ? "الإجمالي" : "Toplam"}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-[#0b1f4d]">
                      {summaryGrandTotal > 0
                        ? `${currSymbol}${Math.round(summaryGrandTotal).toLocaleString(intlUiLocale)}`
                        : "—"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Buton */}
            <button
              type="button"
              disabled={isLocking}
              onClick={() => setShowConfirmLock(true)}
              className="w-full flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold py-3.5 px-4 text-xs shadow-xs transition active:scale-98 disabled:opacity-50"
            >
              <FileCheck2 className="size-4 text-emerald-400" />
              <span>
                {uiLocale === "ru"
                  ? "Заблокировать черновик и создать PDF-презентацию"
                  : uiLocale === "en"
                    ? "Lock Draft & Generate PDF Presentation"
                    : uiLocale === "ar"
                      ? "قفل المسودة وإنشاء عرض PDF"
                      : "Taslağı Kilitle ve PDF Sunumunu Oluştur"}
              </span>
            </button>
          </div>
        ) : (
          /* ============================================================== */
          /* ONAYLAYINCA GELEN KISIM: SUNUMLAR & DOKÜMANLAR                 */
          /* ============================================================== */
          <>
            {/* 1. Kapsamlı Hasta Sunum Kitapçığı (22 Sayfa) & Teklif Kartı */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5 transition hover:border-slate-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-xs">
                    <FileText className="size-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{presCopy.comprehensiveTitle}</h4>
                      <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-700 border border-cyan-200">
                        PDF
                      </span>
                    </div>
                    <p className="hidden text-xs text-slate-500 sm:block">
                      {presCopy.comprehensiveDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isGeneratingPdf}
                    onClick={() => handleDownloadPdf("booklet")}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-95 disabled:opacity-50 sm:w-auto"
                  >
                    {isGeneratingPdf ? (
                      <Loader2 className="size-3.5 animate-spin text-cyan-400" />
                    ) : (
                      <Download className="size-3.5 text-cyan-400" />
                    )}
                    <span>{isGeneratingPdf ? presCopy.preparingPdf : presCopy.downloadPdf}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 2. İnteraktif Web Sunumu Kartı */}
            {!allowsWebPresentation ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => router.push("/app/packages")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push("/app/packages");
                  }
                }}
                data-testid="locked-web-presentation-card"
                className="group cursor-pointer rounded-2xl border border-amber-200/80 bg-gradient-to-br from-slate-50 via-white to-amber-50/40 p-5 shadow-xs transition hover:border-amber-300 hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-500 ring-1 ring-slate-300/60">
                      <Lock className="size-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-800">İnteraktif Web Sunumu</h4>
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          <Crown className="size-3" />
                          Professional Paket
                        </span>
                      </div>
                      <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                        Bu özellik mevcut paketinizde kilitli. Sunum oluşturmak için Professional Pakete yükseltin.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push("/app/packages");
                    }}
                    data-testid="locked-web-presentation-cta"
                    className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0b1f4d] to-[#1e3a78] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition group-hover:brightness-110 active:scale-95 sm:w-auto"
                  >
                    <Lock className="size-3.5 text-amber-300" />
                    <span>Sunum Oluştur · Paketi Yükselt</span>
                    <ArrowRight className="size-3.5 text-amber-300" />
                  </button>
                </div>
              </div>
            ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-xs">
                    <Globe className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{presCopy.interactiveWebTitle}</h4>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                        {presCopy.directAccessBadge}
                      </span>
                    </div>
                    <p className="hidden text-xs text-slate-500 sm:block">
                      {presCopy.interactiveWebDesc}
                    </p>
                  </div>
                </div>

                {!loadingLinks && !activeLink && effectivePlanId && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleCreateLink}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-95 disabled:opacity-50 sm:w-auto"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" />
                          <span>Oluşturuluyor...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-3.5 text-cyan-400" />
                          <span>Sunum Linki Oluştur</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {loadingLinks ? (
                <div className="flex items-center justify-center py-6 text-slate-400">
                  <Loader2 className="size-5 animate-spin text-cyan-600" />
                  <span className="ml-2 text-xs font-medium">Bağlantılar yükleniyor...</span>
                </div>
              ) : activeLink || !effectivePlanId ? (
                <div className="space-y-3.5 pt-1">
                  {/* URL Girişi ve Paylaş Butonu */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-700 select-all focus:outline-hidden"
                    />

                    {/* Paylaş Butonu (Popup Açar) */}
                    <button
                      type="button"
                      onClick={() => setShowShareModal(true)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-100 hover:text-slate-900 transition active:scale-95 shrink-0"
                      title="Sunumu Paylaş"
                    >
                      <Share2 className="size-3.5 text-slate-500" />
                      <span>{presCopy.share}</span>
                    </button>
                  </div>

                  {/* Hasta Etkileşim & Takip Şeridi */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 px-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {totalViews > 0 ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200/80 bg-cyan-50/80 px-2.5 py-1 text-[11px] font-bold text-cyan-800">
                          <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-cyan-500" />
                          </span>
                          <span>{presCopy.viewsCount(totalViews)}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500">
                          <span className="size-1.5 rounded-full bg-slate-300" />
                          <span>{presCopy.viewsCount(0)}</span>
                        </span>
                      )}

                      {formattedLastViewed && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
                          <Clock className="size-3 text-slate-400" />
                          <span>{presCopy.lastViewedPrefix} {formattedLastViewed}</span>
                        </span>
                      )}

                      {analytics?.accepted_signature && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          <CheckCircle2 className="size-3 text-emerald-600" />
                          <span>İmza: {analytics.accepted_signature}</span>
                        </span>
                      )}
                    </div>

                    {activeLink && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setShowRevokeConfirm(true)}
                        title="Paylaşım linkini sil"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition active:scale-95 shadow-2xs disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
            )}

            {/* 3. Klinik & Sunum Bilgileri Özeti */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3 text-xs">
              <div className="font-bold text-slate-800">{presCopy.clinicWelcomeTitle}</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-600">
                <div>
                  <span className="block font-medium text-slate-400 text-[10px]">{presCopy.responsibleDoctor}</span>
                  <span className="font-bold text-slate-900">{clinic.doctorName || "—"}</span>
                </div>
                <div>
                  <span className="block font-medium text-slate-400 text-[10px]">{presCopy.clinicName}</span>
                  <span className="font-bold text-slate-900">{clinic.name || "—"}</span>
                </div>
                <div>
                  <span className="block font-medium text-slate-400 text-[10px]">{presCopy.contactPhone}</span>
                  <span className="font-bold text-slate-900">{clinic.phone || "—"}</span>
                </div>
                <div>
                  <span className="block font-medium text-slate-400 text-[10px]">{presCopy.totalBudget}</span>
                  <span className="font-bold text-slate-900">
                    {currSymbol} {subtotal.toLocaleString(intlUiLocale)}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Taslağı Kilitleme ve Sunumları Oluşturma Onay Modalı */}
      {showConfirmLock && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-md transition-all duration-300"
          onClick={() => setShowConfirmLock(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 hidden size-11 items-center justify-center rounded-2xl bg-slate-900 text-white ring-8 ring-slate-100 sm:flex">
              <FileCheck2 className="size-5" />
            </div>

            <h3 className="text-base font-bold text-slate-900">
              Tedavi Planını Onaylamak İstiyor musunuz?
            </h3>

            {/* Genel Kredi & Düzenleme Kuralı */}
            <div className="mt-3.5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>Belge başına <strong>1 kredi</strong> kullanılır; PDF ve Web sunumu için ayrı limit düşmez.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="size-4 shrink-0 text-[#0b1f4d] mt-0.5" />
                <span>Kilitledikten sonra <strong>3 kez veya 3 gün</strong> içinde ücretsiz düzenleme yapabilirsiniz; hangisi önce dolarsa sonraki düzenlemede <strong>1 kredi daha</strong> düşer.</span>
              </div>
            </div>

            {/* Bu Belge İçin Kalan Hak / Kredi Bilgisi */}
            {!creditInfo.hasBeenCharged ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 p-3 text-xs text-amber-950 leading-relaxed">
                <Coins className="size-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-bold">Bu işlemde 1 kredi düşecek</p>
                  <p className="mt-0.5 text-[11px] text-amber-900/90">
                    Onay sonrasında bu belge için <strong>3 düzenleme hakkı</strong> ve <strong>3 gün</strong> ücretsiz güncelleme süresi başlar.
                  </p>
                </div>
              </div>
            ) : !creditInfo.needsCredit ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs text-emerald-950 leading-relaxed">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <p className="font-bold">Ek kredi düşmez (Ücretsiz güncelleme)</p>
                  <p className="mt-0.5 text-[11px] text-emerald-900/90">
                    Kalan hak: <strong>{creditInfo.remainingEdits} / {creditInfo.maxFreeEdits} düzenleme</strong> · Kalan süre: <strong>{creditInfo.remainingTimeLabel}</strong>
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200/80 bg-rose-50/80 p-3 text-xs text-rose-950 leading-relaxed">
                <AlertCircle className="size-4 shrink-0 text-rose-600 mt-0.5" />
                <div>
                  <p className="font-bold">Ücretsiz haklarınız doldu — 1 kredi düşecek</p>
                  <p className="mt-0.5 text-[11px] text-rose-900/90">
                    Bu belge için <strong>{creditInfo.expiredReason}</strong>. Yeniden onayladığınızda <strong>1 kredi daha</strong> kullanılır ve yeni <strong>3 hak / 3 gün</strong> süresi başlar.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                disabled={isLocking}
                onClick={() => setShowConfirmLock(false)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 sm:w-auto sm:py-2"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={isLocking}
                onClick={handleLockAndGenerate}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-98 disabled:opacity-50 sm:w-auto sm:py-2"
              >
                {isLocking ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin text-cyan-400" />
                    <span>Hazırlanıyor...</span>
                  </>
                ) : (
                  <>
                    <FileCheck2 className="size-3.5 text-emerald-400" />
                    <span>
                      {creditInfo.needsCredit
                        ? "Onayla ve 1 Kredi Kullan"
                        : "Onayla ve Güncelle"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Silme Onay Uyarısı Modalı */}
      {showRevokeConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs"
          onClick={() => setShowRevokeConfirm(false)}
        >
          <div
            className="w-full max-w-xs rounded-2xl border border-slate-100 bg-white p-5 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
              <Trash2 className="size-5" />
            </div>
            <h4 className="mt-3.5 text-sm font-bold text-slate-900">Emin misiniz?</h4>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
              Bu paylaşım linki iptal edildiğinde hasta artık bu bağlantıyla sunuma erişemeyecektir.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowRevokeConfirm(false)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setShowRevokeConfirm(false);
                  if (activeLink) {
                    handleRevoke(activeLink.id);
                  }
                }}
                className="w-full inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700 transition disabled:opacity-50"
              >
                {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                <span>Evet, Sil</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sunumu Paylaş Popup Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowShareModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Başlığı */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-xs">
                  <Share2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Sunumu Paylaş</h3>
                  <p className="text-xs text-slate-500">
                    Hastaya özel interaktif 3D tedavi sunumu bağlantısı
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* 1. Link ve Kopyala Kısmı */}
            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Sunum Bağlantısı
                </span>
                <span className="hidden rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 sm:inline-block">
                  Şifresiz Doğrudan Erişim
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-700 select-all focus:outline-hidden shadow-2xs"
                />

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 sm:flex-none inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-100 hover:text-slate-900 transition active:scale-95"
                    title="Linki kopyala"
                  >
                    {isCopied ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 text-slate-500" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>

                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-100 hover:text-slate-900 transition active:scale-95"
                    title="Yeni sekmede aç"
                  >
                    <ExternalLink className="size-3.5 text-slate-500" />
                    <span>Önizle</span>
                  </a>
                </div>
              </div>
            </div>

            {/* 2. Paylaşım Seçenekleri (WhatsApp, Instagram, QR Kod) */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Paylaşım Kanalları
              </span>

              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {/* WhatsApp */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(whatsappUrl, "_blank");
                  }}
                  className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/50 p-2.5 text-center shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 sm:p-4"
                >
                  <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-2xs transition-transform group-hover:scale-105 sm:size-11 sm:rounded-2xl">
                    <WhatsAppIcon className="size-5 sm:size-6" />
                  </div>
                  <div className="mt-1.5 text-[11px] font-bold text-slate-900 sm:mt-2.5 sm:text-xs">WhatsApp</div>
                </button>

                {/* Instagram */}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard?.writeText(shareUrl);
                      setShareToast("Link kopyalandı! Instagram açılıyor...");
                      setTimeout(() => setShareToast(null), 3000);
                    } catch (err) { }
                    window.open("https://www.instagram.com/direct/inbox/", "_blank");
                  }}
                  className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 p-2.5 text-center shadow-2xs transition hover:border-rose-300 hover:bg-rose-50 sm:p-4"
                >
                  <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white shadow-2xs transition-transform group-hover:scale-105 sm:size-11 sm:rounded-2xl">
                    <InstagramIcon className="size-5 sm:size-6" />
                  </div>
                  <div className="mt-1.5 text-[11px] font-bold text-slate-900 sm:mt-2.5 sm:text-xs">Instagram</div>
                </button>

                {/* QR Kod */}
                <button
                  type="button"
                  onClick={() => setShowQrInline((prev) => !prev)}
                  className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border p-2.5 text-center shadow-2xs transition sm:p-4 ${showQrInline
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50/60 hover:bg-slate-100/80 text-slate-900"
                    }`}
                >
                  <div
                    className={`flex size-9 items-center justify-center rounded-xl shadow-2xs transition-transform group-hover:scale-105 sm:size-11 sm:rounded-2xl ${showQrInline ? "bg-white text-slate-900" : "bg-slate-800 text-white"
                      }`}
                  >
                    <QrCode className="size-5 sm:size-6" />
                  </div>
                  <div className={`mt-1.5 text-[11px] font-bold sm:mt-2.5 sm:text-xs ${showQrInline ? "text-white" : "text-slate-900"}`}>
                    QR Kod
                  </div>
                </button>
              </div>

              {/* QR Kod Görüntüleme Alanı */}
              {showQrInline && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-center space-y-2 animate-in fade-in zoom-in-95 duration-150">
                  <div className="mx-auto size-44 bg-white rounded-2xl flex items-center justify-center border border-slate-200 p-3 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                        shareUrl
                      )}`}
                      alt="Hasta QR Kodu"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Hasta telefon kamerasını QR koda doğrultarak sunumu şifresiz ve doğrudan açabilir.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Paylaşım Toast Bildirimi */}
      {shareToast && (
        <div className="fixed bottom-4 left-4 right-4 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-2xl animate-in slide-in-from-bottom duration-200 sm:bottom-6 sm:left-auto sm:right-6">
          <Check className="size-4 text-emerald-400" />
          <span>{shareToast}</span>
        </div>
      )}
    </div>
  );
}
