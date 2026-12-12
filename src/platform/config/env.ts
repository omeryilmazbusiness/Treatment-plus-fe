export type AppEnv = "local" | "test" | "staging" | "production";

/**
 * Runtime config in the browser. The FE is a static export served by the Go
 * server (server/), so the API lives on this same origin: `api.url` is "" and
 * every call goes to `/v1/...`, which the Go server proxies to the BE with the
 * session's bearer token. The real API_URL never reaches the browser.
 */
export type Config = {
  app: {
    name: string;
    env: AppEnv;
    url: string;
  };
  api: {
    url: string;
    timeoutMs: number;
  };
};

export function loadConfig(): Config {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const isLocalHost = /^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(origin);
  return {
    app: {
      name: "treatment-plus-fe",
      env: isLocalHost ? "local" : "production",
      url: origin,
    },
    api: {
      url: "",
      timeoutMs: 15000,
    },
  };
}

export function isLocal(cfg: Config): boolean {
  return cfg.app.env === "local" || cfg.app.env === "test";
}

/** Public origin for links printed into documents: this site's own origin. */
export function resolvePublicOrigin(
  _headers: Headers,
  fallbackOrigin: string,
  configuredAppUrl: string
): string {
  const origin = fallbackOrigin || configuredAppUrl;
  return origin.endsWith("/") ? origin.slice(0, -1) : origin;
}
