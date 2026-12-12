package main

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

// Config is read once at start-up from the environment. Names match the old
// Next.js server so the Railway service keeps its variables.
type Config struct {
	Port           string
	StaticDir      string
	APIURL         string
	APITimeout     time.Duration
	SessionCookie  string
	SessionSecure  bool
	GeminiAPIKey   string
	MyMemoryEmail  string
	PDFRendererURL string
}

func loadConfig() (Config, error) {
	appURL := env("APP_URL", "")
	if appURL == "" {
		if d := env("RAILWAY_PUBLIC_DOMAIN", ""); d != "" {
			appURL = "https://" + d
		}
	}
	cfg := Config{
		Port:           env("PORT", "3000"),
		StaticDir:      env("STATIC_DIR", "out"),
		APIURL:         strings.TrimRight(firstNonEmpty(env("API_URL", ""), env("BACKEND_URL", ""), "http://localhost:8080"), "/"),
		APITimeout:     time.Duration(envInt("API_TIMEOUT_MS", 15000)) * time.Millisecond,
		SessionCookie:  env("SESSION_COOKIE", "tp_session"),
		SessionSecure:  envBool("SESSION_SECURE", strings.HasPrefix(appURL, "https://")),
		GeminiAPIKey:   env("GEMINI_API_KEY", ""),
		MyMemoryEmail:  env("MYMEMORY_EMAIL", ""),
		PDFRendererURL: strings.TrimRight(env("PDF_RENDERER_URL", ""), "/"),
	}
	// Railway private networking gives a bare host; the old server accepted that too.
	if !strings.Contains(cfg.APIURL, "://") {
		cfg.APIURL = "http://" + cfg.APIURL
	}
	u, err := url.Parse(cfg.APIURL)
	if err != nil {
		return cfg, fmt.Errorf("config: API_URL: %w", err)
	}
	// A bare *.railway.internal host means the backend's default port, as before.
	if u.Port() == "" && strings.HasSuffix(u.Hostname(), ".railway.internal") {
		u.Host += ":8080"
		cfg.APIURL = strings.TrimRight(u.String(), "/")
	}
	if st, err := os.Stat(cfg.StaticDir); err != nil || !st.IsDir() {
		return cfg, fmt.Errorf("config: STATIC_DIR %q is not a directory", cfg.StaticDir)
	}
	return cfg, nil
}

func env(key, def string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return def
}

func envInt(key string, def int) int {
	if n, err := strconv.Atoi(env(key, "")); err == nil && n > 0 {
		return n
	}
	return def
}

func envBool(key string, def bool) bool {
	switch strings.ToLower(env(key, "")) {
	case "1", "true", "yes":
		return true
	case "0", "false", "no":
		return false
	}
	return def
}

func firstNonEmpty(vs ...string) string {
	for _, v := range vs {
		if v != "" {
			return v
		}
	}
	return ""
}
