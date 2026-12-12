import { requestFor } from "@/platform/next-compat";

/**
 * POST /api/auth/{login,google} used to be Next route handlers; they now run
 * in the browser and talk to /v1/auth/* (the Go FE server keeps the tokens in
 * the session cookie). Same request and response as before.
 */
export async function postAuthRoute(
  route: "login" | "google",
  init: { headers?: HeadersInit; body: string }
): Promise<Response> {
  const url = new URL(`/api/auth/${route}`, window.location.origin);
  const req = requestFor(url, { method: "POST", headers: init.headers, body: init.body });
  const { POST } =
    route === "login" ? await import("./login-route") : await import("./google-route");
  return POST(req);
}
