# Bekamar | Teknik kişisel veri işleme envanteri

**20 Aralık 2026 · Şirket yönetimi ve hukuk danışmanı için · 6698 sayılı Kanun kapsamında teknik inceleme**

## Yönetici özeti

**Canlı site ile geliştirme sürümü farklıdır.** Bugünkü ziyaretçi bilgilendirmesinde canlı bulgular esas alınmalı, yeni sürüm yayına alınırken envanter yeniden karşılaştırılmalıdır. İnceleme hukuki sebep, rıza zorunluluğu, tarafların hukuki sıfatı veya mevzuata uygunluk kararı içermez.

| Öncelik | Doğrulanan durum | Karar için gereken bilgi |
|---|---|---|
| 1 | Canlı ana sayfada tercih belirtmeden analitik istekleri ve YouTube çerezleri oluştu. | Etiketlerin amacı, izin sırası, reklam bağlantıları ve alıcı ülkeler |
| 2 | Canlı iletişim formu dört zorunlu alan içeriyor. Yerel sürümde üç form ve farklı bir e-posta altyapısı var. | Canlı POST işlemcisinin kaynak kodu, alıcılar ve saklama düzeni |
| 3 | Yerel iletişim sayfasında geçici bilgilendirme bulunuyor. Ana sayfadaki harita düğmeye basmadan yüklenebiliyor. | Metinlerin yerleşimi ve dış içeriklerin yüklenme koşulları |
| 4 | Yerel PHP uygulaması talepleri e-posta için hazırlıyor. Olay kaydı ve hız sınırı dosyaları da var. | Posta, günlük, özet ve yedeklerin ayrı ayrı silinme süreleri |

### Kapsam ve kanıtların okunması

- **Yerel** yollar `bekamar-vscode/` köküne göredir. Git tabanı `72419be`, kaydedilmemiş Git değişiklikleri ve izlenmeyen API dosyaları dahil diskteki çalışma kopyası incelendi. `../mail-private/` web kökü dışındaki kardeş dizindir. Satırlar 1'den başlar. Bazı HTML bölümleri tek satırdır.
- Kaynak ve içerik taraması 86 HTML, 3 HTM, 32 CSS, 32 JS, 2 genel PHP, 16 Python, 35 JSON ve 1 JSONC dosyasını, ayrıca özel PHP kodunu, bağımlılık kayıtlarını ve kurulum belgelerini kapsadı. Form, ağ, depolama, günlük ve veri aktarımıyla ilgili eşleşmeler kod akışı üzerinden incelendi. Bu çalışma her bağımlılığın her satırının elle denetimi veya ikili dosyaların adli incelemesi değildir. Tarayıcı profilleri, Git geçmişi, test kayıtlarının içeriği, görsel/PDF arşivleri ve yedekler ziyaretçi uygulamasına dahil edilmedi. Kardeş `../bekamar-clean/js/contact.js:9–10,49–50` ayrı bir kopyadır. Yayın kanıtı sayılmadı.
- **C** öneki `https://bekamar.com` üzerindeki herkese açık HTTP yanıtını gösterir. Örneğin **C/:1181** ana sayfa HTML yanıtının 1181. satırıdır. Dinamik yanıtların satırları değişebilir. **Ağ** ve **Depolama** kayıtlarının kaynak satırı yoktur. Bunlar için gözlenen URL, istek veya anahtar ve varsa ilgili kaynak satırı verildi. Olumsuz bulguların dayanağı tarama kapsamı ve en yakın alan/işlem tanımıdır.
- **Yöntem** — Ayrı temiz Edge/Chromium oturumlarında yerel PHP sunucusu ve canlı kökende sırasıyla `/`, `/bize-ulasin/`, `/florim/`, `/calisco/`, `/subelerimiz/` açıldı. Beşer yanıt HTTP 200 döndü. Bu durum yolların aynı içeriği sunduğunu göstermez. İlk iframe görünür alana kaydırıldı. Ana sayfa ve iletişim ek olarak yaklaşık 5,6 saniye beklenerek incelendi. Yerel iletişim haritası tıklandı. Canlı ürün sayfası ayrıca HTML üzerinden kontrol edildi. Form, arama veya e-posta gönderilmedi. Gerçek kayıtlar, çerez değerleri ve anahtarlar rapora alınmadı. Ölçümler tek tarayıcı ve sınırlı etkileşim örneğidir.

## 1. Toplanan ve işlenen bilgiler

### 1.1 Canlı ziyaretçi, arama yapan kişi ve iletişim talebi sahibi

