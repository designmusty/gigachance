# GigaChance.ch — Teknik Devir Paketi
**Proje:** GigaChance.ch — Giga Tacos Morges çekiliş & oyun platformu  
**Müşteri:** Giga Tacos Morges, Morges, Canton de Vaud, İsviçre  
**Hedef kitle:** 18–35, Fransızca konuşan, Canton de Vaud  
**Alan adı:** gigachance.ch  
**Devir tarihi:** Haziran 2026  
**Teslim eden:** Önceki geliştirici  
**Teslim alan:** —

---

## 1. Projenin Özeti

GigaChance, müşteri restoranın haftalık çekiliş ve mini-oyun ekosistemidir. Kullanıcılar belirli aksiyonlar yaparak (kayıt, Instagram takibi, arkadaş daveti, günlük ziyaret, oyun oynama vb.) "chance" (çekiliş hakkı) kazanır. Her hafta otomatik olarak bir oyun döner; patron haftalık bir kazanan seçer ve kupon yoluyla ödülü verir.

**Tamamlanan fazlar:** Veritabanı + Auth (bkz. §5).  
**Tamamlanması gereken fazlar:** Bölüm §7'de tam liste.

---

## 2. Teknik Stack

| Katman | Teknoloji | Versiyon |
|--------|-----------|----------|
| Frontend + API | Next.js (App Router) | ^15.1.6 |
| UI | Tailwind CSS | ^3.4 |
| Dil | TypeScript | ^5.7 |
| Backend / DB / Auth | Supabase (PostgreSQL 15, RLS, Auth) | ^2.45 |
| Mail | Resend | ^4.0 |
| Deploy | Vercel | — |

**Sabit kural:** Bu stack değiştirilmemeli. Müşteri brief'inde bu dört teknoloji birbiriyle bağlı. Farklı bir backend veya farklı bir ORM eklenmesi veritabanı güvenlik modelini (SECURITY DEFINER RPC'leri) doğrudan kırar.

---

## 3. Repo & Servis Kurulumu

### 3.1 Ortam değişkenleri
`.env.example` dosyasını `.env.local` olarak kopyala:

```
NEXT_PUBLIC_SUPABASE_URL=        # Supabase proje URL'si
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Supabase anon key (public, tarayıcıya gider)
SUPABASE_SERVICE_ROLE_KEY=       # Service-role key — ASLA tarayıcıya gönderilmemeli
RESEND_API_KEY=                  # Resend mail API anahtarı
MAIL_FROM=                       # Gönderici adresi (ör. noreply@gigachance.ch)
NEXT_PUBLIC_SITE_URL=            # Üretimde: https://gigachance.ch
CRON_SECRET=                     # Vercel cron job'larını korumak için rastgele string
```

### 3.2 Geliştirme ortamını kurmak
```bash
npm install
cp .env.example .env.local
# .env.local'i Supabase dashboard'dan alınan değerlerle doldur

# Supabase CLI ile yerel veritabanı kur:
npx supabase start          # yerel Supabase başlatır
npx supabase db reset       # tüm migration'ları sıfırdan çalıştırır (0001→0009)

# Geliştirme sunucusu:
npm run dev
```

### 3.3 Supabase projesini üretim için bağlamak
```bash
npx supabase login
npx supabase link --project-ref <PROJE_REF>
npx supabase db push          # migration'ları üretim Supabase'e gönder
npm run db:types               # şema değişirse TypeScript tiplerini yenile
```

### 3.4 İlk admin kullanıcısını atamak
Supabase Dashboard → SQL Editor'de çalıştır:
```sql
update public.profiles
set is_admin = true
where email = 'patron@gigatacos.ch';
```

### 3.5 Vercel deploy
```bash
vercel --prod
# Ortam değişkenlerini Vercel dashboard'dan ekle (Settings → Environment Variables)
```

---

## 4. Veritabanı Mimarisi

### 4.1 Migration sırası
`supabase/migrations/` klasöründe 9 migration vardır. **Sıra kritiktir**, bağımlılıklar aşağı-doğru akar:

