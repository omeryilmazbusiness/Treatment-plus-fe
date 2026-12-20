package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestMCPProxy_ForwardsConnectorEndpointsUnchanged(t *testing.T) {
	var gotPath, gotAuth, gotCookie string
	api := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath, gotAuth, gotCookie = r.URL.Path, r.Header.Get("Authorization"), r.Header.Get("Cookie")
		_, _ = io.Copy(io.Discard, r.Body)
		http.SetCookie(w, &http.Cookie{Name: "tp_mcp_csrf", Value: "abc", Path: "/oauth/authorize"})
		w.Header().Set("Location", "https://claude.ai/api/mcp/auth_callback?code=1")
		w.WriteHeader(http.StatusFound)
	}))
	defer api.Close()
	h := newHandler(Config{Port: "0", StaticDir: t.TempDir(), APIURL: api.URL, APITimeout: 5 * time.Second, SessionCookie: "tp_session"})

	for _, p := range []string{"/mcp", "/oauth/authorize", "/oauth/token", "/.well-known/oauth-authorization-server", "/.well-known/oauth-protected-resource"} {
		req := httptest.NewRequest("POST", p, strings.NewReader("x=1"))
		req.Header.Set("Authorization", "Bearer mcp-token")
		req.AddCookie(&http.Cookie{Name: "tp_mcp_csrf", Value: "abc"})
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		if rec.Code != http.StatusFound || gotPath != p {
			t.Fatalf("%s: code=%d forwardedPath=%q", p, rec.Code, gotPath)
		}
		if gotAuth != "Bearer mcp-token" || !strings.Contains(gotCookie, "tp_mcp_csrf=abc") {
			t.Fatalf("%s: auth/cookie not forwarded (%q, %q)", p, gotAuth, gotCookie)
		}
		if !strings.Contains(rec.Header().Get("Set-Cookie"), "tp_mcp_csrf=abc") {
			t.Fatalf("%s: Set-Cookie dropped", p)
		}
		if !strings.HasPrefix(rec.Header().Get("Location"), "https://claude.ai/") {
			t.Fatalf("%s: Location rewritten", p)
		}
	}
}
