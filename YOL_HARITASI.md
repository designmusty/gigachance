# GigaChance.ch — Devam Yol Haritası

> Bu belge, **tamamlanan fazların** ardından yeni ajansın kaldığı yerden devam etmesi için hazırlanmıştır.
> Her faz sıralı bağımlıdır: 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12.

---

## GENEL İLERLEME

| Faz | İçerik | Durum |
|-----|--------|-------|
| 1–4 | Veritabanı + Auth + Temel UI | ✅ Tamamlandı |
| 5 | /tirage sayfası + daily_visit hakkı | ✅ Tamamlandı |
| 6 | /jeux + haftalık oyun (attrape-tacos) | ✅ Tamamlandı |
| 7 | /admin paneli — 4 modül | ✅ Tamamlandı |
| 8 | Mail sistemi (Resend) + Kullanıcı kupon görüntüleme | ✅ Tamamlandı |
| 9 | Kullanıcı kupon görüntüleme | ✅ (Faz 8 ile birleştirildi) |
| 10 | Kalan sayfalar (/gagnants, /recompenses, /a-propos, tam ana sayfa) | ✅ Tamamlandı |
| 11 | Otomasyon — Vercel Cron (oyun rotasyonu + kupon hatırlatma) | ⬜ Bekliyor |
| 12 | Deploy: Supabase prod + Vercel + domain + Resend | ⬜ Bekliyor |

---

## Mevcut Durum (Faz 1–10 Tamamlandı)