```
0001_init_extensions.sql      pgcrypto, citext, set_updated_at(), iso_week_key(), week_start()
0002_profiles.sql             profiles tablosu, is_admin(), handle_new_user trigger, privilege guard
0003_chances.sql              chance_actions kural tablosu, chances ledger, award_chance() RPC
0004_games.sql                games, game_schedule, game_plays, get_leaderboard() RPC
0005_draws_coupons.sql        draws, coupons, perform_draw() / approve_draw() / redeem_coupon()
0006_campaigns_calendar.sql   special_days, campaigns, upcoming_special_days() RPC
0007_rewards_settings_mail.sql rewards, app_settings, mail_templates, mail_log
0008_engagement.sql           referrals, visits (UTM), surveys, survey_responses, reviews, claim_referral()
0009_seed.sql                 11 aksiyon kuralı · 24 oyun (FR) · 12 özel gün · varsayılan ayarlar · 5 mail şablonu
```

### 4.2 Temel güvenlik modeli — ÇOK ÖNEMLİ

**Chance ekonomisi forge-proof'tur.** Kullanıcı tarayıcıdan çekiliş hakkı, kupon veya referral kaydı YAZAMAZ. Tek yazma yolu sunucu tarafı `SECURITY DEFINER` RPC'leridir:

| RPC | Kim çağırır | Ne yapar |
|-----|------------|---------|
| `award_chance(action_code, dedup_suffix, metadata)` | Kullanıcı (server action üzerinden) | Miktar kural tablosundan okunur, sıklık limiti DB unique index ile zorlanır |
| `claim_referral(referral_code)` | Yeni kullanıcı (kayıt sonrası) | Daveti eden kişiye hak yazar, self-referral ve double-referral engeller |
| `perform_draw(draw_id)` | Admin only | Ağırlıklı rastgele kazanan seçer, `drawn` durumuna geçirir |
| `approve_draw(draw_id, valid_days?)` | Admin only | Kupon üretir, `approved` durumuna geçirir; patron onayı zorunlu |
| `redeem_coupon(code)` | Admin only | Restorantta QR/kod okumada kullanılır |

**RLS her tabloda açıktır.** `is_admin()` helper'ı tüm politikaların merkezi. Admin'i asla UI'dan değil, SQL Editor'den atayın (yukarıdaki `UPDATE` komutu).

### 4.3 Sıklık limiti mekanizması
`chances` tablosunda `UNIQUE(user_id, action_code, dedup_key)` indeksi vardır. `award_chance()` içinde `dedup_key` otomatik hesaplanır:

| Frekans | dedup_key formatı | Örnek |
|---------|-------------------|-------|
| `once` | sabit `'once'` | email_signup |
| `daily` | `'YYYY-MM-DD'` | 2026-06-10 |
| `weekly` | ISO hafta `'IYYY-"W"IW'` | 2026-W24 |
| `yearly` | `'IYYY'` | 2026 |
| `per_event` | caller'ın verdiği suffix | referral: referred_user_id |

Tüm tarih hesaplamaları `Europe/Zurich` saat dilimiyle yapılır.

### 4.4 Çekiliş durum makinesi
```
open → drawn → approved → announced → closed
```
- `open`: Katılım dönemi aktif
- `drawn`: `perform_draw()` sonrası (kazanan seçildi, patron henüz onaylamadı)
- `approved`: Patron onayladı, kupon üretildi (kullanıcı henüz habersiz)
- `announced`: Patron duyuru yapmaya karar verdi (kullanıcıya mail gönderilmeli)
- `closed`: Teslim edildi

Kullanıcılar yalnız `announced` ve `closed` durumundaki çekilişleri görebilir (RLS).

### 4.5 Tablo özeti

```
profiles          — 1:1 auth.users, FADP onay, referral_code, is_admin, is_blocked
chance_actions    — Kural tablosu (miktar buradan okunur)
chances           — Hak ledger'ı (sadece RPC yazar)
games             — 24 oyun havuzu
game_schedule     — Haftalık oyun rotasyonu (Pazartesi bazlı)
game_plays        — Kullanıcı oyun skorları
draws             — Çekilişler
coupons           — Tek kullanımlık ödül kuponları (sadece approve_draw yazar)
campaigns         — Patron kampanyaları
special_days      — Vaud/İsviçre özel günleri takvimi (12 gün seed'li)
rewards           — Ödül kataloğu
app_settings      — Anahtar/değer config (happy_hour saatleri, site_open vs.)
mail_templates    — Patron düzenleyebilir mail şablonları ({{placeholder}} token)
mail_log          — Giden tüm maillerin logu
referrals         — Kim kimi davet etti (sadece claim_referral yazar)
visits            — UTM ziyaret logları (anonim yazma, sadece admin okur)
surveys           — Anket tanımları
survey_responses  — Kullanıcı anket cevapları
reviews           — Kullanıcı değerlendirmeleri (kişi başı bir kez)
```

