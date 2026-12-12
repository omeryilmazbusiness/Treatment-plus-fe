import { requestFor } from "./compat";

/**
 * Builds the response the old `/api/plans/{id}/pdf` and
 * `/api/public/plans/{token}/pdf` route handlers returned, in the browser.
 * Returns null when the URL is neither.
 */
export async function routePdfRequest(href: string): Promise<Response | null> {
  const url = new URL(href, window.location.origin);
  const plan = url.pathname.match(/^\/api\/plans\/([^/]+)\/pdf\/?$/);
  if (plan?.[1]) {
    const { GET } = await import("./plan-route");
    return GET(requestFor(url), { params: Promise.resolve({ id: decodeURIComponent(plan[1]) }) });
  }
  const pub = url.pathname.match(/^\/api\/public\/plans\/([^/]+)\/pdf\/?$/);
  if (pub?.[1]) {
    const { GET } = await import("./public-plan-route");
    return GET(requestFor(url), { params: Promise.resolve({ token: decodeURIComponent(pub[1]) }) });
  }
  return null;
}

export function isPdfResponse(res: Response): boolean {
  return (res.headers.get("Content-Type") ?? "").includes("application/pdf");
}

/** File name from a Content-Disposition header, if any. */
export function fileNameOf(res: Response, fallback: string): string {
  const cd = res.headers.get("Content-Disposition") ?? "";
  const star = cd.match(/filename\*=UTF-8''([^;]+)/i);
  if (star?.[1]) {
    try {
      return decodeURIComponent(star[1]);
    } catch {
      // fall through
    }
  }
  const plain = cd.match(/filename="([^"]+)"/i);
  return plain?.[1] ?? fallback;
}

export function saveBlob(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
}