| İşlem | Veri ve zorunluluk | Hedef ve kanıt |
|---|---|---|
| İletişim | Ad soyad `name`, e-posta `email`, serbest konu `subject`, mesaj `message` HTML'de zorunlu. Görünür isteğe bağlı alan, telefon veya dosya eki görülmedi. | POST `/bize-ulasin` · C/:1181–1206, C/bize-ulasin/:315–340, C/calisco/:366–391 |
| Gizli veriler | `token` ve `g-recaptcha-response`. İkincisini Google doğrulama akışı dolduruyor. İlk belirtecin işlevi ve sunucudaki kontroller bilinmiyor. | C/:1182,1206, C/bize-ulasin/:316,340, C/static/js/general.js:203 |
| Ürün bağlamı | C/granit?renkler:523 üzerinden ulaşılan C/rosa-pink:10,360–385 genel formu içeriyor. Ayrı ürün kodu alanı yok. Kullanıcı konuya veya mesaja ürün yazabilir. Yönlendiren sayfa başlığı üzerinden bağlamın sunucuya ulaşması mümkün. | POST `/bize-ulasin`. Ürünün sunucuda ilişkilendirilmesi doğrulanmadı. |
| Site araması | İki arama formunda zorunlu serbest metin `q`. Sorgu URL'de yer alır. Geçmişe, erişim günlüklerine veya sayfa URL'sini alan analitiğe yansıma ihtimali var. | GET `/arama-sonuclari?q=…` · C/:64–67,235–238, C/bize-ulasin/:64–67,235–238 |
| Dil | `server` adlı zorunlu seçim denetimleri Türkçe ve İngilizce yollarını sunuyor. İletişim formunun dışında. Tercihin kalıcılığı bilinmiyor. | C/:54–56,262–264 ve tarayıcı DOM gözlemi |

### 1.2 Yerel sürümdeki form şeması

Sınırlar sunucu kodundaki karakter sayılarıdır. Kaynaklar `bize-ulasin/index.html:56–69`, `florim/index.html:394`, `calisco/index.html:264`, `../mail-private/validate.php:19–56`, `js/contact.js:75–114`.

| Alan | Bize Ulaşın | Florim ve Calisco |
|---|---|---|
| İsim | `name` zorunlu 2–100 | `firstName`, `lastName` ayrı ayrı zorunlu 2–50. Postada birleştirilir. |
| E-posta | `email` zorunlu 5–254 | Aynı |
| Telefon | `phone` isteğe bağlı | Zorunlu. Her iki form türünde doluysa en az 7 rakam ve en fazla 40 karakter |
| Konu | `topic` zorunlu. Doğal taş ürünleri, proje ve fiyat teklifi, showroom ziyareti, bayilik ve iş ortaklığı veya diğer | Gizli ve sabit `Katalog / Numune talebi` |
| Talep | Konudan türetilir | `requestType` zorunlu. Katalog, numune veya ikisi |
| Firma, ürün | Elle girilen ayrı alan yok | `company` en fazla 120, `product` en fazla 160. İkisi de isteğe bağlı |
| Mesaj | `message` zorunlu 2–5000 | İsteğe bağlı 0–3000. Seçime göre düzenlenebilir taslak oluşur. |
| Teknik alanlar | `page=bize-ulasin`, koşullu `productId` | `page=florim` veya `calisco` |
| Bot kontrolü | Her üç formda JS'nin eklediği gizli `website` boş olmalı | Aynı. Gizli Turnstile kapsayıcısı tek başına token üretmiyor. |

**Ürün bilgi talebi.** Doğal taş, katalog ve Kale detay bağlantıları grup ve ürün anahtarını URL'ye ekler. Tek ve uygun biçimli `productId` için tarayıcı önce GET `/api/product.php?id=…` çağırır. Eşleşen ürün özeti gösterilir, kimlik POST gövdesine eklenir. PHP yerel HTML/JSON kataloğundan tekrar doğrular. Eşleşirse talep türü, ürün adı, kategori, varsa marka, ürün kimliği, ürün bağlantısı ve seçilen konu iletişim bilgileriyle birleşir. Ürün adı e-posta konusunda da görünür. Eşleşme yoksa ürün bağlamı oluşmayabilir. `konu` ve `talep` parametreleri de mesajı önceden doldurabilir. URL'deki ilgi bilgisi form gönderiminden önce oluşur.

Kanıtlar — `js/natural-stone.js:45–52`, `t-one/t-one.js:228–234`, `kale/t-one/alaska-white-parlak-porselen-plaka-310101109149/index.html:50`, `js/contact.js:9–52,109–114`, `api/product.php:3–13`, `../mail-private/product.php:5–65`, `../mail-private/validate.php:47–56`, `../mail-private/mail.php:20–24`. `js/stone-catalog.js:38–41` içindeki eski `urun` parametresi tek başına bu doğrulamayı başlatmaz.

**Diğer girdiler.** Yerel blog ve katalog aramaları tarayıcıda filtreleme için okunuyor. Bu arama metinlerini gönderen ayrı istek saptanmadı. Ürün, marka ve sayfa URL parametreleri ayrı tutulmalı. Kaynaklar `blog/index.html:79`, `js/blog.js:1571`, `kale/index.html:57`, `kale/collections.js:16`, `florim/index.html:44`, `calisco/index.html:36`, `cimstone/index.html:39`, `t-one/arsiv.html:58`, `t-one/t-one.js:95–106,363–369,438–456`. `granit/index.html:507`, `mermer/index.html:380`, `onyx/index.html:101`, `quartzite/index.html:261`, `traverten/index.html:87` içindeki dialog formları pencere kapatır.