---

## 5. Tamamlanan Kod

### 5.1 Dosya ağacı (mevcut durum)

```
gigachance/
├── package.json                      Next 15 + Supabase + Resend + Tailwind
├── tsconfig.json                     @/* → src/* path alias
├── next.config.mjs                   Supabase görsel optimizasyonu
├── tailwind.config.ts                Marka token'ları (giga.red, giga.gold vs.)
├── postcss.config.mjs
├── middleware.ts                     Session yenileme + /admin guard
├── .env.example
├── .gitignore
├── README.md
│
├── supabase/migrations/
│   ├── 0001_init_extensions.sql
│   ├── 0002_profiles.sql
│   ├── 0003_chances.sql
│   ├── 0004_games.sql
│   ├── 0005_draws_coupons.sql
│   ├── 0006_campaigns_calendar.sql
│   ├── 0007_rewards_settings_mail.sql
│   ├── 0008_engagement.sql
│   └── 0009_seed.sql
│
└── src/
    ├── app/
    │   ├── layout.tsx                Kök layout (Inter font, FR metadata)
    │   ├── page.tsx                  Geçici ana sayfa → /inscription yönlendirme
    │   ├── globals.css               Tailwind + giga-cream body
    │   ├── compte/
    │   │   └── page.tsx              Korumalı profil (hak toplamı, referral linki)
    │   ├── (auth)/
    │   │   ├── layout.tsx            Ticket zarfı + arka plan dokusu
    │   │   ├── inscription/
    │   │   │   ├── page.tsx          Kayıt sayfası (FADP consent)
    │   │   │   └── verifiez/page.tsx "E-postanı kontrol et" sayfası
    │   │   └── connexion/
    │   │       └── page.tsx          Giriş sayfası
    │   └── auth/
    │       ├── confirm/route.ts      E-posta onay handler (verifyOtp)
    │       └── callback/route.ts     PKCE code exchange (magic link / şifre sıfırlama)
    │
    ├── components/
    │   ├── brand/
    │   │   └── Logo.tsx              GIGA CHANCE wordmark + altın ★
    │   ├── ui/
    │   │   ├── Ticket.tsx            İmza bileşen: delikli çekiliş bileti zarfı
    │   │   ├── Field.tsx             Etiketli input alanı
    │   │   ├── Alert.tsx             Hata/başarı/bilgi kutusu
    │   │   └── SubmitButton.tsx      Form gönderme butonu (useFormStatus ile)
    │   ├── auth/
    │   │   ├── InscriptionForm.tsx   Kayıt formu (FADP consent + referral)
    │   │   └── ConnexionForm.tsx     Giriş formu
    │   └── account/
    │       └── ReferralLink.tsx      Panoya kopyala bileşeni
    │
    └── lib/
        ├── auth/
        │   └── actions.ts            signUp · signIn · signOut · processPostAuth
        ├── supabase/
        │   ├── client.ts             Tarayıcı client (anon key, RLS'e tabi)
        │   ├── server.ts             Sunucu client (cookie session)
        │   ├── admin.ts              Service-role client (RLS bypass, sadece server)
        │   └── middleware.ts         updateSession + /admin guard
        ├── types/
        │   └── database.ts           Tüm tablolar + RPC'ler TypeScript tipi
        └── utils/
            └── utm.ts                UTM log helper
```

### 5.2 Marka token'ları (tailwind.config.ts)

| Token | Hex | Kullanım |
|-------|-----|---------|
| `giga-red` | #CC1414 | Ana marka rengi (butonlar, başlıklar) |
| `giga-red-dark` | #A30F0F | Hover durumu |
| `giga-ink` | #1A0A0A | Metin |
| `giga-gold` | #FFD700 | **YALNIZCA** "şans/ödül" anları için ayrılmış |
| `giga-cream` | #FFF8F2 | Sayfa arkaplanı |

**Önemli:** `giga-gold` tasarımda yalnız şu yerlerde görünmeli: kazanan tebrik ekranı, kupon görüntüleme, hak sayacının yıldızı. Genel dekorasyonda kullanmak marka kimliğini seyreltiyor.

---

## 6. Auth Akışı Özeti