### Teknik altyapı
- ✅ 9 Supabase migrasyonu (tüm tablolar, RPC'ler, RLS, seed data)
- ✅ Next.js 15 + Tailwind + TypeScript — sıfır tip hatası
- ✅ `@supabase/ssr@0.12.0` + `@supabase/supabase-js@2.108.x` uyumlu
- ✅ `server-only` paketi kuruldu (`src/lib/supabase/admin.ts` korumalı)
- ✅ `database.ts` `Views: Record<string, never>` ve tüm tablolarda `Relationships: never[]` ile v2.108 uyumlu
- ✅ Supabase istemcileri: client / server / admin / middleware — tam tip güvenli

### Auth & kullanıcı akışı
- ✅ Kayıt (FADP consent + referral) + giriş + e-posta onayı + callback
- ✅ `processPostAuth()`: email_signup +1 + referral claim (idempotent)
- ✅ `/admin` guard (middleware: auth + is_admin)

### Sayfalar
- ✅ `/` ara ana sayfa (auth yönlendirme)
- ✅ `/inscription` + `/inscription/verifiez`
- ✅ `/connexion`
- ✅ `/auth/confirm` + `/auth/callback` + `/auth/signout`
- ✅ `/compte` (hak sayacı + referral link + /tirage + /jeux kartları)
- ✅ `/compte/coupons` — kullanıcı kuponları, QR kod, expiry uyarısı
- ✅ `/tirage` — aktif çekiliş, geri sayım, daily_visit hakkı, chance sayacı
- ✅ `/jeux` — haftalık oyun, liderboard, skor gönderme, chance ödülü
- ✅ `/admin` — 4 modül (kazananlar, campagnes, statistiques, parametres)
- ✅ `/gagnants` — kazananlar arşivi (admin client ile profil adı erişimi)
- ✅ `/recompenses` — ödül kataloğu + nasıl hak kazanılır tablosu
- ✅ `/a-propos` — restoran bilgisi, nasıl oynanır, règlement, hukuki not
- ✅ `/confidentialite` — FADP uyumlu gizlilik politikası (placeholder, avukat onayı bekliyor)
- ✅ `/` — tam ana sayfa: hero + geri sayım + adımlar + oyun teaser + son kazananlar + Instagram CTA

### Bileşenler
- ✅ `<Ticket>`, `<Logo>`, `<Field>`, `<Alert>`, `<SubmitButton>`, `<ReferralLink>`
- ✅ `<Countdown>` (hydration-safe, Europe/Zurich uyumlu)
- ✅ `<DailyToast>` (CSS transition, SSR/CSR uyumlu)
- ✅ `<GameWrapper>` (lazy-load + skor submit + result card)
- ✅ `attrape-tacos/Game` (canvas oyunu, 60s, 3 can, artan hız)
- ✅ Admin bileşenleri: DrawCard, NewDrawForm, RedeemCouponForm, GameScheduleEditor, NewCampaignForm, CampaignList, StatCard, AppSettingsForm, MailTemplateEditor, RewardEditor, UserManager

### Utility / Actions
- ✅ `getZurichWeekStart()` — Europe/Zurich hafta başı hesabı
- ✅ `submitGameScore()` — server action, max skor doğrulama, award_chance, top-3 kontrolü
- ✅ `src/lib/mail/send.ts` — `sendTemplate()`, Resend entegrasyonu, mail_log yazma
- ✅ `src/lib/mail/templates.ts` — HTML email şablon render
- ✅ `src/components/ui/SiteNav.tsx` — tüm public sayfalar için ortak nav (logo + linkler + CTA)
- ✅ `src/components/ui/SiteFooter.tsx` — ortak footer (linkler + copyright)

---

## ~~FAZ 6 — Haftalık Oyun~~ ✅ TAMAMLANDI

**Tamamlandı:** Haziran 2026
**Bağımlılık:** Faz 5

### Yapılacaklar

**`/jeux` sayfası:**
- Bu haftanın oyununu `game_schedule` tablosundan çek (`week_start = week_start(now())`)
- Eğer o hafta için kayıt yoksa: seed'deki ilk oyunu fallback olarak göster (attrape-tacos, id=1)
- Oyun bileşenini lazy-load et (`dynamic(() => import(...), { ssr: false })`)

**Oyun mimarisi:**
- Her oyun `src/games/<slug>/Game.tsx` olarak tutulur
- Ortak interface:
  ```typescript
  interface GameProps {
    gameId: number
    weekStart: string  // 'YYYY-MM-DD'
    onComplete: (score: number, durationSeconds: number) => void
  }
  ```
- `onComplete` çağrıldığında server action:
  1. `game_plays` INSERT (skor, süre, week_start, completed=true)
  2. `award_chance('play_weekly_game')` — haftada 1
  3. Liderboard kontrolü: `get_leaderboard(gameId, weekStart, 3)` → top-3'teyse `award_chance('high_score')` — haftada 1

**Server action (src/lib/games/actions.ts):**
```typescript
"use server"
// submitGameScore(gameId, weekStart, score, durationSeconds) → { chancesAwarded }
```

**Liderboard:** `/jeux` altında `get_leaderboard` RPC ile, `display_name` + skor göster

**Skor güvenliği:**
Mini-oyunlar client-side çalışır. Oyun başına sabit MAX_SCORE sabiti sunucu tarafında kontrol edilmeli.
Makul üst limit: attrape-tacos için max 999 puan.

**İlk oyun — `attrape-tacos` (id=1):**
- Düşen taco görselleri, kullanıcı dokunuyor/tıklıyor
- Seviye her 10 puanda hızlanır
- 60 saniye + 3 can
- Canvas veya absolute-positioned div yaklaşımı (canvas önerilir)

**Dosya ağacı:**
```
src/
├── app/
│   └── jeux/
│       ├── page.tsx                  Server Component
│       └── _components/
│           ├── GameWrapper.tsx       Client Component (lazy load + onComplete köprüsü)
│           └── Leaderboard.tsx       Client Component
├── games/
│   └── attrape-tacos/
│       └── Game.tsx                  Client Component (canvas oyunu)
└── lib/
    └── games/
        └── actions.ts               "use server" — submitGameScore()
```

**Teknik notlar:**
```typescript
// Server action'da max skor koruması
const MAX_SCORES: Record<number, number> = { 1: 999 }
if (score > (MAX_SCORES[gameId] ?? 9999)) throw new Error('Score invalide')
```

---

## FAZ 7 — Admin Paneli

**Tahmini süre:** 5–7 gün
**Bağımlılık:** Faz 5, Faz 6

### Yapılacaklar

`/admin` route-group, middleware zaten guard ediyor. 4 eşit modül (brief Mod.1–4):

**Layout:**
```
src/app/admin/
├── layout.tsx                        Sidebar nav + auth check
├── page.tsx                          → redirect /admin/gagnants
├── gagnants/
│   └── page.tsx                      Modül 1
├── campagnes/
│   └── page.tsx                      Modül 2
├── statistiques/
│   └── page.tsx                      Modül 3
└── parametres/
    └── page.tsx                      Modül 4
```

**Modül 1 — Gagnants & Mail** (`/admin/gagnants`)
- Aktif çekilişleri listele (status: open / drawn / approved / announced)
- `perform_draw(draw_id)` butonu → önerilen kazananı göster, onay iste
- `approve_draw(draw_id, valid_days)` → kupon üret
- Duyuru butonu → `draws.status = 'announced'`, kazanana mail gönder (Faz 8)
- `redeem_coupon(code)` → restoranda QR tarama arayüzü
- Yeni çekiliş oluşturma formu (INSERT into draws)

**Modül 2 — Campagnes & Jeux** (`/admin/campagnes`)
- `upcoming_special_days()` ile takvim uyarıları
- Kampanya oluştur/düzenle (CRUD: `campaigns` tablosu)
- Haftalık oyun override: `game_schedule.is_manual_override = true` + `game_id` güncelle

**Modül 3 — Statistiques** (`/admin/statistiques`)
- Kullanıcı büyümesi (günlük `profiles` kayıt sayısı)
- Hak dağılımı: `chance_actions` bazında gruplu sum
- UTM raporu: `visits` tablosu utm_source/medium/campaign gruplaması
- Çekiliş katılım sayıları

**Modül 4 — Paramètres** (`/admin/parametres`)
- `app_settings` CRUD (happy_hour, coupon_default, site_open)
- `mail_templates` düzenleme (textarea + `{{placeholder}}` göstergesi)
- `rewards` kataloğu (başlık, değer, aktif/pasif)
- Kullanıcı listesi: `is_blocked` toggle, manuel `award_chance`, `auth.admin.deleteUser`

**Teknik not:** Admin sayfaları normal server client + `is_admin()` koşuluyla çalışır.
`createAdminClient()` yalnız kullanıcı silme gibi RLS bypass gerektiren işlemlerde kullanılır.

---

## ~~FAZ 8 — Mail Sistemi~~ ✅ TAMAMLANDI

**Tamamlandı:** Haziran 2026
**Bağımlılık:** Faz 7

### Yapılanlar

**`src/lib/mail/send.ts`** — `sendTemplate()` fonksiyonu:
1. `mail_templates`'den şablon çek (admin client ile)
2. `{{placeholder}}` token'larını replace et
3. `resend.emails.send()` ile gönder
4. `mail_log` tablosuna yaz (status: sent/failed, provider_id, error)
5. RESEND_API_KEY yoksa geliştirme modunda mail göndermeden log yazar

**`src/lib/mail/templates.ts`** — HTML e-posta oluşturucu:
- GigaChance marka kimliğiyle tam HTML şablon (kırmızı header, altın vurgu)
- 5 şablon: winner_congrats, delivery_reminder, new_game, new_campaign, special_day_upcoming

**Admin entegrasyonu:**
- `/admin/kazananlar` — "Duyur" butonu artık `winner_congrats` maili gönderiyor
- `src/app/admin/kazananlar/actions.ts::announceDraw()` → `sendTemplate()` çağırıyor

**Kupon kullanıcı yüzü (`/compte/coupons`):**
- Aktif kuponlar: QR kod (react-qr-code), büyük kod metni, bitiş tarihi
- 48 saat uyarısı (sarı rozet)
- Geçmiş kuponlar (gri)
- `/compte/page.tsx`'e "Mes coupons" linki eklendi

### Önemli Notlar
- `RESEND_API_KEY` `.env.local`'e eklenmelidir (üretimde Resend dashboard'dan)
- Domain doğrulama: Resend dashboard'da `gigachance.ch` verify et (DNS TXT kaydı)
- Mail gönderimi `server-only` modülde — asla client'a import etme

