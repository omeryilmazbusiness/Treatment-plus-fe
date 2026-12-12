import type { Metadata } from "next";

import { PdfViewer } from "./pdf-viewer";

export const metadata: Metadata = {
  title: "Tedavi Planı",
  robots: { index: false, follow: false },
};

/**
 * Served by the Go FE server for /api/plans/{id}/pdf and
 * /api/public/plans/{token}/pdf: builds the printable booklet in the browser.
 */
export default function PdfViewPage() {
  return <PdfViewer />;
}
