package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

// sessionInfo is what the browser may know about the signed-in user: no tokens.
type sessionInfo struct {
	Authenticated bool   `json:"authenticated"`
	UserID        string `json:"userId,omitempty"`
	ClinicID      string `json:"clinicId,omitempty"`
	Role          string `json:"role,omitempty"`
	Email         string `json:"email,omitempty"`
	Name          string `json:"name,omitempty"`
	AvatarURL     string `json:"avatarUrl,omitempty"`
}

func (m *sessions) serveInfo(w http.ResponseWriter, r *http.Request) {
	info := sessionInfo{}
	if s := m.active(w, r); s != nil {
		info = sessionInfo{
			Authenticated: true,
			UserID:        s.UserID,
			ClinicID:      s.ClinicID,
			Role:          s.Role,
			Email:         s.UserEmail,
			Name:          s.UserName,
			AvatarURL:     s.AvatarURL,
		}
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(info)
}

// ---- translation ----------------------------------------------------------

var supportedLocales = map[string]string{"tr": "Turkish", "en": "English", "ar": "Arabic", "ru": "Russian"}

const (
	maxTranslateTexts = 200
	maxTranslateChars = 40_000
	translateCacheCap = 5000
)

// translator holds the provider keys so the browser never sees them, and only
// runs the fixed translation prompt (it is not an open Gemini proxy).
type translator struct {
	cfg    Config
	client *http.Client

	mu    sync.Mutex
	cache map[string]string
}

func newTranslator(cfg Config) *translator {
	return &translator{cfg: cfg, client: &http.Client{Timeout: 10 * time.Second}, cache: map[string]string{}}
}

type translateRequest struct {
	Provider string   `json:"provider"` // "gemini" | "mymemory"
	Texts    []string `json:"texts"`
	Source   string   `json:"source"`
	Target   string   `json:"target"`
}

type translateResponse struct {
	Texts []string `json:"texts"`
}

func (t *translator) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req translateRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 256<<10)).Decode(&req); err != nil {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	total := 0
	for _, s := range req.Texts {
		total += len(s)
	}
	if _, ok := supportedLocales[req.Target]; !ok || len(req.Texts) == 0 || len(req.Texts) > maxTranslateTexts || total > maxTranslateChars {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}

	var out []string
	switch req.Provider {
	case "gemini":
		out = t.gemini(r.Context(), req.Texts, req.Target)
	case "mymemory":
		if _, ok := supportedLocales[req.Source]; !ok {
			http.Error(w, "bad request", http.StatusBadRequest)
			return
		}
		out = t.myMemory(r.Context(), req.Texts, req.Source, req.Target)
	default:
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	if out == nil {
		// Provider unavailable: the client keeps the original text.
		w.WriteHeader(http.StatusNoContent)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(translateResponse{Texts: out})
}

func (t *translator) cached(key string) (string, bool) {
	t.mu.Lock()
	defer t.mu.Unlock()
	v, ok := t.cache[key]
	return v, ok
}

func (t *translator) store(key, v string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if len(t.cache) >= translateCacheCap {
		for k := range t.cache { // drop an arbitrary entry; good enough for a cap
			delete(t.cache, k)
			break
		}
	}
	t.cache[key] = v
}

func (t *translator) gemini(ctx context.Context, texts []string, target string) []string {
	if t.cfg.GeminiAPIKey == "" {
		return nil
	}
	out := make([]string, len(texts))
	var missing []string
	var missingIdx []int
	for i, s := range texts {
		if v, ok := t.cached("g|" + target + "|" + s); ok {
			out[i] = v
			continue
		}
		missing = append(missing, s)
		missingIdx = append(missingIdx, i)
	}
	if len(missing) == 0 {
		return out
	}

	lang := supportedLocales[target]
	arr, _ := json.Marshal(missing)
	prompt := fmt.Sprintf("You are a professional medical/dental translator. Translate every string in the following JSON array into natural, polite, patient-facing %s. "+
		"Preserve line breaks (\\n), placeholders like [Klinik/Hekim Adı], and brand/proper names. "+
		"If a string is already in %s, return it unchanged. "+
		"Return ONLY a valid JSON array of strings of the exact same length.\n\n%s", lang, lang, arr)
	body, _ := json.Marshal(map[string]any{
		"contents":         []any{map[string]any{"parts": []any{map[string]string{"text": prompt}}}},
		"generationConfig": map[string]any{"responseMimeType": "application/json", "temperature": 0.1},
	})
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	u := "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + url.QueryEscape(t.cfg.GeminiAPIKey)
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, u, bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	res, err := t.client.Do(req)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil
	}
	var data struct {
		Candidates []struct {
			Content struct {
				Parts []struct {
					Text string `json:"text"`
				} `json:"parts"`
			} `json:"content"`
		} `json:"candidates"`
	}
	if json.NewDecoder(res.Body).Decode(&data) != nil || len(data.Candidates) == 0 || len(data.Candidates[0].Content.Parts) == 0 {
		return nil
	}
	var translated []any
	if json.Unmarshal([]byte(data.Candidates[0].Content.Parts[0].Text), &translated) != nil || len(translated) != len(missing) {
		return nil
	}
	for j, v := range translated {
		s, ok := v.(string)
		if !ok || strings.TrimSpace(s) == "" {
			s = missing[j]
		}
		out[missingIdx[j]] = s
		t.store("g|"+target+"|"+missing[j], s)
	}
	return out
}

// myMemory translates each text as one chunk; the client splits long lines.
func (t *translator) myMemory(ctx context.Context, texts []string, source, target string) []string {
	out := make([]string, len(texts))
	var wg sync.WaitGroup
	sem := make(chan struct{}, 6)
	for i, s := range texts {
		key := "m|" + source + "|" + target + "|" + s
		if v, ok := t.cached(key); ok {
			out[i] = v
			continue
		}
		wg.Add(1)
		go func(i int, s, key string) {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
			v, ok := t.myMemoryOne(ctx, s, source, target)
			if !ok {
				out[i] = s
				return
			}
			out[i] = v
			t.store(key, v)
		}(i, s, key)
	}
	wg.Wait()
	return out
}

func (t *translator) myMemoryOne(ctx context.Context, text, source, target string) (string, bool) {
	q := url.Values{"q": {text}, "langpair": {source + "|" + target}}
	if t.cfg.MyMemoryEmail != "" {
		q.Set("de", t.cfg.MyMemoryEmail)
	}
	ctx, cancel := context.WithTimeout(ctx, 4500*time.Millisecond)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, "https://api.mymemory.translated.net/get?"+q.Encode(), nil)
	res, err := t.client.Do(req)
	if err != nil {
		return "", false
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return "", false
	}
	var data struct {
		ResponseStatus any `json:"responseStatus"`
		ResponseData   struct {
			TranslatedText string `json:"translatedText"`
		} `json:"responseData"`
	}
	if json.NewDecoder(res.Body).Decode(&data) != nil {
		return "", false
	}
	if st, ok := data.ResponseStatus.(float64); ok && st != 200 {
		return "", false
	}
	v := strings.TrimSpace(data.ResponseData.TranslatedText)
	up := strings.ToUpper(v)
	if v == "" || strings.Contains(up, "MYMEMORY WARNING") || strings.Contains(up, "QUERY LENGTH LIMIT") {
		return "", false
	}
	return v, true
}

