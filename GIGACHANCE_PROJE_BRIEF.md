# GigaChance.ch — Tam Proje Brief
> Bu dosya, projeyi geliştirecek ajans/geliştirici için hazırlanmıştır.
> Tüm kararlar müşteri ile birlikte alınmış olup aşağıdaki detaylar kesinleşmiştir.

---

## ⚠️ AJANSA KESİN UYARILAR — OKUMADAN BAŞLAMA

```
1. Bu belgede yazan her şey müşteri onaylıdır. Kendi yorumunla değiştirme.
2. Olmayan özellik ekleme. Belgede yazmıyorsa, müşteriye sor.
3. Tahmin yürütme. "Muhtemelen şöyle istemişlerdir" diye kod yazma.
4. Eksik gördüğün her şeyi müşteriye sor, kendin doldurma.
5. Teknik stack belirlenmiştir: Next.js + Tailwind CSS + Supabase. Değiştirme.
6. Domain GigaChance.ch olarak belirlenmiştir. Başka öneri getirme.
7. Oyun listesi 24 oyundur. Azaltma, değiştirme, farklı öneri getirme.
8. Patron paneli 4 modüldür, tümü eşit önceliklidir.
9. İsviçre hukuku: Çekiliş/tombola için Canton de Vaud izin koşullarını müşteriyle netleştir.
10. KVKK/FADP: E-posta toplama formlarında İsviçre veri koruma kanununa uygun onay metni şart.
```

---

## 1. Proje Özeti

**Proje Adı:** GigaChance.ch
**Müşteri:** Giga Tacos Morges şube sahibi
**Amaç:** Dijital oyun ve çekiliş platformu aracılığıyla Giga Tacos Morges markasını tanıtmak, müşteri tabanını büyütmek ve Instagram takipçisini artırmak.
**Hedef Kitle:** Morges ve çevresi (Canton de Vaud), 18–35 yaş, Fransızca konuşan kitle.
**Dil:** Fransızca (site tamamı Fransızca olacak)

---

## 2. Domain & Hosting

| Kalem | Karar |
|-------|-------|
| Domain | `GigaChance.ch` |
| Geçici Hosting | Vercel (ücretsiz, sunum aşaması) |
| Kalıcı Hosting | Vercel + `gigachance.ch` domain (Switch.ch veya Infomaniak.com üzerinden alınacak) |
| Ortam | Production + Staging branch |

---

## 3. Teknik Stack

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js (App Router) |
| Stil | Tailwind CSS |
| Veritabanı | Supabase (ücretsiz plan — başlangıç) |
| Auth | Supabase Auth (e-posta tabanlı) |
| Mail | Supabase + transactional mail servisi (Resend veya Postmark önerilir) |
| Deploy | Vercel |

---

## 4. Site Yapısı — Sayfalar

| Sayfa | URL | İçerik |
|-------|-----|--------|
| Ana Sayfa | `/` | Haftalık çekiliş/oyun tanıtımı, katıl butonu, geri sayım |
| Çekiliş | `/tirage` | Bu haftanın ödülü, nasıl katılınır, geri sayım sayacı |
| Oyunlar | `/jeux` | Aktif haftalık oyun + puan tablosu |
| Ödüller | `/recompenses` | Kazanılabilir tüm ödüller, menü fotoğrafları, CHF değeri |
| Kazananlar | `/gagnants` | Geçmiş kazananlar listesi (şeffaflık) |
| Hakkında | `/a-propos` | Giga Tacos Morges tanıtımı, adres, Instagram linki |
| Patron Paneli | `/admin` | Şifre korumalı yönetim paneli (aşağıda detaylı) |

---

## 5. Çekiliş Hakkı Kazanma Sistemi

Kullanıcılar aşağıdaki aksiyonlarla çekiliş hakkı kazanır. Her hak veritabanında loglanır.

| Aksiyon | Kazanılan Hak | Sıklık |
|---------|---------------|--------|
| E-posta ile kayıt | +1 | Bir kez |
| Instagram takip et | +1 | Bir kez |
| Arkadaş davet et (referral link) | +1 | Her davet |
| Günlük site ziyareti | +1 | Günde 1 kez |
| Doğum günü haftası | +3 | Yılda 1 kez |
| Yorum/değerlendirme bırak | +2 | Bir kez |
| Anketi doldur | +2 | Her anket |
| Sosyal medyada paylaş | +1 | Haftada 1 kez |
| Happy Hour girişi (Salı 14:00–16:00) | +2 | Haftada 1 kez |
| Haftalık oyunu oyna | +1 | Haftada 1 kez |
| Oyunda yüksek skor (ilk 3) | +2 | Haftada 1 kez |

