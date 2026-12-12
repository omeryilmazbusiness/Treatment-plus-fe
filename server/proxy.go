package main

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strconv"
	"strings"
)

// tokenIssuingPaths answer with {user, workspace, tokens}. The FE server keeps
// the tokens in the cookie and blanks them in what the browser gets.
var tokenIssuingPaths = map[string]bool{
	"/v1/auth/login":    true,
	"/v1/auth/register": true,
	"/v1/auth/google":   true,
	"/v1/auth/refresh":  true,
}

const maxAuthBody = 1 << 20

type apiProxy struct {
	cfg      Config
	sessions *sessions
	client   *http.Client
	rp       *httputil.ReverseProxy
	media    *httputil.ReverseProxy
}

func newAPIProxy(cfg Config, s *sessions, client *http.Client) *apiProxy {
	target, _ := url.Parse(cfg.APIURL)
	p := &apiProxy{cfg: cfg, sessions: s, client: client}
	p.rp = &httputil.ReverseProxy{
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.SetXForwarded()
			pr.Out.Host = target.Host
		},
		ModifyResponse: func(res *http.Response) error {
			res.Header.Del("Set-Cookie") // only the FE server sets cookies on this origin
			return nil
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			slog.Warn("api proxy", "path", r.URL.Path, "err", err)
			writeAPIError(w, http.StatusServiceUnavailable, "unavailable", "api unreachable")
		},
	}
	p.media = &httputil.ReverseProxy{
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.Out.URL.Path = "/v1/media/" + strings.TrimPrefix(pr.In.URL.Path, "/api/media/")
			pr.Out.URL.RawPath = ""
			pr.Out.Host = target.Host
			pr.Out.Header.Del("Cookie")
			pr.Out.Header.Del("Authorization")
		},
		ModifyResponse: func(res *http.Response) error {
			res.Header.Del("Set-Cookie")
			if res.StatusCode == http.StatusOK {
				res.Header.Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			return nil
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			http.Error(w, "Media unavailable", http.StatusBadGateway)
		},
	}
	return p
}

// ServeHTTP handles /v1/*.
func (p *apiProxy) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	switch {
	case r.Method == http.MethodPost && tokenIssuingPaths[r.URL.Path]:
		p.issueSession(w, r)
		return
	case r.Method == http.MethodPost && r.URL.Path == "/v1/auth/logout":
		p.logout(w, r)
		return
	}

	s := p.sessions.active(w, r)
	r.Header.Del("Cookie")
	r.Header.Del("Authorization")
	if s != nil {
		r.Header.Set("Authorization", "Bearer "+s.AccessToken)
	}
	p.rp.ServeHTTP(w, r)
}

// ServeMedia handles /api/media/*: public objects, cached by the browser.
func (p *apiProxy) ServeMedia(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if strings.TrimPrefix(r.URL.Path, "/api/media/") == "" {
		http.Error(w, "Key required", http.StatusBadRequest)
		return
	}
	p.media.ServeHTTP(w, r)
}

// issueSession forwards a login-type request, stores the tokens it returns in
// the cookie and hands the browser the same body with the tokens blanked.
func (p *apiProxy) issueSession(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxAuthBody))
	if err != nil {
		writeAPIError(w, http.StatusRequestEntityTooLarge, "bad_request", "request too large")
		return
	}

	prev := p.sessions.read(r)
	if r.URL.Path == "/v1/auth/refresh" {
		// The browser has no refresh token; use the cookie's.
		if prev == nil || prev.RefreshToken == "" {
			writeAPIError(w, http.StatusUnauthorized, "unauthenticated", "no session")
			return
		}
		body, _ = json.Marshal(map[string]string{"refresh_token": prev.RefreshToken})
	} else if prev != nil && prev.RefreshToken != "" {
		// Signing in as someone else: revoke the old session first (best effort).
		p.revoke(r, prev.RefreshToken)
	}

	res, err := p.forward(r, body)
	if err != nil {
		writeAPIError(w, http.StatusServiceUnavailable, "unavailable", "api unreachable")
		return
	}
	defer res.Body.Close()
	resBody, _ := io.ReadAll(res.Body)

	if res.StatusCode >= 200 && res.StatusCode < 300 {
		var auth authResponse
		if json.Unmarshal(resBody, &auth) == nil {
			if s := auth.session(); s != nil {
				if r.URL.Path == "/v1/auth/refresh" && (s.UserID != prev.UserID || s.ClinicID != prev.ClinicID) {
					p.sessions.clear(w)
					writeAPIError(w, http.StatusUnauthorized, "unauthenticated", "session changed")
					return
				}
				p.sessions.write(w, s)
				resBody = blankTokens(resBody)
			}
		}
	} else if r.URL.Path != "/v1/auth/refresh" {
		p.sessions.clear(w)
	}

	copyHeader(w.Header(), res.Header, "Content-Type", "X-Request-Id")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Length", strconv.Itoa(len(resBody)))
	w.WriteHeader(res.StatusCode)
	_, _ = w.Write(resBody)
}

func (p *apiProxy) logout(w http.ResponseWriter, r *http.Request) {
	if s := p.sessions.read(r); s != nil && s.RefreshToken != "" {
		p.revoke(r, s.RefreshToken)
	}
	p.sessions.clear(w)
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusNoContent)
}

func (p *apiProxy) revoke(r *http.Request, refreshToken string) {
	body, _ := json.Marshal(map[string]string{"refresh_token": refreshToken})
	req, _ := http.NewRequestWithContext(r.Context(), http.MethodPost, p.cfg.APIURL+"/v1/auth/logout", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	if res, err := p.client.Do(req); err == nil {
		res.Body.Close()
	}
}

func (p *apiProxy) forward(r *http.Request, body []byte) (*http.Response, error) {
	u := p.cfg.APIURL + r.URL.Path
	if r.URL.RawQuery != "" {
		u += "?" + r.URL.RawQuery
	}
	req, err := http.NewRequestWithContext(r.Context(), r.Method, u, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	copyHeader(req.Header, r.Header, "X-Locale", "X-Request-Id", "User-Agent", "Accept-Language")
	req.Header.Set("X-Forwarded-For", clientIP(r))
	return p.client.Do(req)
}

// blankTokens keeps the response shape (callers read tokens.access_token) but
// empties every token value.
func blankTokens(body []byte) []byte {
	var m map[string]json.RawMessage
	if json.Unmarshal(body, &m) != nil {
		return body
	}
	if _, ok := m["tokens"]; !ok {
		return body
	}
	m["tokens"] = json.RawMessage(`{"access_token":"","refresh_token":"","token_type":"Bearer","expires_in":0}`)
	out, err := json.Marshal(m)
	if err != nil {
		return body
	}
	return out
}

func clientIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		return xff
	}
	host := r.RemoteAddr
	if i := strings.LastIndexByte(host, ':'); i > 0 {
		host = host[:i]
	}
	return strings.Trim(host, "[]")
}

func copyHeader(dst, src http.Header, keys ...string) {
	for _, k := range keys {
		if v := src.Get(k); v != "" {
			dst.Set(k, v)
		}
	}
}

func writeAPIError(w http.ResponseWriter, status int, code, msg string) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]any{"error": map[string]string{"code": code, "message": msg}})
}