### 1.3 Otomatik veriler

- Her HTTP(S) alıcısı bağlantının çıkış IP'sini ve kendisine gelen isteği görebilir. Proxy varsa görülen IP değişebilir. İstenen yol, sorgu, zaman, tarayıcı başlıkları, izin verilen yönlendiren adres ve ilgili alanın çerezleri alıcıya göre değişir. Sunucuda bunların hangilerinin kaydedildiği bilinmiyor. Yerel PHP, Host, Origin, varsa Referer ve Sec-Fetch-Site ile içerik bilgilerini denetliyor. Hız sınırında `REMOTE_ADDR` kullanıyor. `../mail-private/validate.php:4–18`, `../mail-private/limit.php:9–22`.
- Canlı **Ağ** kaydında Google Analytics isteklerinde sayfa URL'si ve başlığı, istemci ve oturum tanımlayıcıları, dil, ekran ve görünüm boyutları, tarayıcı/platform bilgileri ile olay parametreleri görüldü. Örnek alanlar `dl, dt, cid, sid, ul, sr, vp, uafvl, uap, en`. C/:1300–1306 ve bölüm 3. Form içeriğinin Google'a gönderildiği doğrulanmadı.
- Yerel istemci bağlantı kalitesi, veri tasarrufu ve azaltılmış hareket tercihlerini görsel/video davranışı için okuyor. `js/main.js:127`, `js/hero-video.js:5`, `quartzite/index.html:59`, `js/splash.js:7–9`. Hassas GPS konumu isteyen birinci taraf kodu görülmedi. Harita sorgusu şubeyi gösteriyor. IP'den konum türetilmesi veya sağlayıcıların konum kayıtları doğrulanmadı.

## 2. Çerezler ve tarayıcı depolaması

### Canlı ortam

**Depolama kanıtı** — C/ ilk yükleme ve kaydırma sonrası tarayıcı çerez listesidir. C/bize-ulasin/ dahil sonraki sayfalar aynı oturumu paylaşır. Her çerezin her sayfada yeniden oluşturulduğu sonucuna varılamaz. Süreler gözlenen kalan ömrün yuvarlanmış değeridir. Tarayıcı sınırlamaları ve yenilemeler süreyi değiştirebilir. Sınıflar teknik ön değerlendirmedir.

| Çerez | Alan / hizmet | Gözlenen süre | İşlev ve sınıf |
|---|---|---|---|
| `PHPSESSID` | bekamar.com | Oturum | PHP oturum tanımlayıcısı. Zorunluluk adayı, bağlanan kayıtlar bilinmiyor. |
| `ci_session` | bekamar.com | 2 saat | Oturum yönetimi adayı. Kesin içerik ve gereklilik sunucudan teyit edilmeli. |
| `imgesel_cookie` | bekamar.com | 2 saat | İşlevi belirsiz. Adından rıza kaydı veya güvenlik işlevi çıkarılamaz. |
| `_ga` | .bekamar.com / Google Analytics | 400 gün | Ziyaretçileri ayırt etme, analitik |
| `_ga_JBB5QJ0QRH` | .bekamar.com / Google Analytics | 400 gün | Oturum durumunu koruma, analitik |
| `_gid` | .bekamar.com / Analytics | 24 saat | Kısa süreli ziyaretçi ayrımı, analitik |
| `_gat` | .bekamar.com / Analytics | 60 saniye | Ölçüm istek sıklığını düzenleme, analitik |
| `YSC` | .youtube.com / YouTube | Oturum | Video hizmeti oturum/güvenlik işlevi |
| `VISITOR_INFO1_LIVE` | .youtube.com / YouTube | 180 gün | Ziyaretçi tanımlama ve video deneyimi. Kişiselleştirme veya reklam kullanımı teyit edilmeli. |
| `VISITOR_PRIVACY_METADATA` | .youtube.com / YouTube | 180 gün | Gizlilik tercih bilgisiyle ilişkili ad. İçerik ve kapsam doğrulanmadı. |
| `__Secure-ROLLOUT_TOKEN` | .youtube.com / YouTube | 180 gün | Özellik dağıtımıyla ilişkili ad. Kesin kullanım doğrulanmadı. |
| `__Secure-YNID` | .youtube.com / YouTube | 180 gün | Kalıcı üçüncü taraf çerezi. Özel amacı ve pazarlama kullanımı belirsiz. |

