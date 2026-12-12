package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func jwt(exp time.Time) string {
	payload, _ := json.Marshal(map[string]any{"exp": exp.Unix()})
	return "h." + base64.RawURLEncoding.EncodeToString(payload) + ".sig"
}

type fakeAPI struct {
	*httptest.Server
	refreshes atomic.Int32
	mu        sync.Mutex
	lastAuth  string
	lastBody  string
}

func newFakeAPI(t *testing.T) *fakeAPI {
	f := &fakeAPI{}
	f.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		f.mu.Lock()
		f.lastAuth = r.Header.Get("Authorization")
		f.lastBody = string(body)
		f.mu.Unlock()
		w.Header().Set("Content-Type", "application/json")
		switch r.URL.Path {
		case "/v1/auth/login":
			if !strings.Contains(string(body), `"password":"ok"`) {
				w.WriteHeader(401)
				fmt.Fprint(w, `{"error":{"code":"unauthenticated","message":"bad"}}`)
				return
			}
			fmt.Fprintf(w, `{"user":{"id":"u1","email":"a@b.c","role":"clinic"},"workspace":{"id":"c1","name":"K"},"tokens":{"access_token":%q,"refresh_token":"r1"}}`, jwt(time.Now().Add(time.Hour)))
		case "/v1/auth/refresh":
			f.refreshes.Add(1)
			time.Sleep(50 * time.Millisecond)
			fmt.Fprintf(w, `{"user":{"id":"u1","email":"a@b.c","role":"clinic"},"workspace":{"id":"c1"},"tokens":{"access_token":%q,"refresh_token":"r2"}}`, jwt(time.Now().Add(time.Hour)))
		case "/v1/auth/logout":
			w.WriteHeader(204)
		case "/v1/auth/me":
			if r.Header.Get("Authorization") == "" {
				w.WriteHeader(401)
				return
			}
			fmt.Fprint(w, `{"user":{"id":"u1"}}`)
		case "/v1/media/logo.png":
			w.Header().Set("Content-Type", "image/png")
			fmt.Fprint(w, "PNG")
		default:
			w.Header().Set("Set-Cookie", "evil=1")
			fmt.Fprint(w, `{"ok":true}`)
		}
	}))
	t.Cleanup(f.Close)
	return f
}

func newTestServer(t *testing.T, api *fakeAPI) http.Handler {
	dir := t.TempDir()
	for _, f := range []string{"index.html", "login.html", "app.html", "admin.html", "en.html", "404.html", "app/plans/_.html", "app/plans/_.txt", "app/plans/_/__next._tree.txt", "p/_.html", "pdf-view.html", "_next/static/a.js"} {
		full := filepath.Join(dir, f)
		_ = os.MkdirAll(filepath.Dir(full), 0o755)
		_ = os.WriteFile(full, []byte("<html><head></head>"+f+"</html>"), 0o644)
	}
	return newHandler(Config{
		Port: "0", StaticDir: dir, APIURL: api.URL, APITimeout: 5 * time.Second,
		SessionCookie: "tp_session",
	})
}

func sessionCookie(s *Session) *http.Cookie {
	return &http.Cookie{Name: "tp_session", Value: encodeSession(s)}
}

func do(h http.Handler, method, path, body string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func cookieFrom(rec *httptest.ResponseRecorder) *http.Cookie {
	for _, c := range rec.Result().Cookies() {
		if c.Name == "tp_session" {
			return c
		}
	}
	return nil
}

func TestDecodeSession_ReadsNodeCookie(t *testing.T) {
	// What Buffer.from(JSON.stringify(s)).toString("base64url") produces.
	raw := base64.RawURLEncoding.EncodeToString([]byte(`{"accessToken":"a","refreshToken":"r","userId":"u","clinicId":"c","role":"owner"}`))
	s := decodeSession(raw)
	if s == nil || s.AccessToken != "a" || s.RefreshToken != "r" || s.ClinicID != "c" {
		t.Fatalf("decoded %+v", s)
	}
	if decodeSession("not-base64!") != nil || decodeSession(base64.RawURLEncoding.EncodeToString([]byte(`{"userId":"u"}`))) != nil {
		t.Fatal("invalid sessions must be rejected")
	}
}

func TestLogin_StoresTokensInCookieAndHidesThem(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)

	rec := do(h, "POST", "/v1/auth/login", `{"email":"a@b.c","password":"ok"}`)
	if rec.Code != 200 {
		t.Fatalf("status %d: %s", rec.Code, rec.Body)
	}
	if strings.Contains(rec.Body.String(), "r1") || strings.Contains(rec.Body.String(), ".sig") {
		t.Fatalf("tokens leaked to browser: %s", rec.Body)
	}
	if !strings.Contains(rec.Body.String(), `"access_token":""`) || !strings.Contains(rec.Body.String(), `"u1"`) {
		t.Fatalf("response shape changed: %s", rec.Body)
	}
	c := cookieFrom(rec)
	if c == nil || !c.HttpOnly {
		t.Fatalf("no httpOnly session cookie")
	}
	s := decodeSession(c.Value)
	if s == nil || s.RefreshToken != "r1" || s.ClinicID != "c1" || s.Role != "owner" {
		t.Fatalf("cookie session %+v", s)
	}
}

