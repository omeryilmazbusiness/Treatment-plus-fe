/**
 * Browser stand-ins for the Next server helpers the former Server Actions used.
 * The app is a static export now: there is no server cache to revalidate, and a
 * redirect is a full navigation (the Go FE server re-checks the session).
 */

/** No server cache in a static export; kept so call sites read the same. */
export function revalidatePath(_path?: string, _type?: "layout" | "page"): void {}

export class RedirectSignal extends Error {
  constructor(readonly url: string) {
    super(`redirect:${url}`);
    this.name = "RedirectSignal";
  }
}

/** Navigate away. Throws so the caller stops, like Next's redirect(). */
export function redirect(url: string): never {
  if (typeof window !== "undefined") window.location.assign(url);
  throw new RedirectSignal(url);
}

/**
 * Navigate away and stay pending until the page unloads, so a form using this
 * as its action keeps its pending state instead of reporting an error.
 */
export function navigateTo(url: string): Promise<never> {
  if (typeof window !== "undefined") window.location.assign(url);
  return new Promise<never>(() => {});
}
