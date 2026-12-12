/**
 * Lets the former Next route handlers run in the browser unchanged: a
 * "response" is a plain Fetch API Response, a "request" a plain Request
 * (plus `nextUrl` for handlers that read query parameters).
 */
export class NextResponse extends Response {
  static override json(data: unknown, init?: ResponseInit): Response {
    const headers = new Headers(init?.headers);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    return new Response(JSON.stringify(data), { ...init, headers });
  }
}

export type NextRequest = Request & { nextUrl: URL };

export function requestFor(url: URL, init?: RequestInit): NextRequest {
  return Object.assign(new Request(url, init), { nextUrl: url });
}
