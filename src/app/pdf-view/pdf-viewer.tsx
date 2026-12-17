"use client";

import { useEffect, useState } from "react";

import { fileNameOf, isPdfResponse, routePdfRequest } from "./dispatch";

/**
 * Renders what the PDF route used to return: when a real PDF can be made
 * (renderer or backend PDF) it opens inline in the browser's PDF viewer so
 * the user sees it first and can download/print from there; otherwise the
 * print-ready HTML booklet replaces this page.
 */
export function PdfViewer() {
  const [message, setMessage] = useState("Belge hazırlanıyor...");
  const [pdfPreview, setPdfPreview] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;
    (async () => {
      const here = new URL(window.location.href);
      const res = await routePdfRequest(here.pathname + here.search);
      if (cancelled) return;
      if (!res) {
        setMessage("Belge bulunamadı.");
        return;
      }

      if (isPdfResponse(res)) {
        const rawBlob = await res.blob();
        if (cancelled) return;
        const pdfBlob =
          rawBlob.type === "application/pdf"
            ? rawBlob
            : new Blob([rawBlob], { type: "application/pdf" });
        const title = fileNameOf(res, "Tedavi-Plani.pdf");
        createdUrl = URL.createObjectURL(pdfBlob);
        document.title = title;
        setPdfPreview({ url: createdUrl, title });
        return;
      }

      const html = await res.text();
      if (!res.ok && !html.trimStart().startsWith("<")) {
        setMessage(res.status === 401 ? "Oturumunuz sona ermiş. Lütfen tekrar giriş yapın." : "Belge oluşturulamadı.");
        return;
      }
      writeDocument(html);
    })().catch(() => {
      if (!cancelled) setMessage("Belge oluşturulamadı.");
    });
    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, []);

  if (pdfPreview) {
    return (
      <iframe
        src={pdfPreview.url}
        title={pdfPreview.title}
        className="fixed inset-0 h-dvh w-dvw border-0 bg-slate-900"
      />
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 text-sm text-slate-500">
      {message}
    </main>
  );
}

function writeDocument(html: string) {
  document.open();
  document.write(html);
  document.close();
}