---

## ~~FAZ 9 — Kullanıcı Kupon Görüntüleme~~ ✅ TAMAMLANDI (Faz 8 ile birleştirildi)

Bkz. Faz 8 notları — `/compte/coupons` sayfası Faz 8 kapsamında geliştirildi.

---

## FAZ 10 — Kalan Sayfalar

**Tahmini süre:** 2–3 gün
**Bağımlılık:** Faz 5, Faz 7

### Yapılacaklar

**`/gagnants`** — Kazananlar arşivi:
- `draws WHERE status IN ('announced', 'closed')` + `profiles.display_name`
- Admin RLS bypass ile winner display_name çekilmeli (service-role veya admin view)

**`/recompenses`** — Ödüller kataloğu:
- `rewards WHERE is_active = true ORDER BY sort_order`
- Görsel + başlık + CHF değeri

**`/a-propos`** — Hakkında:
- Statik sayfa: restoran bilgileri, kurallar özeti, FADP notu
- Loto-SF izin bilgisi (geldiğinde patron ekleyecek)

**`/confidentialite`** — Gizlilik politikası:
- ⚠️ İçeriği avukattan alınmalı (teknik kanca hazır: `consent_privacy` DB'de kaydediliyor)
- Şimdilik placeholder sayfa koyulabilir

**Ana sayfa (`/`) tam tasarımı:**
- Hero: "Chaque semaine, un menu offert" + aktif çekiliş geri sayımı (Countdown bileşenini yeniden kullan)
- Nasıl oynanır (3 adım)
- Bu haftanın oyunu teaser
- Son kazananlar (sosyal kanıt)

---

## FAZ 11 — Otomasyon (Cron Jobs)

**Tahmini süre:** 1 gün
**Bağımlılık:** Faz 6, Faz 7

### Yapılacaklar

**`vercel.json` oluştur:**
```json
{
  "crons": [
    { "path": "/api/cron/game-rotation", "schedule": "1 23 * * 0" },
    { "path": "/api/cron/coupon-reminder", "schedule": "0 8 * * 1" }
  ]
}
```

**`src/app/api/cron/game-rotation/route.ts`:**
```typescript
// Vercel cron: "1 23 * * 0" (UTC Pazar 23:01 = Zürih Pazartesi 00:01 kış)
// CRON_SECRET header kontrolü zorunlu
// game_schedule'da bu hafta is_manual_override=false ise:
//   son 6 ayda kullanılmayan oyunlardan rastgele seç → INSERT game_schedule
```

**`src/app/api/cron/coupon-reminder/route.ts`:**
```typescript
// Pazartesi 08:00 Zürih saati
// expires_at BETWEEN now() AND now() + interval '3 days'
// is_used = false olan kuponları bul → sendTemplate('delivery_reminder')
```

**Happy Hour kontrolü:**
```
GET /api/cron/... değil; /tirage veya /jeux sayfası yüklendiğinde:
  get_public_settings() → happy_hour: {day:"tuesday", start:"14:00", end:"16:00"}
  Zürih saatinde Salı 14:00–16:00 ise → award_chance('happy_hour') sunucu action
```

---

## FAZ 12 — Deploy ve Canlıya Alış

**Tahmini süre:** 1 gün
**Bağımlılık:** Tüm fazlar + hukuki onaylar

### Kontrol Listesi

**Supabase (üretim):**
- [ ] Yeni Supabase projesi oluştur (`gigachance-prod`)
- [ ] `supabase link --project-ref <ref>` + `supabase db push`
- [ ] Auth → Email Templates → Fransızca "Confirm signup" şablonu
- [ ] Auth → URL Configuration → Site URL: `https://gigachance.ch`
- [ ] Auth → Redirect URLs: `https://gigachance.ch/auth/confirm`, `https://gigachance.ch/auth/callback`
- [ ] Auth → Email Confirm: açık (üretimde zorunlu)
- [ ] Realtime → devre dışı (kullanılmıyor, maliyet önleme)
- [ ] İlk admin: `UPDATE profiles SET is_admin = true WHERE email = 'patron@...'`

**Vercel:**
- [ ] Repo bağla, framework: Next.js
- [ ] Tüm env değişkenlerini Production ortamına ekle (aşağıdaki liste)
- [ ] `vercel.json` cron tanımlarını ekle (Faz 11 sonrası)
- [ ] Domain: `gigachance.ch` + `www.gigachance.ch` bağla

**Zorunlu env değişkenleri:**
```
NEXT_PUBLIC_SUPABASE_URL          Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY     Supabase anon key
SUPABASE_SERVICE_ROLE_KEY         Supabase service-role key (ASLA public olmayacak)
RESEND_API_KEY                    Resend API key (Faz 8'den itibaren)
MAIL_FROM                         noreply@gigachance.ch
NEXT_PUBLIC_SITE_URL              https://gigachance.ch
CRON_SECRET                       Rastgele uzun string (Faz 11'den itibaren)
```

**Resend:**
- [ ] `gigachance.ch` domain verify et (DNS TXT kaydı)
- [ ] `MAIL_FROM=noreply@gigachance.ch`

**Güvenlik kontrol listesi:**
- [ ] `SUPABASE_SERVICE_ROLE_KEY` client bundle'a girmediği doğrulandı (`next build` çıktısına bak)
- [ ] RLS testi: anonim session → `supabase.from('chances').insert(...)` → reddedilmeli
- [ ] Admin guard testi: `is_admin=false` kullanıcıyla `/admin` → ana sayfaya yönlenmeli
- [ ] HTTPS: Vercel otomatik (default açık)

**Hukuki (patron + avukat):**
- [ ] Loto-SF Vaud kanton izni alındı
- [ ] `/confidentialite` sayfası avukattan onaylandı ve yayınlandı
- [ ] Oyun isimleri (FR) müşteri tarafından onaylandı

---

## Açık Kararlar (Yanıt Bekleyen)

| # | Soru | Etkisi |
|---|------|--------|
| 1 | Aylık çekiliş hakkı haftalık hakları kapsar mı (kümülatif mi, sıfırlama mı)? | `draws` tablosunun `period_start/end` mantığı |
| 2 | Instagram follow/social_share: trust model mi yoksa başka mekanizma mı? | Server action nasıl tetikleneceği |
| 3 | Mail tetikleyicisi: `approve_draw` mı yoksa `announced` geçişi mi? | Faz 8 kod mantığı |
| 4 | Oyun isimleri FR tercümesi müşteri onayı | Seed data güncellemesi gerekebilir |
| 5 | Güvenli oyun skoru: sunucu imzalama gerekiyor mu? | Faz 6+ mimari kararı |

---

## Proje Dosya Konvansiyonları

- `src/app/(auth)/` — route-group; auth layout paylaşır
- `src/app/admin/` — tüm admin sayfaları; middleware zaten guard ediyor
- `src/components/ui/` — genel UI parçacıkları
- `src/components/brand/` — marka kimliğine özel bileşenler
- `src/lib/auth/` — auth server action'ları
- `src/lib/mail/` — mail gönderme yardımcıları (Faz 8'de oluşturulacak)
- `src/lib/games/` — oyun server action'ları (Faz 6'da oluşturulacak)
- `src/games/<slug>/` — oyun bileşenleri (Faz 6'da oluşturulacak)
- `src/app/api/cron/` — Vercel cron route handler'ları (Faz 11'de oluşturulacak)

Server action'larda her zaman `"use server"` direktifi.
Client hook kullanan bileşenlerde `"use client"` direktifi.
Karma: Server Component sarar, Client Component içeri alınır.

---

## Önerilen Geliştirici Komutları

```bash
# TypeScript hata kontrolü
npm run typecheck

# Geliştirme sunucusu
npm run dev

# Supabase tip yenileme (şema değişikliği sonrası)
npm run db:types

# Yerel DB sıfırlama
npm run db:reset

# Supabase Studio (yerel)
http://localhost:54323

# Supabase Inbucket — yerel test maili
http://localhost:54324
```

---

---

## SONRAKI AJAN İÇİN BAŞLANGIÇ NOKTASI

**Sonraki faz: FAZ 11 — Vercel Cron (oyun rotasyonu + kupon hatırlatma)**

### Yeni ajanın yapacağı ilk şeyler
1. `DEVIR_PAKETI.md` ve `YOL_HARITASI.md`'nin tamamını oku.
2. `npx tsc --noEmit` çalıştır — sıfır hata üretmeli.
3. `src/` altındaki dosya ağacını `Glob` ile tara.
4. FAZ 11 bölümündeki talimatları uygula.

### Mevcut kritik dosyalar (değiştirme)
| Dosya | Açıklama |
|-------|----------|
| `src/lib/mail/send.ts` | `sendTemplate()` + `broadcastTemplate()` — cron'lar buradan çağırır |
| `src/lib/supabase/admin.ts` | Service-role client — sadece server-side |
| `src/components/ui/SiteNav.tsx` | Ortak nav — yeni sayfaya eklenirse buraya link ekle |
| `src/components/ui/SiteFooter.tsx` | Ortak footer |
| `src/lib/types/database.ts` | DB tipleri — `mail_log.Insert.sent_at` Faz 8'de eklendi |

### Faz 11'de dikkat edilecekler
- `CRON_SECRET` header'ı her cron route'unda zorunlu kontrol et
- Oyun rotasyonu: `is_manual_override=true` olan haftalara dokunma
- Kupon hatırlatma: `delivery_reminder` şablonu `mail_templates` tablosunda var (seed'li)
- `broadcastTemplate()` zaten hazır (`src/lib/mail/send.ts`) — yeni oyun maillerinde kullan

---

*Yol haritası son güncelleme: Haziran 2026 — Faz 8 tamamlandı.*
*Teknik sorular için `DEVIR_PAKETI.md`'e bakın.*