```
Kayıt (/inscription?ref=KOD)
  ↓ FADP onay checkbox zorunlu
  ↓ signUpAction() → Supabase auth.signUp (consent metadata'da)
  ↓ handle_new_user() trigger → profiles kaydı (server tarafı)
  ↓ Eğer e-posta onayı açıksa → /inscription/verifiez
  ↓ Kullanıcı maildeki linke tıklar → /auth/confirm
  ↓ processPostAuth(): award_chance('email_signup') + claim_referral() (eğer ref çerezi varsa)
  ↓ /compte

Giriş (/connexion)
  ↓ signInAction() → signInWithPassword
  ↓ processPostAuth() (idempotent, tekrar çalışmak güvenli)
  ↓ redirect (eğer ?redirect=/admin gibi gelindiyse oraya)

/admin koruma
  middleware.ts → auth.getUser() + profiles.is_admin
  is_admin = false → /
  oturum yok → /connexion?redirect=/admin
```

---

## 7. Eksik Olan / Henüz Yapılmayanlar

Aşağıdaki sekiz faz **henüz geliştirilmemiştir**. Kısa açıklamalar ve öncelikler verilmiştir.

Detaylı yol haritası için: `YOL_HARITASI.md`

| Faz | İçerik | Öncelik |
|-----|--------|---------|
| 5 | `/tirage` sayfası (aktif çekiliş, geri sayım, hak toplamı) + `daily_visit` hakkı | 🔴 Kritik |
| 6 | `/jeux` (haftalık oyun) + skor kaydetme + `play_weekly_game` / `high_score` hakkı | 🔴 Kritik |
| 7 | `/admin` panel — 4 modül (kazanan, kampanya, istatistik, ayarlar) | 🔴 Kritik |
| 8 | Mail sistemi (Resend entegrasyonu, şablon render, mail_log yazma) | 🟡 Yüksek |
| 9 | Kupon sistemi kullanıcı yüzü (`/compte` kuponlar sekmesi, QR gösterimi) | 🟡 Yüksek |
| 10 | `/gagnants` (kazananlar arşivi), `/recompenses` (ödüller), `/a-propos` (hakkında) | 🟡 Orta |
| 11 | Oyun döngüsü: Pazartesi gecesi otomatik rotasyon (Vercel Cron) + Happy Hour kontrolü | 🟡 Yüksek |
| 12 | Deploy: domain bağlama, Supabase üretim migration, Resend domain doğrulama | 🔴 Kritik |

---

## 8. Bilinen Açık Kararlar ve Sorular

Aşağıdaki maddeler müşteri veya hukuki onay beklemektedir. Geliştirme blokajı yok, ancak devreye almadan önce yanıt alınmalıdır:

1. **Loto-SF izni:** Brief §11 "Vaud kanton izni gereklidir" diyor. Müşteri avukatından onay alınmadan çekiliş canlıya alınamaz. İzin alındığında kod değişikliği gerektirmez.

2. **FADP gizlilik politikası metni:** `/confidentialite` sayfasının hukuki içeriği hazır değil. Teknik kanca (consent_privacy kaydı, consent_at damgası) veritabanında hazır; sayfa içeriği avukattan gelmeli.

3. **Oyun adları FR tercümesi:** 24 oyun adı TR→FR Claude tarafından çevrildi (`0009_seed.sql`). Müşteri onayı bekleniyor.

4. **Haftalık çekiliş ← aylık çekiliş:** Brief hem haftalık hem aylık çekilişten söz ediyor. Aylık hakkın haftalık hakları kapsayıp kapsamadığı (kümülatif mi, sıfırlanıyor mu?) netleşmemiş. Şu anki model: hak `earned_at` aralığıyla filtre; hem haftalık hem aylık `draws` kaydı açılıp `period_start`/`period_end` ile ayrı olarak tanımlanabilir.

5. **Güvenli oyun skoru:** Müşteri brief'i oyun detaylarını vermiyor. Mini-oyunlar client-side çalışacak; güvenilir skor için sunucu-tarafı imzalama veya replay doğrulaması gerekip gerekmediği netleşmeli.

---

## 9. Kritik Geliştirici Uyarıları

> Bu uyarılar güvenlik ve mantık bütünlüğü açısından **ihlal edilmemelidir.**

1. **`chances`, `coupons`, `referrals` tablolarına doğrudan INSERT/UPDATE yazmayın.** Her zaman RPC kullanın: `award_chance()`, `claim_referral()`, `approve_draw()`.