Analitik için C/:1300–1306, C/bize-ulasin/:435–441 ve [Google Analytics tanımlayıcı açıklamaları](https://developers.google.com/analytics/devguides/collection/ga4/tag-options) esas alındı. YouTube için [Google çerez açıklamaları](https://policies.google.com/technologies/cookies?hl=tr) genel bağlam sağlar. C/:143,254,1243 sosyal bağlantılardır. YouTube isteğini hangi kodun başlattığı kesinleştirilemedi. İlk üç çerezin sunucu kodu sağlanmadı.

**Pazarlama** amacı kesinleştirilen ayrı bir reklam pikseli saptanmadı. YouTube ve analitik hesaplarındaki reklam, yeniden hedefleme ve veri paylaşımı ayarları görülmedi. Gözlenen çerezleri topluca zorunlu saymaya teknik dayanak yok. Canlı üst sayfalarda LocalStorage, SessionStorage ve IndexedDB anahtarı/veritabanı görülmedi. Bu sonuç diğer kökenlerin her etkileşimini kapsamaz.

### Yerel ortam

- İlk beş sayfa testinde çerez, LocalStorage veya IndexedDB girdisi görülmedi. Uzun beklemeli testte **SessionStorage** içinde `bekamarBrandIntroSeen=1` görüldü. Sağlayıcı Bekamar, işlevi açılış animasyonunun tekrarını önlemek. Kapsamı aynı köken ve sekmenin sayfa oturumu. Kodda sabit son kullanma tarihi yok. `index.html:6`, `js/splash.js:5–9,41–50,100–111`.
- Ana sayfa haritası ve iletişim haritası testinde dış ağ çağrıları oluştu, tarayıcı çerez listesi boş kaldı. Oturum açmış ziyaretçi, başka ülke, farklı tarayıcı politikası veya Kale ön izlemesi için sonuç genellenemez.

## 3. Alıcılar, dış bağlantılar ve ülkeler

**Ülke durumu aşağıdaki tüm satırlar için ayrı ayrı doğrulanamadı.** Alan adı, dil, şirket merkezi veya İstanbul saat dilimi işleme yerini göstermez. Sunucu, destek erişimi, yedek ve alt hizmet ülkeleri ayrıca istenmelidir. “Bağlantı verisi” bölüm 1.3'teki IP ve isteğe bağlı HTTP bilgilerini ifade eder. Dış bağlantı bulunması tek başına istek gönderildiğini göstermez.

| Durum ve hizmet | İşlem, aktarılan veya erişilebilir bilgi | Kanıt |
|---|---|---|
| Canlı · Bekamar web sunucusu | Sayfa ve arama isteği, oturum çerezleri, gönderimde form alanları. Hosting şirketi ve arka uç bilinmiyor. | C/:64–67,1181–1206 ve Ağ |
| Canlı · Google Analytics ve Google etiket sunucusu | Sayfa ölçümü. `www.google-analytics.com/j/collect` ve `/g/collect` isteklerinde bölüm 1.3'teki parametreler. `www.googletagmanager.com` isteği görüldü. Ayrı GTM konteyneri veya reklam kampanyası kanıtlanmadı. | C/:1300–1306, C/bize-ulasin/:435–441 ve Ağ |
| Canlı · Google reCAPTCHA | Bot kontrolü. `www.google.com/recaptcha/api.js`, `/recaptcha/api2/anchor`, `/recaptcha/api2/clr`, `www.gstatic.com`. Bağlantı, köken, dil, sürüm ve doğrulama parametreleri. Sayfa hazır olunca işlem başlıyor. Yanıt belirteci forma yazılıyor. | C/:1206,1274–1276, C/static/js/general.js:203, C/static/js/custom.js:45–66 ve Ağ |
| Canlı · Google Maps | Harita betiği ve kaynakları. `maps.googleapis.com`, `maps.gstatic.com`. Bağlantı ve kaynak isteği. | C/:1277,1290, C/bize-ulasin/:410,423 ve Ağ |
| Canlı · YouTube | `www.youtube.com` bağlantısı ve bölüm 2'deki çerezler, kullanıcı video başlatmadan oluştu. İsteğin amaç ve kapsamı teyit edilmeli. | C/ Ağ ve Depolama, bağlantılar C/:143,254,1243 |
| Canlı · jQuery CDN ve Cloudflare cdnjs | `code.jquery.com` betiği, `cdnjs.cloudflare.com` CSS kaynakları. Bağlantı verisi. Betiğin sayfada çalışması form verilerinin CDN'e aktarıldığını kanıtlamaz. | C/:24,34–35 ve Ağ |
| Canlı · dummyimage.com ve fakeimg.pl | Yer tutucu görsel isteği ve bağlantı verisi | C/bize-ulasin/:350, C/calisco/:342 ve Ağ |
| Yerel · Google Maps ve dolaylı Google Fonts | Ana sayfada görünür alana yaklaşınca iframe, iletişim ve şubelerde düğme ile yükleme. Şube sorgusu, bağlantı verisi. `no-referrer-when-downgrade` HTTPS hedefte sorgu dahil yönlendiren adresin paylaşılmasına izin verebilir. | `index.html:242`, `bize-ulasin/index.html:77,82`, `subelerimiz/index.html:99`, `js/maps.js:1–11` |
| Yerel · haritanın alt istekleri | Ağda `maps.google.com`, `www.google.com`, `maps.gstatic.com`, `maps.googleapis.com`, `places.googleapis.com`, `fonts.googleapis.com`, `fonts.gstatic.com` görüldü. Site yazı tipleri ayrıca yerel WOFF2 dosyalarından sunuluyor. | Yerel / ve /bize-ulasin/ Ağ, `index.html:23`, `granit/index.html:24`, `assets/fonts/regular.css:2–7`, `assets/fonts/with-italic.css:2–7` |
| Yerel · Kale | Arşivde beş katalog ön izlemesi. Bölüm açıldığında `katalog.kale.com.tr` iframe'i katalog yolunu ve bağlantı verisini alabilir. Çapraz kökende yönlendiren bilgisi kökenle sınırlı. İç çerezler ölçülmedi. | `t-one/arsiv.html:89–93`, `t-one/t-one.js:425–430` |
| Yerel · dış bağlantılar | Facebook, YouTube, Instagram, Florim, Çimstone belgeleri ve Kale ürün sayfası. Tıklamada hedef URL ve bağlantı verisi. Telefon ve e-posta bağlantıları seçilen uygulamayı açabilir. | `sirketimiz/index.html:191–193`, `florim/index.html:71`, `cimstone/index.html:233`, `kale/t-one/alaska-white-parlak-porselen-plaka-310101109149/index.html:51`, `index.html:236` |
| Yerel · SMTP, yayında teyitsiz | Bekamar kurumsal posta hesabına bölüm 4'teki ileti. Gerçek altyapı işletmecisi bilinmiyor. | `../mail-private/mail.php:8–48`, `SMTP.md:3,63` |
| Pasif alternatif · Cloudflare Workers, Turnstile, Resend | Önceki `/api/contact` mimarisi. Worker form ve istemci IP'sini işler. `challenges.cloudflare.com/turnstile/v0/siteverify` adresine token ve varsa IP gider. Posta açılırsa `api.resend.com/emails` adresine gönderici, alıcı, yanıt adresi, konu ve form içeriği gider. | `functions/contact-worker/src/index.js:1,53–80,127–182,191–232`, `functions/contact-worker/wrangler.jsonc:6–18,23–36`, `SMTP.md:15` |

**Pasif kodun sınırı.** Worker ayarlarında posta kapalı ve sınır 60 saniyede 5 istek. Doğrulama posta anahtarından önce çalışabildiği için bağımsız bir dağıtımın durumu ayrıca sorulmalı. Wrangler geliştirme bağımlılığıdır (`functions/contact-worker/package.json:5–12`). Yerel üç form PHP'ye bağlıdır (`js/contact-config.js:1–4`). Aktif yerel sayfalarda Analytics, reCAPTCHA veya Trello çağrısı saptanmadı. Canlı örnekte Trello isteği de görülmedi. Sunucu veya posta otomasyonu üzerinden Trello'ya aktarım dışlanamaz.

**Eski HTML kopyaları.** `assets/granit/new-imperial-red.htm`, `assets/granit/rosa-pink.htm` ve `assets/granit/verde-star.htm` dosyalarının her birinde 485. satırda Analytics kodu var. Örneğin `assets/granit/rosa-pink.htm:24,34–35,64–67,360–385,455–456,485` eski CDN, arama, gizli belirteçli form, Google doğrulama ve harita kodu içeriyor. Normal yerel sayfa akışında çağrıldıkları görülmedi. Web kökünde doğrudan sunulurlarsa ayrı değerlendirilmeliler. `scripts/collect-kale-tone.py:13` ve `scripts/optimize-kerakoll-florim.py:49` geliştirme sırasında kaynak temini içindir. Ziyaretçi tarayıcısı isteği olarak sayılmadı.

## 4. Veri akışı, saklama ve erişim

### Canlı sistem

Tarayıcı → Bekamar sayfası → sayfa kaynakları ve bölüm 3'teki dış hizmetler. Kullanıcı iletişim formunu gönderirse HTML hedefi POST `https://bekamar.com/bize-ulasin` olur. `C/static/js/custom.js:45–66` doğrulama akışında form sınıfına göre serileştirilmiş POST veya normal gönderim tanımlıyor. Bu kodun her formda yürüdüğü ve sunucu sonucu test edilmedi. C/:1181–1206 ve C/bize-ulasin/:315–340 sonrasında hangi tabloya, posta kutusuna, CRM'e veya başka sisteme yazıldığı bilinmiyor. Canlı sistem için yerel PHP'nin kayıt, erişim, hız sınırı ve silme davranışları varsayılamaz.

### Yerel PHP akışı ve yayına alınırsa oluşacak kayıtlar

1. **Toplama.** JS, FormData alanlarını sayfa ve varsa ürün kimliğiyle JSON'a çevirir. Aynı kökenden POST `/api/send-mail.php` yapılır. Yönlendirme reddedilir. Başarıda form sıfırlanır. Bu işlem sunucu kayıtlarını silmez. `js/contact-config.js:1–4`, `js/contact.js:105–138`.
2. **Hazırlama.** PHP rastgele talep numarası üretir, alanları doğrular, ürünü eşleştirir ve postayı hazırlar. Hız ve tekrar sınırını ardından uygular. Başarılı yanıt SMTP kabulünü ifade eder. Son teslimi göstermez. `api/send-mail.php:12–54`.
3. **İleti.** PHPMailer, `no-reply@bekamar.com` üzerinden `info@bekamar.com` adresine gönderim için yapılandırılmıştır. Reply-To ziyaretçinin e-postasıdır. Boş olmayan doğrulanmış alanlar, sayfa yolu, talep türü, numara, İstanbul tarih ve saati HTML ve düz metin gövdelerine yazılır. Konuda ürün adı veya talep türü ve numara bulunur. IP, cihaz bilgisi ve bot tuzağı bu alan listesinde yoktur. `../mail-private/validate.php:47–56`, `../mail-private/mail.php:16–36`.
4. **Alternatif yol.** Dosyadan veya github.io üzerinden açılışta ve gönderim hatasında e-posta bağlantısı sunulur. Genel bağlantı sadece alıcıyı içerir. Marka penceresinde bağlantı mevcutsa alan değişiklikleri talep, isim, e-posta, telefon, firma, ürün ve mesajı `mailto:` taslağına ekleyebilir. Bu, bağlantı kullanılırsa yerel posta uygulamasına veri geçişi sağlar. Taslak ve gönderim kullanıcının posta sistemine de bağlıdır. `js/contact.js:20,60–74,130–137`, `florim/request-dialog.js:11–45`.

| Kayıt ve amaç | İçerik, erişim noktası | Saklama / silme ve kanıt |
|---|---|---|
| `../mail-private/runtime/live.json` · kötüye kullanım ve tekrar kontrolü | IP'nin ve doğrulanmış talep satırlarının ayrı, tuzsuz SHA-256 özetleri ile zaman damgaları. PHP işlemi okur/yazar. Aynı girdiler ilişkilendirilebilir. Anonimlik varsayılmadı. | 600 saniyelik hareketli pencere. Temizlik sonraki çağrıda hesaplanır ve başarılı dosya yazımında kalıcı olur. Erken dönüş veya trafik kesilmesi halinde eski kayıtlar kalabilir. `api/send-mail.php:35–37,48–50`, `../mail-private/limit.php:4–28` |
| `../mail-private/runtime/events.log` · işlem sonucu | Talep türü belirlendikten sonra UTC zaman, numara, tür, HTTP durumu, hata veya kabul/test işareti. Ham ad, mesaj, e-posta ve IP bu satıra eklenmiyor. Numara postayla eşleştirilebilir. Erken retler bu günlükte yer almayabilir. | Ekleme var. Kodda süreli silme veya döndürme görülmedi. `api/send-mail.php:12–20,25–34` |
| SMTP, alıcı kutusu, yönlendirmeler | Form ve ürün içeriği, adresler, konu ve işlem bilgileri. Olası erişim noktaları posta işletmecisi ve kutu yetkilileri. Gerçek kişiler ve yetkiler bilinmiyor. | Arşiv, çöp kutusu, kuyruk, iletim günlükleri ve yedek süreleri bilinmiyor. `../mail-private/mail.php:5–48`, `SMTP.md:63–71` |
| Yerel deneme | CLI sunucusu, döngü adresi ve test değişkeni birlikte gerektiğinde sahte gönderim yolu. `mock.json` ve test günlükleri üretim kanıtı değildir. | Test kayıtlarının otomatik silinmesi doğrulanmadı. `api/send-mail.php:8–10,39–47`, `../mail-private/local.php:1–20`, `../mail-private/limit.php:4–9` |
| Web sunucusu, proxy, altyapı ve yedekler | Erişim/hata günlükleri, IP, URL, sorgu, başlık veya gövde kaydı ancak yapılandırmayla teyit edilebilir. | Süre, erişim, çoğaltma ve silme bilinmiyor. `api/send-mail.php:3–7` yalnızca ilgili PHP yanıtını ve hata ayarlarını düzenler. |

Yerel gönderim yolunda SQL veya başka bir müşteri veritabanı bağlantısı görülmedi. `../mail-private/product.php:11–34` içindeki HTML ve JSON okumaları yayımlanmış ürün kataloğuna aittir. Form kaydı için ayrı bir yönetim paneli, kişi bazında silme API'si veya yedekten temizleme görevi belirlenmedi. Erişebilen kişiler için dosya izinleri, posta grupları ve gerçek sunucu hesapları gerekir.

## 5. Özel olarak istenmeyen veri kategorileri

C/:1181–1206, C/bize-ulasin/:315–340, C/rosa-pink:360–385, `bize-ulasin/index.html:56–69`, `florim/index.html:394`, `calisco/index.html:264` ve `../mail-private/validate.php:19–56` karşılaştırıldı.

- T.C. kimlik veya pasaport numarası, banka hesabı, IBAN, gelir, kart ve ödeme bilgisi için özel alan görülmedi.
- Sağlık, biyometrik veya genetik veri, siyasi görüş, din, sendika/dernek üyeliği, ceza mahkumiyeti, cinsel hayat veya diğer özel nitelikli kategorileri istemeye yönelik alan görülmedi.
- Ziyaretçi üyeliği, kullanıcı adı, parola, ödeme, adres veya dosya yükleme alanı bulunmadı. Canlı oturum çerezleri tek başına üyelik göstergesi değildir.

**Sınır** — İletişim konusu, mesaj, firma, ürün ve arama gibi serbest alanlara ziyaretçi kendisi veya üçüncü kişiler hakkında bu bilgileri yazabilir. Yerel doğrulama biçim ve uzunluğu denetler, içerikteki hassas bilgileri otomatik ayıklamaz. Bu nedenle bu kategorilerin hiç işlenmediği söylenemez. Telefon, e-posta yanıtları ve numune sevkiyatındaki sonraki veri toplama ayrıca sorulmalıdır.

## 6. Teknik güvenlik önlemleri

| Konu | Gözlem ve sınır |
|---|---|
| HTTPS ve TLS | Tarayıcı güvenlik ayrıntılarında C/ ve C/bize-ulasin/ için TLS 1.3 görüldü. HTTP yönlendirmesi, HSTS, tüm alt alanlar ve çerez güvenlik bayrakları doğrulanmadı. Yerel test HTTP döngü adresindeydi. |
| Yerel form doğrulama | HTML'de `novalidate` var. JS alanları kontrol ediyor. PHP yalnız POST, JSON, izinli sayfa ve anahtarlar, sabit seçenekler, e-posta/telefon, kontrol karakterleri ve 24.576 bayt sınırını denetliyor. HTML posta gövdesi kaçışlanıyor. `js/contact.js:75–114`, `../mail-private/validate.php:4–47`, `../mail-private/mail.php:28–35`. |
| Erişim ve spam | PHP Origin ve Host eşleşmesini, varsa Referer ve Sec-Fetch-Site bilgisini, sorgu bulunmamasını ve boş tuzak alanını kontrol ediyor. Bunlar kullanıcı kimlik doğrulaması sağlamaz. Ürün uç noktası biçim ve katalog listesiyle sınırlı. `../mail-private/validate.php:9–16,30–34`, `../mail-private/product.php:5–34`. Canlı reCAPTCHA'nın sunucuda doğrulanması bilinmiyor. |
| Hız ve tekrar | Yerel kod IP özeti başına 600 saniyede 5 kayıt sınırı ve aynı içerik için IP'den bağımsız tekrar kontrolü uyguluyor. 429 veya 409 döner. Posta hatasında içerik rezervasyonu kaldırılır, IP sayımı kalır. Proxy arkasında hangi adresin sayıldığı teyit edilmeli. `../mail-private/limit.php:5–27`, `api/send-mail.php:35–50`. |
| Sırlar ve erişim | SMTP parolası ortam değişkeninden okunuyor. Web kökü dışındaki dizin ve yeni çalışma klasöründe kısıtlı izinler öngörülüyor. Bunlar dağıtım izinlerinin kanıtı değildir. Worker servis kimlik bilgilerini ortamdan alıyor. Canlı Google istemci anahtarlarının alan adı, API ve kota kısıtları görülmedi. `api/send-mail.php:8–10,28–29`, `../mail-private/.gitignore:1–6`, `../mail-private/mail.php:39–48`, `functions/contact-worker/src/index.js:127–134,151–172`. |
| Posta güvenliği | PHPMailer 7.5.0 kilitli. SMTP kimlik doğrulaması, SMTPS 465, sertifika ve sunucu adı denetimi, kendinden imzalı sertifikayı reddetme, kapalı hata ayıklama ve iki izinli sunucu adı tanımlı. Gerçek TLS bağlantısı ve devamındaki posta zinciri doğrulanmadı. `../mail-private/composer.json:1–5`, `../mail-private/composer.lock:10–11`, `../mail-private/mail.php:8–15,39–48`. |
| Önbellek ve loglar | İki API yanıtında no-store ve nosniff var. Gönderim betiğinde PHP hata gösterimi ve hata günlüğü kapalı. Ürün betiğinde hata gösterimi kapalı. Olay günlüğü ayrıca yazılıyor. `api/send-mail.php:3–18`, `api/product.php:3–12`. Sunucu ve dış hizmet kayıtları bundan bağımsızdır. |

## 7. Avukatın değerlendirmesine sunulan konular

1. **Aydınlatma yerleşimi.** Canlı örneklerde gönderim alanı yanında KVKK metni veya seçim kutusu saptanmadı (C/:1181–1206, C/bize-ulasin/:315–340). Yerel `bize-ulasin/index.html:64–66` gelecekte metin ekleneceğini söylüyor. `florim/index.html:394` ve `calisco/index.html:264` içinde eşdeğer tamamlanmış metin görülmedi. Genel iletişim, teklif ve numune işlemleri için metnin ne zaman, hangi sürümle gösterileceği belirlenmeli.
2. **Çerez tercihleri ve açık rıza değerlendirmesi.** Canlı temiz oturumda tercih verilmeden ölçüm, reCAPTCHA ve YouTube trafiği başladı. İncelenen akışta kabul, ret, kategori seçimi ve sonradan geri alma mekanizması görülmedi. Bölüm 2'deki belirsiz çerezler dahil her amaç için gereklilik, hukuki sebep ve varsa önceden engelleme ihtiyacı değerlendirilmeli. Haritayı açma tıklaması için ayrıca rıza kaydı bulunmadı.
3. **Aktarım.** Tarayıcıdan doğrudan dış servislere giden bilgiler ile şirketin hosting, posta ve olası otomasyon üzerinden aktardığı kayıtlar ayrı incelenmeli. Bölüm 3'teki alıcıların Türkiye içi veya yurt dışı olduğu teknik gözlemden kesinleştirilemedi. Sözleşmeler ve fiili erişim ülkeleriyle eşleştirme gerekli.
4. **Amaç ve veri kapsamı.** Numune ve katalog taleplerinde telefonun zorunlu olması, serbest metinlerde fazladan bilgi, ürün ilgisinin URL ve posta konusunda görünmesi, arama terimlerinin analitik kayıtlarına yansıma ihtimali değerlendirilmeli. İletişim talebinin pazarlama listesine eklendiği doğrulanmadı.
5. **Yayın geçişi.** `SMTP.md:3,15,63–71` canlı gönderim ve hosting doğrulamasını beklemede gösteriyor. Yeni sürüm sonrası çerezler, haritalar, eski HTM dosyaları, posta hedefleri ve dış ağ çağrıları yeniden ölçülmeli. Eski kayıtların devri veya silinmesi ayrı bir karar konusudur.

## 8. Şirket yönetiminden doğrulanacak bilgiler

- [ ] Canlı uygulamanın sorumlu ekibi, dağıtılan sürüm, yeni PHP sürümünün yayın tarihi ve eski sistemin kapanış planı nedir?
- [ ] Hangi amaçlarla hangi alanlar gerekiyor? Katalog için telefon, numune için adres sonradan isteniyor mu? Talep pazarlama, satış takibi veya profilleme için yeniden kullanılıyor mu?
- [ ] Gelen kutusu yetkilileri, satış/şube ekipleri, dış ajanslar, otomatik yönlendirmeler, Trello/CRM, mobil cihaz kopyaları ve dışa aktarımlar hangileri?
- [ ] Analytics, etiket, reklam ve YouTube hesaplarını kim yönetiyor? Reklam bağlantıları, veri paylaşımı, ölçüm saklama ayarları ve tercih kanıtları mevcut mu?
- [ ] Her alıcının ticari unvanı, sözleşmesi, alt hizmetleri, işleme ve destek ülkeleri ile aktarım belgeleri nelerdir?
- [ ] Talep, e-posta, müşteri kaydı, test verisi ve yedek için ayrı saklama başlangıcı, süre, imha yöntemi, istisna ve sorumlu kimdir? Serbest metne yanlışlıkla yazılan hassas veri nasıl ele alınıyor?
- [ ] Aydınlatma, çerez tercihleri ve varsa açık rıza süreçlerinin metin sürümü, kayıt yöntemi, başvuru ve geri alma kanalları nelerdir?

## 9. Hosting ve posta sağlayıcısından doğrulanacak bilgiler

- [ ] Canlı web kökü ve POST işlemcisinin sürümü, `/bize-ulasin` sonrasındaki uygulama, veritabanı, kuyruk, SMTP/API ve üçüncü taraf bağlantıları nelerdir? Kişisel veri içermeyen şema ve yapılandırma özeti istenmeli.
- [ ] Web, DNS/CDN, WAF, proxy, veritabanı, posta, felaket kurtarma, yedek ve uzaktan destek hangi işletmeci ve ülkelerde? Alt yükleniciler kimler?
- [ ] `PHPSESSID`, `ci_session` ve `imgesel_cookie` hangi bileşenden geliyor? Amaç, ilişkili sunucu verisi, süre yenileme, oturum silme ve Secure/HttpOnly/SameSite ayarları nedir?
- [ ] Erişim, hata, güvenlik ve uygulama günlüklerinde IP, gerçek istemci başlığı, URL/sorgu, Referer, User-Agent, gövde veya token tutuluyor mu? Maskeleme, erişim rolleri, rotasyon ve kesin imha süreleri nedir?
- [ ] TLS yönlendirmesi, HSTS, SMTP sertifika zinciri, anahtar kısıtları, gizli bilgi yönetimi, çok faktörlü erişim, reCAPTCHA sunucu kontrolü ve hız sınırı nasıl uygulanıyor?
- [ ] Özel dizinler, test dosyaları, eski HTM kopyaları ve çalışma kayıtları hangi yayın kurallarıyla korunuyor? Hız sınırı dosyaları trafik yokken temizleniyor mu?
- [ ] Posta kopyaları, spam karantinası, arşiv, kuyruk, teslim günlükleri, yedekler ve anlık görüntüler ne kadar tutuluyor? Silme talepleri geri yükleme sonrası nasıl korunuyor ve imha nasıl belgeleniyor?
