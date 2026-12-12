package main

import (
	"net/http"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strings"
)

// dynamicPrefixes are the parents of the app's dynamic segments. The export
// builds each with a single "_" placeholder (page and its RSC payload files);
// any id is served those files and the client reads the real id from the URL.
var dynamicPrefixes = []string{"app/plans/", "p/", "viz/"}

// pdfRoutes were Next route handlers; the booklet is now built in the browser
// by the pdf-view page at the same URLs.
var pdfRoutes = []*regexp.Regexp{
	regexp.MustCompile(`^api/plans/[^/]+/pdf/?$`),
	regexp.MustCompile(`^api/public/plans/[^/]+/pdf/?$`),
}

var localeRoots = map[string]bool{"en": true, "ar": true, "ru": true}

type staticSite struct {
	dir      string
	sessions *sessions
	api      *apiProxy
}

func (s *staticSite) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	p := path.Clean("/" + r.URL.Path)

	if p == "/tr" || strings.HasPrefix(p, "/tr/") {
		http.Redirect(w, r, "/"+strings.TrimPrefix(strings.TrimPrefix(p, "/tr"), "/"), http.StatusPermanentRedirect)
		return
	}

	file, isPage := s.resolve(p)
	if isPage {
		if s.guard(w, r, p) {
			return
		}
	}
	if file == "" {
		s.notFound(w, r)
		return
	}

	switch {
	case strings.HasPrefix(p, "/_next/static/"):
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	case p == "/p" || strings.HasPrefix(p, "/p/"):
		w.Header().Set("Cache-Control", "no-store")
	case isPage:
		w.Header().Set("Cache-Control", "no-cache")
	}
	http.ServeFile(w, r, file)
}

// resolve maps a URL path to a file under dir. isPage is true for HTML pages.
func (s *staticSite) resolve(p string) (file string, isPage bool) {
	if p == "/" {
		return s.existing("index.html"), true
	}
	rel := strings.TrimPrefix(p, "/")
	for _, re := range pdfRoutes {
		if re.MatchString(rel) {
			return s.existing("pdf-view.html"), true
		}
	}
	if file, isPage := s.lookup(rel); file != "" {
		return file, isPage
	}
	if placeholder := dynamicPlaceholder(rel); placeholder != "" {
		if file, isPage := s.lookup(placeholder); file != "" {
			return file, isPage
		}
	}
	return "", !strings.Contains(path.Base(rel), ".")
}

func (s *staticSite) lookup(rel string) (string, bool) {
	if strings.Contains(path.Base(rel), ".") {
		return s.existing(rel), strings.HasSuffix(rel, ".html")
	}
	for _, cand := range []string{rel + ".html", rel + "/index.html"} {
		if f := s.existing(cand); f != "" {
			return f, true
		}
	}
	return "", true
}

// dynamicPlaceholder swaps the dynamic segment for "_", keeping any extension
// and deeper path: "app/plans/7f3a.txt" -> "app/plans/_.txt",
// "p/tok/__next._tree.txt" -> "p/_/__next._tree.txt".
func dynamicPlaceholder(rel string) string {
	for _, prefix := range dynamicPrefixes {
		rest, ok := strings.CutPrefix(rel, prefix)
		if !ok || rest == "" {
			continue
		}
		seg, tail, _ := strings.Cut(rest, "/")
		if seg == "_" || strings.HasPrefix(seg, "_") {
			return ""
		}
		ext := ""
		if tail == "" {
			if i := strings.IndexByte(seg, '.'); i > 0 {
				ext = seg[i:]
			}
		}
		out := prefix + "_" + ext
		if tail != "" {
			out += "/" + tail
		}
		return out
	}
	return ""
}

func (s *staticSite) existing(rel string) string {
	full := filepath.Join(s.dir, filepath.FromSlash(rel))
	if !strings.HasPrefix(full, filepath.Clean(s.dir)+string(os.PathSeparator)) {
		return ""
	}
	if st, err := os.Stat(full); err == nil && !st.IsDir() {
		return full
	}
	return ""
}

func (s *staticSite) notFound(w http.ResponseWriter, r *http.Request) {
	if f := s.existing("404.html"); f != "" {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.WriteHeader(http.StatusNotFound)
		if r.Method == http.MethodGet {
			b, _ := os.ReadFile(f)
			_, _ = w.Write(b)
		}
		return
	}
	http.NotFound(w, r)
}

// guard is the page routing the Next proxy did. It returns true when it wrote
// a redirect.
func (s *staticSite) guard(w http.ResponseWriter, r *http.Request, p string) bool {
	if p == "/" {
		if c, err := r.Cookie("NEXT_LOCALE"); err == nil && localeRoots[c.Value] {
			redirect(w, r, "/"+c.Value)
			return true
		}
		return false
	}

	isAuthPage := p == "/login" || p == "/register"
	isAdminPage := p == "/admin" || strings.HasPrefix(p, "/admin/")
	isClinicPage := p == "/app" || strings.HasPrefix(p, "/app/") || p == "/setup" || strings.HasPrefix(p, "/setup/")
	if !isAuthPage && !isAdminPage && !isClinicPage {
		return false
	}

	sess := s.sessions.active(w, r)
	switch {
	case sess == nil && (isAdminPage || isClinicPage):
		redirect(w, r, "/login")
		return true
	case sess == nil:
		return false
	case isAuthPage:
		if !s.api.acceptedByAPI(r, sess) {
			s.sessions.clear(w)
			return false
		}
		if sess.Role == "admin" {
			redirect(w, r, "/admin")
		} else {
			redirect(w, r, "/app")
		}
		return true
	case isAdminPage && sess.Role != "admin":
		redirect(w, r, "/app")
		return true
	case isClinicPage && sess.Role == "admin":
		redirect(w, r, "/admin")
		return true
	}
	return false
}

func redirect(w http.ResponseWriter, r *http.Request, to string) {
	w.Header().Set("Cache-Control", "no-store")
	http.Redirect(w, r, to, http.StatusTemporaryRedirect)
}

// acceptedByAPI checks the token is still accepted (e.g. not revoked) before
// bouncing a signed-in visitor away from /login. Network errors count as yes.
func (p *apiProxy) acceptedByAPI(r *http.Request, s *Session) bool {
	req, _ := http.NewRequestWithContext(r.Context(), http.MethodGet, p.cfg.APIURL+"/v1/auth/me", nil)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Authorization", "Bearer "+s.AccessToken)
	res, err := p.client.Do(req)
	if err != nil {
		return true
	}
	res.Body.Close()
	return res.StatusCode != http.StatusUnauthorized && res.StatusCode != http.StatusForbidden
}
