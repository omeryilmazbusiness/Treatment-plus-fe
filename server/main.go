// Command server serves the statically exported Treatment Plus FE and is its
// thin backend-for-frontend: it keeps the session in an httpOnly cookie and
// proxies /v1 to the Go API with the user's bearer token.
package main

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	cfg, err := loadConfig()
	if err != nil {
		slog.Error("start", "err", err)
		os.Exit(1)
	}

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           newHandler(cfg),
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		_ = srv.Shutdown(shutdown)
	}()

	slog.Info("listening", "addr", srv.Addr, "api", cfg.APIURL, "static", cfg.StaticDir)
	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		slog.Error("serve", "err", err)
		os.Exit(1)
	}
}

func newHandler(cfg Config) http.Handler {
	client := &http.Client{
		Timeout: cfg.APITimeout,
		Transport: &http.Transport{
			Proxy:               http.ProxyFromEnvironment,
			DialContext:         (&net.Dialer{Timeout: 5 * time.Second, KeepAlive: 30 * time.Second}).DialContext,
			MaxIdleConnsPerHost: 32,
			IdleConnTimeout:     90 * time.Second,
		},
	}
	sess := newSessions(cfg, client)
	api := newAPIProxy(cfg, sess, client)
	// The reverse proxy streams uploads and downloads, so it must not share the
	// client's whole-request timeout.
	api.rp.Transport = client.Transport
	api.media.Transport = client.Transport

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /readyz", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()
		req, _ := http.NewRequestWithContext(ctx, http.MethodGet, cfg.APIURL+"/readyz", nil)
		if res, err := client.Do(req); err == nil {
			res.Body.Close()
			if res.StatusCode == http.StatusOK {
				writeJSON(w, http.StatusOK, map[string]any{"status": "ok", "checks": map[string]string{"api": "ok"}})
				return
			}
		}
		writeJSON(w, http.StatusServiceUnavailable, map[string]any{"status": "not_ready", "checks": map[string]string{"api": "unreachable"}})
	})
	mux.Handle("/v1/", api)
	registerMCPRoutes(mux, newMCPProxy(cfg, client.Transport))
	mux.HandleFunc("/api/media/", api.ServeMedia)
	mux.HandleFunc("GET /bff/session", sess.serveInfo)
	mux.Handle("/bff/translate", newTranslator(cfg))
	mux.Handle("/bff/pdf", newPDFRenderer(cfg))
	mux.Handle("/", &staticSite{dir: cfg.StaticDir, sessions: sess, api: api})

	return securityHeaders(mux)
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "SAMEORIGIN")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("X-DNS-Prefetch-Control", "off")
		if hasPathPrefix(r.URL.Path, "/p", "/viz") {
			h.Set("Cache-Control", "no-store")
		}
		if hasPathPrefix(r.URL.Path, noIndexPrefixes...) {
			h.Set("X-Robots-Tag", "noindex, nofollow, noarchive")
		}
		next.ServeHTTP(w, r)
	})
}

// noIndexPrefixes are never for search engines: patient plans (PHI), the
// signed-in panels, PDF booklets and the API.
var noIndexPrefixes = []string{
	"/p", "/viz", "/app", "/admin", "/setup", "/login", "/terms",
	"/pdf-view", "/api", "/v1", "/bff", "/mcp", "/oauth",
}

// hasPathPrefix reports whether p is one of prefixes or lies under one.
func hasPathPrefix(p string, prefixes ...string) bool {
	for _, prefix := range prefixes {
		if p == prefix || strings.HasPrefix(p, prefix+"/") {
			return true
		}
	}
	return false
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