// ---- PDF ------------------------------------------------------------------

// pdfRenderer turns print-ready HTML into a PDF with an external Chromium
// service (Gotenberg API). Without PDF_RENDERER_URL it answers 501 and the
// browser falls back to its own print-to-PDF.
type pdfRenderer struct {
	cfg    Config
	client *http.Client
	slots  chan struct{}
}

func newPDFRenderer(cfg Config) *pdfRenderer {
	return &pdfRenderer{cfg: cfg, client: &http.Client{Timeout: 60 * time.Second}, slots: make(chan struct{}, 2)}
}

const maxPDFHTML = 20 << 20

func (p *pdfRenderer) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if p.cfg.PDFRendererURL == "" {
		http.Error(w, "pdf renderer not configured", http.StatusNotImplemented)
		return
	}
	html, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxPDFHTML))
	if err != nil || len(html) == 0 {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	select {
	case p.slots <- struct{}{}:
		defer func() { <-p.slots }()
	case <-r.Context().Done():
		return
	}

	// Relative URLs (/api/media, /pdf-assets, /_next) resolve against this site.
	scheme := "http"
	if r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https" {
		scheme = "https"
	}
	html = injectBase(html, scheme+"://"+r.Host+"/")

	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	fw, _ := mw.CreateFormFile("files", "index.html")
	_, _ = fw.Write(html)
	_ = mw.WriteField("preferCssPageSize", "true")
	_ = mw.WriteField("printBackground", "true")
	_ = mw.WriteField("waitDelay", "1s")
	_ = mw.Close()

	req, _ := http.NewRequestWithContext(r.Context(), http.MethodPost, p.cfg.PDFRendererURL+"/forms/chromium/convert/html", &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	res, err := p.client.Do(req)
	if err != nil {
		http.Error(w, "pdf renderer unavailable", http.StatusBadGateway)
		return
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		http.Error(w, "pdf render failed", http.StatusBadGateway)
		return
	}
	name := r.URL.Query().Get("filename")
	if name == "" {
		name = "Tedavi-Plani"
	}
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Disposition", contentDisposition(name+".pdf"))
	_, _ = io.Copy(w, res.Body)
}

func injectBase(html []byte, base string) []byte {
	tag := []byte(`<base href="` + base + `">`)
	lower := bytes.ToLower(html)
	if i := bytes.Index(lower, []byte("<head>")); i >= 0 {
		i += len("<head>")
		return append(append(append([]byte{}, html[:i]...), tag...), html[i:]...)
	}
	return append(tag, html...)
}

func contentDisposition(name string) string {
	ascii := strings.Map(func(r rune) rune {
		if r < 0x20 || r > 0x7e || r == '"' || r == '\\' {
			return -1
		}
		return r
	}, name)
	if ascii == "" || ascii == ".pdf" {
		ascii = "treatment-plan.pdf"
	}
	return fmt.Sprintf(`attachment; filename="%s"; filename*=UTF-8''%s`, ascii, url.PathEscape(name))
}
