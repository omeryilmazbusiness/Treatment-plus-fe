/**
 * HTML -> PDF through the Go FE server (`POST /bff/pdf`), which forwards to an
 * external Chromium renderer when PDF_RENDERER_URL is set. Returns null when no
 * renderer is configured or it fails, so callers fall back (backend PDF, then
 * the browser's own print-to-PDF).
 */
export async function renderHtmlToPdfBuffer(html: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch("/bff/pdf", {
      method: "POST",
      headers: { "Content-Type": "text/html; charset=utf-8" },
      body: html,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    return buf.length > 0 ? buf : null;
  } catch {
    return null;
  }
}

/**
 * Media URLs stay relative: the Go server adds a <base href> before rendering,
 * so the renderer loads /api/media/... from this site.
 */
export async function inlineMediaUrls(
  html: string,
  _backendUrl: string,
  _authHeaders: Record<string, string>
): Promise<string> {
  return html;
}
