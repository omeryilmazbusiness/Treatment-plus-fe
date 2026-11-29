export type AppEnv = "local" | "test" | "staging" | "production";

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
  session: {
    cookie: string;
    secure: boolean;
  };
};

export function loadConfig(): Config {
  const isRailway = Boolean(
    process.env.RAILWAY_ENVIRONMENT ||
      process.env.RAILWAY_ENVIRONMENT_NAME ||
      process.env.RAILWAY_PROJECT_ID ||
      process.env.RAILWAY_PUBLIC_DOMAIN
  );

  const env = (read("APP_ENV") || (isRailway ? "production" : "local")) as AppEnv;

  const rawApiUrl = read("API_URL") || read("BACKEND_URL") || "http://localhost:8080";
  const apiUrl = normalizeApiUrl(rawApiUrl);
  if (!apiUrl) {
    throw new Error("config: API_URL is required");
  }

  const rawAppUrl =
    read("APP_URL") ||
    (read("RAILWAY_PUBLIC_DOMAIN") ? `https://${read("RAILWAY_PUBLIC_DOMAIN")}` : "") ||
    "http://localhost:3000";
  const appUrl = normalizePublicUrl(rawAppUrl);

  return {
    app: {
      name: read("APP_NAME", "treatment-plus-fe") ?? "treatment-plus-fe",
      env,
      url: appUrl,
    },
    api: {
      url: apiUrl,
      timeoutMs: int("API_TIMEOUT_MS", 15000),
    },
    session: {
      cookie: read("SESSION_COOKIE", "tp_session") ?? "tp_session",
      secure: bool("SESSION_SECURE", appUrl.startsWith("https://")),
    },
  };
}

export function isLocal(cfg: Config): boolean {
  return cfg.app.env === "local" || cfg.app.env === "test";
}

export function resolvePublicOrigin(
  headers: Headers,
  fallbackOrigin: string,
  configuredAppUrl: string
): string {
  const fwdHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const fwdProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (fwdHost) {
    const proto = fwdProto || (fwdHost.startsWith("localhost") ? "http" : "https");
    return stripSlash(`${proto}://${fwdHost}`);
  }
  if (configuredAppUrl && !configuredAppUrl.includes("localhost")) {
    return stripSlash(configuredAppUrl);
  }
  return stripSlash(fallbackOrigin || configuredAppUrl);
}

function normalizeApiUrl(raw: string): string {
  const trimmed = stripSlash(raw.trim());
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  // Railway private networking (e.g. ${{treatment-plus-be.RAILWAY_PRIVATE_DOMAIN}})
  if (trimmed.endsWith(".railway.internal")) {
    return `http://${trimmed}:8080`;
  }
  if (
    trimmed.includes(".railway.internal:") ||
    trimmed.startsWith("localhost") ||
    trimmed.startsWith("127.0.0.1")
  ) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

function normalizePublicUrl(raw: string): string {
  const trimmed = stripSlash(raw.trim());
  if (!trimmed) return "http://localhost:3000";
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("localhost") || trimmed.startsWith("127.0.0.1")) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

function read(key: string, fallback = ""): string | undefined {
  const value = process.env[key]?.trim();
  return value || fallback || undefined;
}

function int(key: string, fallback: number): number {
  const raw = process.env[key]?.trim();
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

function bool(key: string, fallback: boolean): boolean {
  const raw = process.env[key]?.trim().toLowerCase();
  if (!raw) return fallback;
  if (["1", "true", "yes", "on"].includes(raw)) return true;
  if (["0", "false", "no", "off"].includes(raw)) return false;
  return fallback;
}

function stripSlash(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}
