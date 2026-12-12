package main

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"strings"
	"sync"
	"time"
)

// Session is stored in an httpOnly cookie on the FE origin. The JSON shape is
// the one the Next.js server wrote, so sessions survive the switch.
type Session struct {
	AccessToken  string `json:"accessToken"`
	RefreshToken string `json:"refreshToken,omitempty"`
	UserID       string `json:"userId"`
	ClinicID     string `json:"clinicId"`
	UserEmail    string `json:"userEmail,omitempty"`
	UserName     string `json:"userName,omitempty"`
	AvatarURL    string `json:"avatarUrl,omitempty"`
	Role         string `json:"role"`
}

const sessionMaxAge = 30 * 24 * time.Hour

func decodeSession(raw string) *Session {
	if raw == "" {
		return nil
	}
	// Node's base64url has no padding, but tolerate it.
	b, err := base64.RawURLEncoding.DecodeString(strings.TrimRight(raw, "="))
	if err != nil {
		return nil
	}
	var s Session
	if json.Unmarshal(b, &s) != nil || s.AccessToken == "" || s.UserID == "" || s.ClinicID == "" {
		return nil
	}
	return &s
}

func encodeSession(s *Session) string {
	b, _ := json.Marshal(s)
	return base64.RawURLEncoding.EncodeToString(b)
}

// mapBackendRole mirrors the FE's mapBackendRole.
func mapBackendRole(raw string) string {
	switch raw {
	case "admin":
		return "admin"
	case "staff":
		return "staff"
	}
	return "owner"
}

// tokenExpired reports whether a JWT is expired or expires within 30 s.
// The signature is not checked: the BE does that; this only avoids a 401 round trip.
func tokenExpired(token string, now time.Time) bool {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return true
	}
	b, err := base64.RawURLEncoding.DecodeString(strings.TrimRight(parts[1], "="))
	if err != nil {
		return true
	}
	var claims struct {
		Exp int64 `json:"exp"`
	}
	if json.Unmarshal(b, &claims) != nil {
		return true
	}
	if claims.Exp == 0 {
		return false
	}
	return !now.Before(time.Unix(claims.Exp, 0).Add(-30 * time.Second))
}

// authResponse is the BE's answer to login, register, google and refresh.
type authResponse struct {
	User struct {
		ID        string `json:"id"`
		Email     string `json:"email"`
		Name      string `json:"name"`
		AvatarURL string `json:"avatar_url"`
		Role      string `json:"role"`
	} `json:"user"`
	Workspace struct {
		ID string `json:"id"`
	} `json:"workspace"`
	Tokens struct {
		AccessToken  string `json:"access_token"`
		RefreshToken string `json:"refresh_token"`
	} `json:"tokens"`
}

func (a *authResponse) session() *Session {
	if a.Tokens.AccessToken == "" || a.User.ID == "" || a.Workspace.ID == "" {
		return nil
	}
	return &Session{
		AccessToken:  a.Tokens.AccessToken,
		RefreshToken: a.Tokens.RefreshToken,
		UserID:       a.User.ID,
		ClinicID:     a.Workspace.ID,
		UserEmail:    a.User.Email,
		UserName:     a.User.Name,
		AvatarURL:    a.User.AvatarURL,
		Role:         mapBackendRole(a.User.Role),
	}
}

// sessions reads, refreshes and writes the session cookie.
type sessions struct {
	cfg    Config
	client *http.Client
	now    func() time.Time

	mu       sync.Mutex
	inflight map[string]*refreshCall
	recent   map[string]recentRefresh // old refresh token -> result, so parallel tabs agree
}

type refreshCall struct {
	done chan struct{}
	s    *Session
}

type recentRefresh struct {
	s  *Session
	at time.Time
}

func newSessions(cfg Config, client *http.Client) *sessions {
	return &sessions{
		cfg:      cfg,
		client:   client,
		now:      time.Now,
		inflight: map[string]*refreshCall{},
		recent:   map[string]recentRefresh{},
	}
}

func (m *sessions) read(r *http.Request) *Session {
	c, err := r.Cookie(m.cfg.SessionCookie)
	if err != nil {
		return nil
	}
	return decodeSession(c.Value)
}

// active returns a session with a usable access token, refreshing it when it
// has expired. A refreshed session is written to w. Nil means signed out.
func (m *sessions) active(w http.ResponseWriter, r *http.Request) *Session {
	s := m.read(r)
	if s == nil {
		return nil
	}
	if !tokenExpired(s.AccessToken, m.now()) {
		return s
	}
	next := m.refresh(r.Context(), s)
	if next == nil {
		m.clear(w)
		return nil
	}
	m.write(w, next)
	return next
}

// refresh exchanges the refresh token once, even when several requests from
// the same browser arrive together: the BE rotates refresh tokens.
func (m *sessions) refresh(ctx context.Context, s *Session) *Session {
	if s.RefreshToken == "" {
		return nil
	}
	key := s.RefreshToken

	m.mu.Lock()
	if rr, ok := m.recent[key]; ok && m.now().Sub(rr.at) < 2*time.Minute {
		m.mu.Unlock()
		return rr.s
	}
	if call, ok := m.inflight[key]; ok {
		m.mu.Unlock()
		select {
		case <-call.done:
			return call.s
		case <-ctx.Done():
			return nil
		}
	}
	call := &refreshCall{done: make(chan struct{})}
	m.inflight[key] = call
	m.mu.Unlock()

	call.s = m.doRefresh(s)

	m.mu.Lock()
	delete(m.inflight, key)
	if call.s != nil {
		m.recent[key] = recentRefresh{s: call.s, at: m.now()}
		for k, v := range m.recent {
			if m.now().Sub(v.at) > 2*time.Minute {
				delete(m.recent, k)
			}
		}
	}
	m.mu.Unlock()
	close(call.done)
	return call.s
}

func (m *sessions) doRefresh(s *Session) *Session {
	// Detached from the request so one cancelled tab does not fail the others.
	ctx, cancel := context.WithTimeout(context.Background(), min(m.cfg.APITimeout, 8*time.Second))
	defer cancel()
	body, _ := json.Marshal(map[string]string{"refresh_token": s.RefreshToken})
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, m.cfg.APIURL+"/v1/auth/refresh", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	res, err := m.client.Do(req)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil
	}
	var out authResponse
	if json.NewDecoder(res.Body).Decode(&out) != nil {
		return nil
	}
	next := out.session()
	// Never switch account on refresh.
	if next == nil || next.UserID != s.UserID || next.ClinicID != s.ClinicID {
		return nil
	}
	if next.RefreshToken == "" {
		next.RefreshToken = s.RefreshToken
	}
	if next.UserName == "" {
		next.UserName = s.UserName
	}
	if next.AvatarURL == "" {
		next.AvatarURL = s.AvatarURL
	}
	return next
}

func (m *sessions) write(w http.ResponseWriter, s *Session) {
	http.SetCookie(w, &http.Cookie{
		Name:     m.cfg.SessionCookie,
		Value:    encodeSession(s),
		Path:     "/",
		MaxAge:   int(sessionMaxAge.Seconds()),
		HttpOnly: true,
		Secure:   m.cfg.SessionSecure,
		SameSite: http.SameSiteLaxMode,
	})
}

func (m *sessions) clear(w http.ResponseWriter) {
	http.SetCookie(w, &http.Cookie{
		Name:     m.cfg.SessionCookie,
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   m.cfg.SessionSecure,
		SameSite: http.SameSiteLaxMode,
	})
}