2. **`createAdminClient()` (service-role) yalnız sunucu tarafında çağrılabilir.** Bu client'ı bir Client Component'a veya tarayıcıya ulaşabilecek herhangi bir yere import etmeyin. `admin.ts` başında `import 'server-only'` eklenebilir (ekstra koruma için önerilir).

3. **`is_admin` sütununu profil update'iyle değiştirmeye çalışmayın.** `protect_profile_columns()` trigger'ı bunu engeller. Admin atamak için yalnız `SQL Editor → UPDATE profiles SET is_admin = true` kullanın.

4. **Tarih/saat hesaplamalarında `Europe/Zurich` saat dilimini kullanın.** Haftalık döngüler (oyun rotasyonu, ISO hafta, daily dedup) Pazar/Pazartesi gecesi yarısı değil Zürih saatiyle değişir. `iso_week_key()` ve `week_start()` DB fonksiyonları bunu sağlar; client-side hesaplama yaparken `Intl.DateTimeFormat('fr-CH', {timeZone:'Europe/Zurich'})` kullanın.

5. **Yeni chance aksiyonu eklemek için önce `chance_actions` tablosuna** yeni satır ekleyin (`INSERT INTO chance_actions`), sonra ilgili RPC çağrısını kodlayın. Miktar hiçbir zaman client'tan gelmemeli.

6. **Ortam değişkenlerini `.env.local`'den farklı yerlere koymayın.** `SUPABASE_SERVICE_ROLE_KEY` asla `NEXT_PUBLIC_` prefixi almamalı.

---

## 10. Sıkça Sorulan Sorular

**S: Yeni bir çekiliş nasıl oluşturulur?**  
Admin panel'den (Faz 7) veya geçici olarak Supabase Table Editor'den `draws` tablosuna `status='open'` ile satır eklenir. `period_start` ve `period_end` UTC olarak girilmeli.

**S: Oyun rotasyonu manuel olarak değiştirilebilir mi?**  
Evet. `game_schedule` tablosunda ilgili haftanın `game_id`'sini güncelleyip `is_manual_override=true` set edin. Rotasyon cron'u `is_manual_override=true` olan kayıtlara dokunmaz.

**S: Kullanıcı bloklanınca ne olur?**  
`award_chance()` çağrısında `is_blocked=true` olan kullanıcılar exception alır. `perform_draw()` ağırlıklı seçimde bloklu kullanıcıları dışlar. Mevcut hak bakiyesi korunur (geri alınmaz).

**S: Mail şablonlarındaki `{{placeholder}}`'lar nasıl çalışır?**  
Faz 8'de gelecek mail gönderme kodunda `body_fr` metni plain string replace ile işlenecek. Örnek: `body.replace('{{display_name}}', profile.display_name)`. Şablon tokenları sabit: `display_name`, `reward`, `coupon_code`, `expires_at`, `game_name`, `campaign_name`.

---

## 11. Verilen Kararlar Hakkında Notlar

Bu projedeki bazı tasarım kararları bilinçli olarak yapılmıştır. Yeni ajansın bunları değiştirmemesi önerilir; değiştirilecekse aşağıdaki etkileri dikkate alınmalıdır:

| Karar | Neden yapıldı | Değiştirmenin riski |
|-------|--------------|---------------------|
| RPC tabanlı chance yazma | Kullanıcı tarayıcıdan hak miktarını tahrif edememesi için | RPC atlanırsa güvenlik modeli tamamen çöker |
| `dedup_key` unique index | Race condition olmadan sıklık limiti | Kaldırılırsa kullanıcılar çift-kazanabilir |
| `is_admin` sütun koruması (trigger) | UI üzerinden privilege escalation önlemek için | Kaldırılırsa her kullanıcı admin olabilir |
| `approved` durumu (patron onayı) | Müşteri brief Mod.1 gereği; patron her kazananı onaylamalı | Kaldırılırsa tüm çekiliş duyuruları otomatikleşir |
| `consent_privacy` trigger'ı | FADP (İsviçre KVKK) zorunlu açık rıza kaydı | Kaldırılırsa yasal uyum riski |
| `httpOnly` referral çerezi | Referral kodu URL'de kalmadan güvenli aktarım | Kaldırılıp query param yapılırsa log'larda kişisel veri sızar |

---

*Bu belge projenin Haziran 2026 itibariyle teslim edilen halini yansıtmaktadır.*  
*Sorular için önceki geliştiriciyle iletişime geçin.*