---

## 6. Ödül Sistemi

| Periyot | Ödül |
|---------|------|
| Haftalık | 1 ücretsiz menü |
| Aylık | 2 kişilik özel menü |
| Özel kampanya | Patronun belirlediği ürün/menü |
| Büyük özel günler (Noel, 1 Ağustos) | Patronun belirlediği büyük ödül |

---

## 7. Oyun Sistemi

### Genel Kurallar
- **24 oyun** havuzu — 6 ay boyunca hiç tekrar yok
- Haftalık otomatik rotasyon (sistem her Pazartesi değiştirir)
- Zorluk seviyesi: **Orta** (kolay değil)
- Patron isterse haftanın oyununu manuel değiştirebilir
- Özel kampanya oyunu normal takvimin önüne geçer

### 24 Oyun Listesi

| # | Oyun Adı | Açıklama | Zorluk Unsuru |
|---|----------|----------|---------------|
| 1 | Taco Yakalama | Düşen tacoları yakala | Hız giderek artar |
| 2 | Malzeme Hafıza | Menü kartlarını eşleştir | 16 kart, süre kısa |
| 3 | Sipariş Tahmini | En çok satan hangisi? | 3 şans hakkı |
| 4 | Hız Testi | Doğru malzemeyi seç | Süre giderek azalır |
| 5 | Taco Builder | Sırayla malzeme ekle | Yanlış sırada başa dön |
| 6 | Fiyat Tahmin | Menü fiyatını bil | ±0.50 CHF tolerans |
| 7 | Spin the Wheel | Çark çevir | Engel sektörler mevcut |
| 8 | Giga Quiz | Giga Tacos soruları | 10 soru, 2 joker hakkı |
| 9 | Kelime Bul | Menü kelimeleri | Kelimeler gizli başlar |
| 10 | Skor Koşusu | Sonsuz koşu | Engeller giderek artar |
| 11 | Renk Eşleştir | Sos renklerini eşleştir | Renkler birbirine benzer |
| 12 | Gizli Malzeme | Karanlıkta malzeme bul | Görüş alanı daralır |
| 13 | Tacos Puzzle | Parçaları birleştir | Parça sayısı artar |
| 14 | Doğru Tarif | Hangisi sahte tarif? | Seçenekler çok benzer |
| 15 | Sos Seç | Körü körüne sos eşleştir | Tanımlama verilmez |
| 16 | Zincir Sipariş | Sıralı siparişi hatırla | 7 ürün sırası |
| 17 | Bul Farklıyı | 2 taco görseli, farkı bul | 5 fark, iyi gizlenmiş |
| 18 | Sayı Tahmin | Kaç kalori? | ±50 kalori tolerans |
| 19 | Harf Çorbası | Menü ismini bul | Harfler karışık |
| 20 | Taco Geometri | Doğru şekli seç | Yanıltıcı seçenekler |
| 21 | Müşteri Ol | Siparişi doğru al | Müşteri profili değişir |
| 22 | Süper Hafıza | 20 saniyelik menü ezberi | Tek görüntüleme hakkı |
| 23 | Kim Kazandı? | Geçmiş sonucu tahmin et | İstatistik yorumu gerekir |
| 24 | Giga Labirent | Taco'yu hedefe ulaştır | Labirent giderek karmaşıklaşır |

---

## 8. Patron Paneli — 4 Modül

### Modül 1: Kazanan Yönetimi & Mail Sistemi

**Kazanan belirleme:**
- Haftalık/aylık çekiliş otomatik veya manuel yapılabilsin
- Kazanan patron onayı olmadan ilan edilmesin (onay butonu)
- Kazanan geçmişi: tarih, isim, ödül, teslim durumu
- Ödül teslim edildi mi → manuel işaretle

**Mail sistemi — otomatik gönderimler:**
- Kazanana tebrik maili → içinde tek kullanımlık kupon kodu (7 gün geçerli)
- Ödül teslim edilmezse → 3. günde otomatik hatırlatma maili
- Yeni oyun başladığında → tüm kayıtlı kullanıcılara bildirim
- Yeni kampanya başladığında → tüm kullanıcılara bildirim
- Özel gün yaklaşınca → 2 gün önceden otomatik mail