func TestLogin_FailurePassesErrorThrough(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	rec := do(h, "POST", "/v1/auth/login", `{"email":"a@b.c","password":"no"}`)
	if rec.Code != 401 || !strings.Contains(rec.Body.String(), "unauthenticated") {
		t.Fatalf("got %d %s", rec.Code, rec.Body)
	}
}

func TestProxy_AddsBearerAndDropsBrowserAuth(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	tok := jwt(time.Now().Add(time.Hour))
	req := httptest.NewRequest("GET", "/v1/plans", nil)
	req.Header.Set("Authorization", "Bearer forged")
	req.AddCookie(sessionCookie(&Session{AccessToken: tok, UserID: "u1", ClinicID: "c1"}))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != 200 || api.lastAuth != "Bearer "+tok {
		t.Fatalf("status %d auth %q", rec.Code, api.lastAuth)
	}
	if rec.Header().Get("Set-Cookie") != "" {
		t.Fatal("backend cookies must not reach the browser")
	}

	rec = do(h, "GET", "/v1/plans", "")
	if api.lastAuth != "" {
		t.Fatalf("anonymous request sent auth %q", api.lastAuth)
	}
}

func TestProxy_RefreshesExpiredTokenOnceForParallelRequests(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	c := sessionCookie(&Session{AccessToken: jwt(time.Now().Add(-time.Minute)), RefreshToken: "r1", UserID: "u1", ClinicID: "c1"})

	var wg sync.WaitGroup
	var newCookies atomic.Int32
	for i := 0; i < 5; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			rec := do(h, "GET", "/v1/plans", "", c)
			if nc := cookieFrom(rec); nc != nil && decodeSession(nc.Value).RefreshToken == "r2" {
				newCookies.Add(1)
			}
		}()
	}
	wg.Wait()
	if n := api.refreshes.Load(); n != 1 {
		t.Fatalf("refreshed %d times, want 1", n)
	}
	if newCookies.Load() != 5 {
		t.Fatalf("every response should carry the new cookie, got %d", newCookies.Load())
	}
}

func TestLogout_RevokesWithCookieTokenAndClears(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	rec := do(h, "POST", "/v1/auth/logout", `{"refresh_token":""}`,
		sessionCookie(&Session{AccessToken: jwt(time.Now().Add(time.Hour)), RefreshToken: "r9", UserID: "u1", ClinicID: "c1"}))
	if rec.Code != 204 || !strings.Contains(api.lastBody, "r9") {
		t.Fatalf("status %d body sent %q", rec.Code, api.lastBody)
	}
	if c := cookieFrom(rec); c == nil || c.MaxAge >= 0 {
		t.Fatal("cookie not cleared")
	}
}

func TestSessionInfo_HasNoTokens(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	rec := do(h, "GET", "/bff/session", "", sessionCookie(&Session{AccessToken: jwt(time.Now().Add(time.Hour)), RefreshToken: "r1", UserID: "u1", ClinicID: "c1", Role: "staff"}))
	if !strings.Contains(rec.Body.String(), `"authenticated":true`) || !strings.Contains(rec.Body.String(), `"role":"staff"`) {
		t.Fatalf("info %s", rec.Body)
	}
	if strings.Contains(rec.Body.String(), "r1") || strings.Contains(rec.Body.String(), ".sig") {
		t.Fatalf("tokens leaked: %s", rec.Body)
	}
	if rec := do(h, "GET", "/bff/session", ""); !strings.Contains(rec.Body.String(), `"authenticated":false`) {
		t.Fatalf("anonymous info %s", rec.Body)
	}
}

