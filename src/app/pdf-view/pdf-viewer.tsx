"use client";

import { useEffect, useState } from "react";

import { fileNameOf, isPdfResponse, routePdfRequest, saveBlob } from "./dispatch";

/**
 * Renders what the PDF route used to return: the print-ready HTML document
 * replaces this page; with ?download=1 a real PDF is saved first when one can
 * be made (renderer or backend PDF), otherwise the print dialog opens.
 */
export function PdfViewer() {
  const [message, setMessage] = useState("Belge hazırlanıyor...");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const here = new URL(window.location.href);
      const res = await routePdfRequest(here.pathname + here.search);
      if (cancelled) return;
      if (!res) {
        setMessage("Belge bulunamadı.");
        return;
      }

      if (isPdfResponse(res)) {
        saveBlob(await res.blob(), fileNameOf(res, "Tedavi-Plani.pdf"));
        // Then show the booklet itself so the tab is not left blank.
        here.searchParams.delete("download");
        const preview = await routePdfRequest(here.pathname + here.search);
        if (preview && !cancelled) writeDocument(await preview.text());
        return;
      }

      let html = await res.text();
      if (!res.ok && !html.trimStart().startsWith("<")) {
        setMessage(res.status === 401 ? "Oturumunuz sona ermiş. Lütfen tekrar giriş yapın." : "Belge oluşturulamadı.");
        return;
      }
      if (here.searchParams.get("download") === "1" && res.ok) {
        // No PDF could be made on the server: let the browser save it as PDF.
        html = html.replace(
          "</body>",
          "<script>window.addEventListener('load',function(){setTimeout(function(){window.print()},600)})</script></body>"
        );
      }
      writeDocument(html);
    })().catch(() => {
      if (!cancelled) setMessage("Belge oluşturulamadı.");
    });
    return () => {
      cancelled = true;
    };
  }, []);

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