**Kupon kodu özellikleri:**
- Tek kullanımlık
- Süreli (varsayılan 7 gün, patron ayarlayabilir)
- Restoranda ekrana gösterilerek kullanılır
- Patron panelinde kullanıldı/kullanılmadı görünür

### Modül 2: Kampanya & Oyun Yönetimi

**Oyun takvimi:**
- 24 oyun 6 aylık takvime sistem tarafından otomatik yerleştirilir
- Patron isterse o haftanın oyununu manuel değiştirebilir
- Özel kampanya oyunu aktif edildiğinde normal takvimin önüne geçer

**Kampanya oluşturma formu:**
- Kampanya adı & açıklaması
- Başlangıç & bitiş tarihi
- Bağlı oyun seçimi (24 oyundan biri)
- Ödül tanımı (yeni ürün, özel menü, vb.)
- Hedef: herkese mi, sadece kayıtlı kullanıcılara mı?

**İsviçre & Canton de Vaud Otomatik Kampanya Takvimi:**

| Tarih | Özel Gün | Kampanya Önerisi |
|-------|----------|-----------------|
| 1 Ocak | Nouvel An | Yılın ilk büyük çekilişi |
| Şubat | Carnaval de Morges | Maskeli tema kampanyası |
| Mart/Nisan | Pâques | Paskalya sürprizi |
| 1 Mai | Fête du Travail | Çalışanlara özel |
| Mayıs | Ascension | Hafta sonu kampanyası |
| Haziran | Fête de la Musique | Müzik temalı oyun |
| 1 Ağustos | Fête Nationale Suisse | Yılın en büyük kampanyası |
| Eylül | Vendanges de Morges | Bağbozumu festivali teması |
| Ekim | Halloween | Korku temalı oyun |
| 11 Kasım | Saint-Martin | Geleneksel Vaud yortusu |
| 6 Aralık | Saint-Nicolas | Çocuk dostu kampanya |
| 24–25 Aralık | Noël | Yılın en büyük ödülü |

> **NOT:** Bu tarihler sistemde hatırlatma olarak görünmeli, patron aktif etmeden kampanya başlamamalıdır.

### Modül 3: İstatistik & Raporlar

**Kullanıcı istatistikleri:**
- Toplam kayıtlı kullanıcı sayısı
- Bu hafta / bu ay yeni kayıt
- En aktif kullanıcılar (en çok hak kazanan)
- Kullanıcı büyüme grafiği (haftalık / aylık)

**Oyun istatistikleri:**
- En çok oynanan oyun
- Ortalama oynama süresi
- Tamamlanma oranı
- En yüksek skorlar

**Çekiliş istatistikleri:**
- Katılım sayısı (haftalık / aylık)
- Ortalama çekiliş hakkı per kullanıcı
- Kazanan geçmişi

**Pazarlama istatistikleri:**
- Instagram'dan gelen ziyaretçi (UTM parametresi ile)
- Poşet QR kodundan gelen ziyaretçi (ayrı UTM)
- En çok hangi kanaldan kayıt olunuyor

### Modül 4: Genel Ayarlar

- Ödül tanımları & güncelleme
- Mail şablonları düzenleme (patron kendi metinlerini yazabilsin)
- Kupon kodu ayarları (geçerlilik süresi, kullanım limiti)
- Happy Hour saat ayarı
- Site açık/kapalı modu (bakım için)
- Kullanıcı yönetimi: engelle, sil, manuel ekstra hak ver

---

## 9. Instagram Entegrasyon Stratejisi

### Bağlantı Noktaları
- Sitede her sayfada sabit Instagram ikonu
- "Suis-nous sur Instagram, gagne +1 chance" butonu
- Kazanan açıklamasında → "@kullaniciadi" şeklinde paylaşım
- Instagram bio → tek link: gigachance.ch
- Her Instagram post'unda "Lien en bio 🔗" notu
- Story'de link sticker → gigachance.ch

### Haftalık Instagram İçerik Takvimi (Patron Yönetir)

| Gün | İçerik | Amaç |
|-----|--------|-------|
| Pazartesi | Haftanın oyunu duyurusu | Siteye trafik |
| Salı | Happy Hour hatırlatması | +2 hak fırsatı |
| Çarşamba | "Kaç kişi katıldı?" sayaç | Merak & aciliyet |
| Perşembe | Menü/ödül fotoğrafı | İştah açma |
| Cuma | Çekiliş sonucu & kazanan | Viral paylaşım |
| Cumartesi | Kullanıcı içeriği / yorum | Sosyal kanıt |
| Pazar | Gelecek hafta oyun teaser | Merak uyandırma |

