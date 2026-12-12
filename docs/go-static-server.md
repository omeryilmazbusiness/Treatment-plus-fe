# Node'suz FE: Next statik export + Go sunucu

Amaç: FE servisinin bellek tüketimini düşürmek. Next.js derleme aracı olarak kalır
(`output: "export"`), çalışma anında Node yoktur. FE servisi ayrı bir Railway servisi
olarak kalır, fakat içinde tek bir küçük Go binary'si çalışır.

## Hedef mimari

```
Tarayıcı ──► FE servisi (Go, ~15 MB)             BE servisi (Go API)
              ├─ statik dosyalar (out/)
              ├─ /v1/*        ──proxy + Bearer──►  /v1/*
              ├─ /api/media/* ──proxy──────────►  /v1/media/*
              ├─ /bff/session  (çerezden kim olduğumuz, token'sız)
              ├─ /bff/translate (Gemini / MyMemory anahtarı sunucuda)
              └─ /bff/pdf      (opsiyonel PDF render servisi)
```

Mimari kurallar korunur:

- Tarayıcı yalnızca kendi origin'ine konuşur; `API_URL` tarayıcıya gitmez.
- Oturum httpOnly çerezde, FE origin'inde kalır. Token'lar JavaScript'e hiç görünmez.
- `clinic_id` body/query'den alınmaz; BE token'dan okur.
- `/p/*` PHI: `Cache-Control: no-store`.

## Go sunucusu (`server/`)

| Yol | Davranış |
|---|---|
| `GET /healthz`, `GET /readyz` | Canlılık; readyz BE `/readyz`'e sorar. |
| `/v1/*` | BE'ye ters proxy. Çerezdeki access token `Authorization: Bearer` olarak eklenir, süresi dolmuşsa önce `/v1/auth/refresh` ile yenilenir. Tarayıcının gönderdiği `Authorization` ve `Cookie` atılır. |
| `POST /v1/auth/{login,register,google,refresh}` | BE cevabındaki `tokens` çereze yazılır, gövdedeki token değerleri boşaltılır. |
| `POST /v1/auth/logout` | Çerezdeki refresh token BE'ye gönderilir, çerez silinir. |
| `/api/media/*` | `/v1/media/*` proxy, uzun önbellek. |
| `GET /bff/session` | `{authenticated, userId, clinicId, role, email, name, avatarUrl}`. |
| `POST /bff/translate` | Çeviri sağlayıcısına anahtarla gider. |
| `POST /bff/pdf` | `PDF_RENDERER_URL` (ör. Gotenberg) tanımlıysa HTML'i PDF'e çevirir, yoksa 501. |
| Diğer `GET` | `out/` içinden dosya. `/app/plans/{id}`, `/p/{token}`, `/viz/{token}` gibi dinamik yollar derlemedeki `_` sayfasına düşer. |

Sayfa koruması (eski `src/proxy.ts`): oturumsuz `/admin` → `/login`; admin `/app` → `/admin`;
oturumlu `/login`/`/register` → panel; `/` → kayıtlı dil.

Güvenlik başlıkları, `/p/*` için `no-store`, `/_next/static/*` için `immutable` önbellek.

## FE değişiklikleri

1. **Platform**: `BackendClient` tarayıcıda aynı origin'e `fetch` yapar. `resolveActiveSession`
   `/bff/session`'dan okur, `accessToken` boş döner (Go ekler). `readUiLocale` `document.cookie`
   okur. `revalidatePath`/`redirect` için tarayıcı karşılıkları.
2. **Server action'lar**: `"use server"` kalkar, aynı imzalarla tarayıcıda çalışan fonksiyonlar olur.
   Çağıran bileşenler değişmez.
3. **Sayfalar**: async Server Component sayfalar, aynı action'ları istemcide çağıran
   bileşenlere döner. Dinamik segmentler `generateStaticParams` ile `_` olarak üretilir, id
   `usePathname()`'den okunur.
4. **Route handler'lar**: `api/auth/login`, `api/auth/google` istemci fonksiyonu olur.
   `api/plans/[id]/pdf` ve `api/public/plans/[token]/pdf` istemcide render edilen yazdırma
   sayfalarına (`/app/plans/_/print`, `/p/_/print`) dönüşür; "PDF indir" önce `/bff/pdf`'i
   dener, yoksa tarayıcının yazdır → PDF akışını açar.
5. **Yapılandırma**: `output: "export"`, `images.unoptimized`, `cacheComponents` kapalı;
   `headers`/`redirects`/`proxy.ts` Go'ya taşındı.
6. **Docker**: Node ile `next build`, Go ile binary; çalışma imajı yalnızca binary + `out/`
   (Chromium ve Node yok).

## Ortam değişkenleri (FE servisi)

| Değişken | Not |
|---|---|
| `PORT` | Railway verir. |
| `API_URL` | BE iç adresi (eskisiyle aynı). |
| `SESSION_COOKIE`, `SESSION_SECURE` | Eskisiyle aynı; mevcut oturumlar düşmez. |
| `GEMINI_API_KEY`, `MYMEMORY_EMAIL` | Çeviri. |
| `PDF_RENDERER_URL` | Opsiyonel (Gotenberg). Yoksa yazdır → PDF. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Derleme argümanı (eskisiyle aynı). |

## Bilinen farklar

- Sunucu render yok; panel ve hasta sayfaları önce iskelet gösterip veriyi tarayıcıda çeker.
  Açılış sayfaları derlemede üretilir, SEO değişmez.
- Chromium FE'den çıkar. `PDF_RENDERER_URL` yoksa PDF, tarayıcının "PDF olarak kaydet"
  akışıyla alınır.
