import { NextResponse, type NextRequest } from "next/server";
import React from "react";

import { getRuntime } from "@/bootstrap";
import { resolveActiveSession } from "@/platform/auth/session";
import { resolvePublicOrigin } from "@/platform/config/env";
import {
  inlineMediaUrls,
  renderHtmlToPdfBuffer,
} from "@/platform/pdf/render-html-to-pdf";
import {
  normalizeLocale,
  translatePlanAndClinicForPdf,
} from "@/platform/translate/dynamic-translate";
import {
  A4Document,
  TEMPLATE_META,
  resolveBookletConfig,
  resolvePdfDoctors,
  type PaletteKey,
  type PdfPlanData,
  type PdfToothCondition,
  type TemplateId,
  type TreatmentItem,
  type PlanVisit,
  type ToothFinding,
  type PdfDiscountItem,
  SAMPLE_CLINIC_HIGHLIGHTS,
  SAMPLE_CLINIC_HIGHLIGHTS_EN,
  SAMPLE_CLINIC_HIGHLIGHTS_AR,
  SAMPLE_CLINIC_HIGHLIGHTS_RU,
  SAMPLE_LAB_STATS,
  SAMPLE_LAB_STATS_EN,
  SAMPLE_LAB_STATS_AR,
  SAMPLE_LAB_STATS_RU,
} from "@/ui/pdf-templates";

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

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const runtime = getRuntime();
    const session = await resolveActiveSession(runtime.config, runtime.backend);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const backendUrl = runtime.config.api.url;
    const authHeaders = {
      Authorization: `Bearer ${session.accessToken}`,
    };

    const searchParams = request.nextUrl.searchParams;
    const wantsSummary = searchParams.get("format") === "summary" || searchParams.get("mode") === "summary";
    const pageParam = searchParams.get("page");
    const activePage = pageParam ? parseInt(pageParam, 10) : undefined;
    const wantsDownloadFile = searchParams.get("download") === "1";
    const shouldAutoPrint = searchParams.get("print") === "1";
    const isEmbed = searchParams.get("embed") === "1" || wantsDownloadFile;

    const [planRes, clinicRes] = await Promise.all([
      fetch(`${backendUrl}/v1/plans/${id}`, { headers: authHeaders }),
      fetch(`${backendUrl}/v1/clinic/settings`, { headers: authHeaders }).catch(() => null),
    ]);

    if (!planRes.ok) {
      return new NextResponse(
        `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8" /><title>Tedavi Planı Bulunamadı</title></head>
<body style="font-family: system-ui; text-align: center; padding: 4rem; background: #f8fafc;">
  <h2>Tedavi Planı Bulunamadı</h2>
  <p>İstenen tedavi planına erişilemedi.</p>
</body>
</html>`,
        { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    const rawPlan = await planRes.json();
    const rawClinicSettings = clinicRes && clinicRes.ok ? await clinicRes.json() : null;

    // 15. sayfadaki 3D simülasyon karekodu için geçerli hasta paylaşım token'ı hazırla
    const origin = resolvePublicOrigin(
      request.headers,
      request.nextUrl.origin,
      runtime.config.app.url
    );
    // PDF sahibi kullanıcının web sunumuna (/p/{token}) erişememesi için
    // her zaman yalnızca 3D simülasyona yetkili ("viz_only") bir token üret.
    let vizToken = "";
    try {
      const shareCreateRes = await fetch(`${backendUrl}/v1/plans/${id}/share`, {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl_hours: 720, scope: "viz_only" }),
      });
      if (shareCreateRes.ok) {
        const shareData = await shareCreateRes.json();
        if (shareData?.token) {
          vizToken = String(shareData.token);
        }
      }
    } catch {
      // ignore fallback
    }
    const shareUrl = "";
    const simulationUrl = vizToken
      ? `${origin}/viz/${vizToken}`
      : `${origin}/viz/demo-preview`;

    const resolvedLocale: "tr" | "en" | "ar" | "ru" =
      normalizeLocale(searchParams.get("locale")) ??
      normalizeLocale(rawPlan.locale) ??
      normalizeLocale(rawClinicSettings?.locale) ??
      "tr";
    const isEn = resolvedLocale === "en";
    const isAr = resolvedLocale === "ar";
    const isRu = resolvedLocale === "ru";

    const translated = await translatePlanAndClinicForPdf(
      rawPlan,
      rawClinicSettings,
      resolvedLocale
    );
    const plan = translated.plan as Record<string, any>;
    const clinicSettings = translated.clinicSettings as Record<string, any> | null;

    const formatVisitLabel = (raw: string | undefined, idx: number, kind: "visit" | "phase") => {
      const n = idx + 1;
      const trimmed = (raw || "").trim();
      const fmt = (num: number) =>
        kind === "phase"
          ? isAr ? `المرحلة ${num}` : isRu ? `Этап ${num}` : isEn ? `Phase ${num}` : `${num}. Aşama`
          : isAr ? `الزيارة ${num}` : isRu ? `Визит ${num}` : isEn ? `Visit ${num}` : `${num}. Seans`;
      if (!trimmed) return fmt(n);
      if (kind === "visit") {
        const m = /^(\d+)\.\s*(seans|ziyaret)$/i.exec(trimmed);
        if (m) return fmt(Number(m[1]));
      } else {
        const m = /^(\d+)\.\s*(aşama|asama|faz)$/i.exec(trimmed);
        if (m) return fmt(Number(m[1]));
      }
      return trimmed;
    };

    // Plan seanslarını (visits) hazırla
    const rawVisits: any[] = Array.isArray(plan.visits) ? plan.visits : [];
    const visitTitleById = new Map<string, string>();
    rawVisits.forEach((v: any, idx: number) => {
      if (v.id) {
        visitTitleById.set(String(v.id), formatVisitLabel(v.title, idx, "visit"));
      }
    });
    const defaultVisitId = rawVisits[0]?.id ? String(rawVisits[0].id) : undefined;
    const defaultVisitTitle = formatVisitLabel(rawVisits[0]?.title, 0, "visit");

    // Items mapping
    const rawItems = plan.items || [];
    const items: TreatmentItem[] = rawItems.map((it: any) => {
      const qty = it.quantity || 1;
      const unitPriceMajor = (Number(it.unit_price) || 0) / 100;
      const isPkg = Boolean(it.is_package || it.isPackage);
      const amountMajor = isPkg
        ? 0
        : it.amount !== undefined
        ? Number(it.amount)
        : unitPriceMajor * qty;
      const rawVId = it.visit_id || it.visitId;
      const vId = rawVId ? String(rawVId) : defaultVisitId;
      const vTitle =
        (vId && visitTitleById.get(vId)) ||
        it.visit_title ||
        it.session_label ||
        it.session ||
        defaultVisitTitle;

      return {
        name: it.treatment_name || it.name || (isEn ? "Treatment Item" : "Tedavi Kalemi"),
        treatmentName: it.treatment_name || it.name || (isEn ? "Treatment Item" : "Tedavi Kalemi"),
        session: vTitle,
        visitId: vId,
        toothNumber:
          it.tooth_number ||
          (Array.isArray(it.teeth) && it.teeth.length > 0 ? it.teeth.join(", ") : undefined),
        teeth: Array.isArray(it.teeth) ? it.teeth : undefined,
        quantity: qty,
        qty,
        unitPrice: unitPriceMajor,
        amount: amountMajor,
        description: it.description,
        isPackage: isPkg,
        category: it.category,
      };
    });

    const calculatedSubtotal = items.reduce((sum, it) => sum + (it.isPackage ? 0 : it.amount || 0), 0);
    const rawSub = plan.totals?.subtotal ?? plan.totals_subtotal;
    const subtotal =
      rawSub !== undefined && rawSub !== null && Number(rawSub) > 0
        ? Number(rawSub) / 100
        : calculatedSubtotal;

    const rawDiscounts: any[] = Array.isArray(plan.discounts) ? plan.discounts : [];
    const discounts: PdfDiscountItem[] = rawDiscounts.map((d: any) => ({
      id: d.id ? String(d.id) : undefined,
      label: d.label || (isEn ? "Discount" : "İndirim"),
      amount: (Number(d.amount) || 0) / 100,
    }));
    const calculatedDiscount = discounts.reduce((sum, d) => sum + (d.amount || 0), 0);
    const rawDisc = plan.totals?.discount ?? plan.totals_discount;
    const discountTotal =
      rawDisc !== undefined && rawDisc !== null && Number(rawDisc) > 0
        ? Number(rawDisc) / 100
        : calculatedDiscount;

    const rawGrand = plan.totals?.grand ?? plan.totals_grand;
    const grandTotal =
      rawGrand !== undefined && rawGrand !== null && (Number(rawGrand) > 0 || calculatedSubtotal === 0)
        ? Number(rawGrand) / 100
        : Math.max(0, subtotal - discountTotal);

    // Gerçek hasta seanslarını (visits) oluştur
    const visits: PlanVisit[] =
      rawVisits.length > 0
        ? rawVisits.map((v: any, vIdx: number) => {
            const vIdStr = v.id ? String(v.id) : `v-${vIdx + 1}`;
            const vTitleStr = formatVisitLabel(v.title, vIdx, "visit");
            const vItems = items.filter((it) => {
              if (it.visitId && v.id) {
                return it.visitId === vIdStr;
              }
              if (it.session && v.title && it.session === v.title) {
                return true;
              }
              if (vIdx === 0 && (!it.visitId || !visitTitleById.has(it.visitId))) {
                return true;
              }
              return false;
            });
            const chartTeeth = Array.isArray(v.chart_teeth)
              ? v.chart_teeth
              : Array.isArray(v.chartTeeth)
              ? v.chartTeeth
              : [];

            return {
              id: vIdStr,
              title: vTitleStr,
              phaseLabel: formatVisitLabel(v.phase_label || v.phaseLabel, vIdx, "phase"),
              visitDate: v.visit_date || v.visitDate || undefined,
              healingPeriod: v.healing_note || v.healingNote || undefined,
              chartTeeth,
              items: vItems,
              subtotal: vItems.reduce((s, it) => s + (it.isPackage ? 0 : it.amount || 0), 0),
              note: v.healing_note || v.healingNote || undefined,
            };
          })
        : [
            {
              id: "v1",
              title: isAr
                ? "الزيارة 1: العلاجات المخططة"
                : isRu
                ? "Визит 1: Запланированные процедуры"
                : isEn
                ? "Visit 1: Planned Treatments"
                : "1. Seans: Planlanan Tedaviler",
              phaseLabel: formatVisitLabel(undefined, 0, "phase"),
              items,
              subtotal,
            },
          ];

    // Doktorun girdiği gerçek diş teşhislerini (situation.tooth_findings) hazırla
    const rawSituation = plan.situation || {};
    const rawToothFindings: any[] =
      rawSituation.tooth_findings || rawSituation.toothFindings || [];

    const toothConditions: Record<string, PdfToothCondition> = {};
    const diagnoses: ToothFinding[] = [];

    for (const tf of rawToothFindings) {
      const tooth = String(tf.tooth || tf.toothNumber || "").trim();
      const status = String(tf.status || tf.condition || "intact")
        .trim()
        .toLowerCase();
      if (!tooth) continue;
      toothConditions[tooth] = status as PdfToothCondition;
      diagnoses.push({
        toothNumber: tooth,
        condition: tf.note || status,
        note: tf.note,
        status: status as ToothFinding["status"],
      });
    }

    const generalDiagnoses: string[] = Array.from(
      new Set([
        ...(Array.isArray(rawSituation.general_diagnoses)
          ? rawSituation.general_diagnoses
          : Array.isArray(rawSituation.generalDiagnoses)
          ? rawSituation.generalDiagnoses
          : []),
        ...(Array.isArray(plan.diagnoses) ? plan.diagnoses : []),
      ])
    )
      .map((d) => String(d || "").trim())
      .filter(Boolean);

    const xrayUrl = getMediaUrl(rawSituation.xray_key || rawSituation.xrayKey);

    const highlights =
      clinicSettings?.highlights && clinicSettings.highlights.length >= 4
        ? clinicSettings.highlights
        : isAr
        ? SAMPLE_CLINIC_HIGHLIGHTS_AR
        : isRu
        ? SAMPLE_CLINIC_HIGHLIGHTS_RU
        : isEn
        ? SAMPLE_CLINIC_HIGHLIGHTS_EN
        : SAMPLE_CLINIC_HIGHLIGHTS;

    const resolvedDoctors = resolvePdfDoctors({
      planDoctors: Array.isArray(plan.situation?.doctors)
        ? plan.situation.doctors
        : undefined,
      planDoctor: plan.situation?.doctor,
      clinicTeam: Array.isArray(clinicSettings?.team)
        ? clinicSettings.team
        : undefined,
      clinicDoctor: clinicSettings?.doctor,
      resolveMediaUrl: getMediaUrl,
    });
    const primaryDoctor = resolvedDoctors[0];
    const activeDoctorNames = resolvedDoctors
      .map((d) => d.name)
      .filter(Boolean)
      .join(", ");

    const labStats =
      clinicSettings?.lab?.stats && clinicSettings.lab.stats.length >= 4
        ? clinicSettings.lab.stats
        : isAr
        ? SAMPLE_LAB_STATS_AR
        : isRu
        ? SAMPLE_LAB_STATS_RU
        : isEn
        ? SAMPLE_LAB_STATS_EN
        : SAMPLE_LAB_STATS;

    const requestedTemplate =
      searchParams.get("template") ||
      searchParams.get("templateId") ||
      plan.situation?.template_id ||
      plan.situation?.templateId ||
      clinicSettings?.template_id ||
      clinicSettings?.templateId ||
      "klinik-minimal";

    const pdfPlanData: PdfPlanData = {
      templateId: requestedTemplate as TemplateId,
      paletteKey: (clinicSettings?.palette || plan.palette || "navy") as PaletteKey,
      palette: (clinicSettings?.palette || plan.palette || "navy") as PaletteKey,
      clinicName: clinicSettings?.name || "Wise Dental Clinic",
      slogan: clinicSettings?.slogan || (isEn ? "Where Precision Meets Aesthetic Perfection" : "Gülüşünüz Estetikle Buluşuyor"),
      logoUrl: getMediaUrl(clinicSettings?.logo_key || clinicSettings?.logoKey) || "",
      coverUrl: getMediaUrl(clinicSettings?.cover_key || clinicSettings?.coverKey),
      aboutImageUrl: getMediaUrl(clinicSettings?.about_key || clinicSettings?.aboutKey),
      coordinatorPhotoUrl: getMediaUrl(
        clinicSettings?.coordinator_key || clinicSettings?.coordinatorKey
      ),
      patientPhotoUrl: getMediaUrl(
        clinicSettings?.smile_result_key || clinicSettings?.smileResultKey
      ),
      labImageUrl: getMediaUrl(clinicSettings?.lab?.image_key || clinicSettings?.lab?.imageKey),
      hotelImageUrl: getMediaUrl(clinicSettings?.hotel?.image_key || clinicSettings?.hotel?.imageKey),
      awardImageUrl: getMediaUrl(
        (clinicSettings?.awards?.badge_keys || clinicSettings?.awards?.badgeKeys)?.[0]
      ),
      phone: clinicSettings?.phone || "+90 (212) 555 0199",
      email: clinicSettings?.email || "info@klinik.com",
      website: clinicSettings?.website || "www.klinik.com",
      address: clinicSettings?.address || (isEn ? "Bagdat Avenue, Istanbul" : "Bağdat Caddesi, Kadıköy, İstanbul"),
      doctorName:
        activeDoctorNames ||
        clinicSettings?.signer_name ||
        clinicSettings?.signerName ||
        "Dr. Dt. Selin Arslan",
      doctorTitle:
        primaryDoctor?.title ||
        clinicSettings?.signer_title ||
        clinicSettings?.signerTitle ||
        (isEn ? "Chief Oral Surgeon & Medical Director" : "Ağız ve Çene Cerrahisi Uzmanı"),
      doctorSubtitle: primaryDoctor?.subtitle,
      doctorBio: primaryDoctor?.bio,
      doctorPhotoUrl: primaryDoctor?.photoUrl ?? null,
      doctorStats: primaryDoctor?.stats,
      doctors: resolvedDoctors.length > 0 ? resolvedDoctors : undefined,
      aboutText: clinicSettings?.about_text || clinicSettings?.aboutText,
      highlights,
      labStats,
      hotelDetails: clinicSettings?.hotel,
      patientName: plan.patient?.name || (isEn ? "Valued Patient" : "Sayın Hastamız"),
      planNo: `#TP-${id.slice(0, 8).toUpperCase()}`,
      dateStr: new Date(plan.created_at || Date.now()).toLocaleDateString(
        isAr ? "ar-SA" : isRu ? "ru-RU" : isEn ? "en-US" : "tr-TR",
        { day: "numeric", month: "long", year: "numeric" }
      ),
      locale: resolvedLocale,
      currency: (plan.currency || clinicSettings?.currency || "TRY") as "TRY" | "EUR" | "USD",
      welcomeText: clinicSettings?.welcome_body || clinicSettings?.welcomeBody || "",
      welcomeBody: clinicSettings?.welcome_body || clinicSettings?.welcomeBody || "",
      kvkkText: clinicSettings?.legal || "",
      legalText: clinicSettings?.legal || "",
      showMotifs: clinicSettings?.show_motifs !== false && clinicSettings?.showMotifs !== false,
      format: wantsSummary ? "summary" : "booklet",
      activePage: activePage,
      xrayUrl,
      items,
      discounts,
      subtotal,
      discountTotal,
      grandTotal,
      visits,
      toothConditions,
      generalDiagnoses,
      diagnoses,
      shareUrl,
      simulationUrl,
    };

    const templateMeta =
      TEMPLATE_META.find((t) => t.id === pdfPlanData.templateId) || TEMPLATE_META[0];
    const totalBookletPages = resolveBookletConfig(pdfPlanData).totalPages;

    const { renderToStaticMarkup } = await import("react-dom/server");
    const renderedDoc = renderToStaticMarkup(
      React.createElement(A4Document, { data: pdfPlanData })
    );

    const html = `<!DOCTYPE html>
<html lang="${pdfPlanData.locale}" ${isAr ? 'dir="rtl"' : ""}>
<head>
  <meta charset="utf-8" />
  ${origin ? `<base href="${origin}/" />` : ""}
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pdfPlanData.clinicName} - ${pdfPlanData.patientName} - ${
    isAr ? "خطة العلاج" : isRu ? "План лечения" : isEn ? "Treatment Presentation" : "Hasta Tedavi Sunumu"
  }</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Dancing+Script:wght@500;700&family=Playfair+Display:ital,wght@0,500;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page {
      size: 210mm 297mm;
      margin: 0 !important;
    }
    *, *::before, *::after {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #0f172a;
      font-family: ${isAr ? "'Cairo', " : ""}'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      width: 100%;
      min-height: 100%;
    }
    .a4-document-root {
      width: 210mm !important;
      margin: 24px auto !important;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45);
    }
    .a4-page {
      width: 210mm !important;
      min-height: 297mm !important;
      height: 297mm !important;
      max-height: 297mm !important;
      page-break-after: always !important;
      break-after: page !important;
      position: relative !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
    }
    tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    .grid-cols-16 {
      grid-template-columns: repeat(16, minmax(0, 1fr)) !important;
    }
    @media screen and (max-width: 860px) {
      body {
        padding-top: 56px !important;
        padding-bottom: 24px !important;
      }
      .a4-document-root {
        max-width: 100vw !important;
        margin: 0 auto !important;
        overflow-x: auto;
      }
    }
    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 210mm !important;
      }
      .no-print {
        display: none !important;
      }
      .a4-document-root {
        box-shadow: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .a4-booklet-container {
        gap: 0 !important;
        display: block !important;
      }
      .a4-page {
        box-shadow: none !important;
        margin: 0 !important;
        page-break-after: always !important;
        break-after: page !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col items-center justify-start py-8 print:py-0">
  ${!isEmbed ? `
  <div class="no-print fixed top-4 z-50 flex items-center gap-4 bg-slate-900/95 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-slate-700/80 shadow-2xl text-white">
    <div class="flex items-center gap-2">
      <span class="size-2 rounded-full bg-emerald-400 animate-pulse"></span>
      <span class="text-xs font-bold">${pdfPlanData.clinicName}</span>
      <span class="text-xs text-slate-400">• ${templateMeta.name}</span>
      <span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-bold">
        ${
          wantsSummary
            ? isAr ? "ملخص صفحة واحدة" : isRu ? "1-страничный обзор" : isEn ? "1-Page Summary" : "1 Sayfa Özet"
            : isAr
            ? `كتيب من ${totalBookletPages} صفحة`
            : isRu
            ? `${totalBookletPages}-страничный буклет`
            : isEn
            ? `${totalBookletPages}-Page Booklet`
            : `${totalBookletPages} Sayfa Kitapçık`
        }
      </span>
    </div>
    <div class="h-4 w-px bg-slate-700"></div>
    <button onclick="window.print()" class="cursor-pointer bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5 active:scale-95">
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      <span>${
        isAr ? "حفظ كـ PDF / طباعة" : isRu ? "Сохранить как PDF / Печать" : isEn ? "Save as PDF / Print" : "PDF Olarak Kaydet / Yazdır"
      }</span>
    </button>
  </div>
  ` : ""}

  <div class="print:my-0">
    ${renderedDoc}
  </div>

  <script>
    ${shouldAutoPrint ? `window.onload = function() { setTimeout(function() { window.print(); }, 400); };` : ""}
  </script>
</body>
</html>`;

    if (wantsDownloadFile) {
      const safeName = `${pdfPlanData.clinicName || "Tedavi"}-${pdfPlanData.patientName || "Plani"}-Tedavi-Plani`
        .replace(/[^a-zA-Z0-9\u00C0-\u024F\u0400-\u04FF\u0600-\u06FF_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "Tedavi-Plani";
      const asciiFallback = safeName.replace(/[^\x20-\x7E]/g, "") || "treatment-plan";
      const disposition = `attachment; filename="${asciiFallback}.pdf"; filename*=UTF-8''${encodeURIComponent(safeName)}.pdf`;

      const htmlWithMedia = await inlineMediaUrls(html, backendUrl, authHeaders);
      const pdfBuf = await renderHtmlToPdfBuffer(htmlWithMedia);
      if (pdfBuf) {
        return new NextResponse(new Uint8Array(pdfBuf), {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": disposition,
            "Cache-Control": "no-store",
          },
        });
      }

      // Fallback: Go backend binary PDF
      try {
        const backendPdfRes = await fetch(`${backendUrl}/v1/plans/${id}/pdf?download=1`, {
          headers: authHeaders,
        });
        if (backendPdfRes.ok) {
          const fallbackBytes = await backendPdfRes.arrayBuffer();
          return new NextResponse(fallbackBytes, {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": disposition,
              "Cache-Control": "no-store",
            },
          });
        }
      } catch {
        // fall through to HTML
      }
    }

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch (err: any) {
    console.error("PDF generation route error:", err);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