### Hazır Caption Şablonu (Patrona verilecek)

```
🎮 Cette semaine : [OYUN ADI]
👉 Joue sur gigachance.ch
🏆 Gagne un menu offert !

Pour participer :
1. Suis notre page @gigatacos_morges
2. Tague un(e) ami(e) en commentaire
3. Va sur gigachance.ch et joue !

Bonne chance à tous ! 🍀
#GigaChance #GigaTacos #Morges #Vaud #TacosMorges #BonPlan
```

### Hashtag Seti

**Her zaman kullanılacak:** `#GigaChance` `#GigaTacos` `#Morges` `#Tacos`
**Yerel erişim için:** `#Vaud` `#Lausanne` `#RestaurantMorges` `#BonPlan` `#LaCoте`

### QR Kod & Poşet Broşürü
- QR kod → `gigachance.ch?utm_source=sachet` (UTM ile takip)
- Metin: **"Scan & Gagne !"**
- Instagram hesabı: `@gigatacos_morges`
- Alt mesaj: "Chaque semaine, un menu offert à gagner"

---

## 10. Görsel Kimlik

### Renk Paleti
| Renk | Hex | Kullanım |
|------|-----|---------|
| Kırmızı | `#CC1414` | Ana renk, butonlar, başlıklar |
| Beyaz | `#FFFFFF` | Arka plan, metin |
| Koyu | `#1A0A0A` | Yazı rengi |
| Altın | `#FFD700` | Şans elementi, yıldız, ödül vurgusu |

### Logo
- Orijinal Giga Tacos logosuna birebir sadık kalınacak
- "GIGA TACOS" yazısı → **"GIGA CHANCE"** olarak değiştirilecek
- "ORIGINAL FRENCH TACOS" → **"JOUE & GAGNE"** olarak değiştirilecek
- Bere + bıyık aynen korunacak
- Tek eklenti: bereye küçük altın yıldız (★)
- Logo ajansa sipariş edilecek, ajans bu brief'e göre hazırlayacak

### Tipografi
- Ana başlık: Bold serif (Georgia veya benzeri — orijinal logoyla uyumlu)
- Gövde metni: Sans-serif, okunabilir
- Buton metni: Bold, büyük harf

---

## 11. İsviçre Hukuki Notlar

> **⚠️ Geliştirici bu konuları kendi başına çözemez — müşteriyle birlikte avukata danışılmalıdır.**

1. **Çekiliş/Tombola izni:** Canton de Vaud'da parasal değeri olan çekilişler için Loto-SF izni gerekebilir. "Ücretsiz katılım" modeli bu zorunluluğu azaltabilir ancak kesin olmaz.
2. **FADP (Federal Act on Data Protection):** E-posta ve kişisel veri toplayan her form için açık onay metni zorunludur. Formda "J'accepte la politique de confidentialité" onay kutusu şart.
3. **Kupon geçerliliği:** Yazılı ödül vaatleri (mail ile gönderilen kuponlar) İsviçre tüketici hukukuna göre bağlayıcı olabilir.

---

## 12. Proje Aşamaları (Önerilen)

| Aşama | Kapsam |
|-------|--------|
| **Faz 1** | Temel site + kayıt sistemi + 1 oyun + çekiliş modülü + Vercel deploy |
| **Faz 2** | Patron paneli (4 modül) + mail sistemi + kupon sistemi |
| **Faz 3** | Tüm 24 oyun + otomatik rotasyon + kampanya sistemi |
| **Faz 4** | İstatistik paneli + UTM takibi + optimizasyon |

---

## 13. Teslim Kriterleri

- [ ] Mobil öncelikli (responsive) tasarım
- [ ] Fransızca arayüz
- [ ] Supabase ile çalışan kayıt & hak sistemi
- [ ] Patron paneli şifre korumalı
- [ ] Mail sistemi çalışır (kazanan bildirimi + yeni oyun bildirimi)
- [ ] UTM parametreleri ile trafik kaynağı takibi
- [ ] 24 oyun havuzu, haftalık otomatik rotasyon
- [ ] İsviçre veri koruma uyumlu onay formu
- [ ] Vercel'de canlı deploy

---

*Bu belge son güncelleme: Haziran 2026*
*Müşteri: Giga Tacos Morges şube sahibi*
*Proje koordinatörü: Kral*