func TestStatic_DynamicRoutesAndHeaders(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	owner := sessionCookie(&Session{AccessToken: jwt(time.Now().Add(time.Hour)), UserID: "u1", ClinicID: "c1", Role: "owner"})

	cases := []struct {
		path, wantBody string
		code           int
	}{
		{"/", "index.html", 200},
		{"/app/plans/0b5c", "app/plans/_.html", 200},
		{"/p/abc123", "p/_.html", 200},
		{"/app/plans/0b5c.txt", "app/plans/_.txt", 200},
		{"/app/plans/0b5c/__next._tree.txt", "app/plans/_/__next._tree.txt", 200},
		{"/api/plans/0b5c/pdf", "pdf-view.html", 200},
		{"/api/public/plans/tok/pdf", "pdf-view.html", 200},
		{"/nope", "404.html", 404},
		{"/_next/static/a.js", "_next/static/a.js", 200},
	}
	for _, c := range cases {
		rec := do(h, "GET", c.path, "", owner)
		if rec.Code != c.code || !strings.Contains(rec.Body.String(), c.wantBody) {
			t.Errorf("%s: %d %q", c.path, rec.Code, rec.Body)
		}
	}
	if rec := do(h, "GET", "/p/abc", ""); rec.Header().Get("Cache-Control") != "no-store" {
		t.Errorf("/p must be no-store, got %q", rec.Header().Get("Cache-Control"))
	}
	if rec := do(h, "GET", "/_next/static/a.js", ""); !strings.Contains(rec.Header().Get("Cache-Control"), "immutable") {
		t.Errorf("static assets should be immutable")
	}
	if rec := do(h, "GET", "/", ""); rec.Header().Get("X-Frame-Options") != "SAMEORIGIN" {
		t.Errorf("missing security headers")
	}
}

func TestGuard_Redirects(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	tok := jwt(time.Now().Add(time.Hour))
	owner := sessionCookie(&Session{AccessToken: tok, UserID: "u1", ClinicID: "c1", Role: "owner"})
	admin := sessionCookie(&Session{AccessToken: tok, UserID: "u1", ClinicID: "c1", Role: "admin"})

	cases := []struct {
		name, path string
		cookie     *http.Cookie
		want       string
	}{
		{"anon clinic", "/app", nil, "/login"},
		{"anon admin", "/admin", nil, "/login"},
		{"owner on admin", "/admin", owner, "/app"},
		{"admin on clinic", "/app/plans/1", admin, "/admin"},
		{"owner on login", "/login", owner, "/app"},
		{"admin on login", "/login", admin, "/admin"},
		{"saved locale", "/", &http.Cookie{Name: "NEXT_LOCALE", Value: "en"}, "/en"},
		{"tr alias", "/tr", nil, "/"},
	}
	for _, c := range cases {
		var cs []*http.Cookie
		if c.cookie != nil {
			cs = append(cs, c.cookie)
		}
		rec := do(h, "GET", c.path, "", cs...)
		if loc := rec.Header().Get("Location"); rec.Code/100 != 3 || loc != c.want {
			t.Errorf("%s: %d -> %q, want %q", c.name, rec.Code, loc, c.want)
		}
	}
	if rec := do(h, "GET", "/login", ""); rec.Code != 200 {
		t.Errorf("anonymous /login should render, got %d", rec.Code)
	}
}

func TestMedia_ProxiesPublicly(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	rec := do(h, "GET", "/api/media/logo.png", "")
	if rec.Code != 200 || rec.Body.String() != "PNG" || !strings.Contains(rec.Header().Get("Cache-Control"), "immutable") {
		t.Fatalf("%d %q %q", rec.Code, rec.Body, rec.Header().Get("Cache-Control"))
	}
}

func TestBlankTokens(t *testing.T) {
	out := string(blankTokens([]byte(`{"user":{"id":"u"},"tokens":{"access_token":"secret"}}`)))
	if strings.Contains(out, "secret") || !strings.Contains(out, `"user"`) {
		t.Fatal(out)
	}
}

func TestPDF_NotConfiguredIs501(t *testing.T) {
	api := newFakeAPI(t)
	h := newTestServer(t, api)
	if rec := do(h, "POST", "/bff/pdf", "<html></html>"); rec.Code != 501 {
		t.Fatalf("got %d", rec.Code)
	}
}

func TestConfig_RailwayInternalHostGetsBackendPort(t *testing.T) {
	t.Setenv("STATIC_DIR", t.TempDir())
	t.Setenv("API_URL", "treatment-plus-be.railway.internal")
	cfg, err := loadConfig()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.APIURL != "http://treatment-plus-be.railway.internal:8080" {
		t.Fatalf("APIURL = %q", cfg.APIURL)
	}
}

func TestSecurityHeaders_NoIndexPrivatePaths(t *testing.T) {
	h := securityHeaders(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {}))
	for path, want := range map[string]bool{
		"/p/tok": true, "/viz/tok": true, "/app/plans": true, "/api/plans/1/pdf": true,
		"/": false, "/en": false, "/ornekler/classic": false, "/register": false, "/pricing": false,
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest("GET", path, nil))
		if got := rec.Header().Get("X-Robots-Tag") != ""; got != want {
			t.Errorf("%s: noindex=%v, want %v", path, got, want)
		}
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/viz/tok", nil))
	if rec.Header().Get("Cache-Control") != "no-store" {
		t.Error("/viz must be no-store")
	}
}
