package main

import (
	"log/slog"
	"net/http"
	"net/http/httputil"
	"net/url"
)

// newMCPProxy forwards the Claude connector endpoints (/mcp, /oauth/*, OAuth discovery) to the
// Go API unchanged. Unlike the /v1 proxy it keeps Set-Cookie (the consent page's CSRF cookie) and
// never attaches the browser session's bearer token: the connector has its own OAuth tokens.
func newMCPProxy(cfg Config, rt http.RoundTripper) http.Handler {
	target, _ := url.Parse(cfg.APIURL)
	return &httputil.ReverseProxy{
		Transport: rt,
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.SetXForwarded()
			pr.Out.Host = target.Host
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			slog.Warn("mcp proxy", "path", r.URL.Path, "err", err)
			writeAPIError(w, http.StatusServiceUnavailable, "unavailable", "api unreachable")
		},
	}
}

func registerMCPRoutes(mux *http.ServeMux, h http.Handler) {
	mux.Handle("/mcp", h)
	mux.Handle("/oauth/", h)
	mux.Handle("/.well-known/oauth-protected-resource", h)
	mux.Handle("/.well-known/oauth-protected-resource/mcp", h)
	mux.Handle("/.well-known/oauth-authorization-server", h)
}
