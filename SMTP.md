# Bekamar SMTP kurulumu ve yerel kabul raporu

18 Aralık 2026 • Yerel test tamamlandı. Canlı gönderim beklemede.

## Form envanteri

| Dosya | Zorunlu | İsteğe bağlı |
|---|---|---|
| bize-ulasin/index.html | Ad soyad 2–100, e-posta 5–254, beş konudan biri, mesaj 2–5000 | Telefon |
| florim/index.html | Ad ve soyad ayrı ayrı 2–50, e-posta, telefon, katalog veya numune ya da ikisi | Firma 120, ürün 160, açıklama 3000 karaktere kadar |
| calisco/index.html | Florim ile aynı | Florim ile aynı |

Telefon 7–40 karakter ve en az yedi rakam içerir. Marka formlarında gizli konu sabittir. Teklif ve doğal taş bağlantıları Bize Ulaşın formunu önceden doldurur. Ürün detaylarını kapatan beş dialog formu e-posta göndermez.

Üç form da js/contact.js içindeki özel alan kontrollerini, e-posta geçerliliğini, telefon ve talep türü kontrollerini kullanıyordu. Önceki JSON gönderimi /api/contact, Turnstile ve Worker üzerinden Resend için hazırlanmıştı. Site anahtarı boş olduğundan e-posta taslağı gösteriliyordu. Worker dosyaları korunuyor. Artık aynı kökenden /api/send-mail.php kullanılıyor. github.io ve yerel dosya görünümünde taslak seçeneği korunuyor. PHP dosyalarını statik yayın paketine dahil etmeyin.

## Dizinler ve kurulum

Komutları bekamar-vscode-project dizininde PowerShell ile çalıştırın. Yalnızca bekamar-vscode web köküdür. Kardeş dizin mail-private Git deposunun dışındadır. Tek başına site deposunun kopyası backend için yeterli değildir. Özel kaynakları ve Composer kilit dosyasını ayrıca yedekleyin.

- Yeni genel dosyalar api/send-mail.php ve SMTP.md. Güncellenenler yukarıdaki üç HTML, js/contact.js, js/contact-config.js ve FORM_SETUP.md.
- mail-private içinde mail.php, validate.php, limit.php, composer.json, composer.lock, .gitignore, .env.example ve Composer tarafından oluşturulan vendor bulunur. runtime çalışma sırasında oluşturulur.
- Yerel araçlar local.php, failure.php, test.py, parallel.py, mime-test.php, mobile.cjs, smtp-test.php ve smtp-test.ps1. Bunları canlı web köküne koymayın.
- PHP PATH üzerinde bulunamadı. Testte XAMPP 8.2.12 kullanıldı. Canlıda güncel yamalı ve [desteklenen PHP](https://www.php.net/supported-versions.php) 8.2 veya üzeri, OpenSSL, mbstring ve güncel CA deposu gerekir.
- Composer PATH üzerinde bulunamadı. Çalışma alanındaki composer.phar resmi HTTPS sürümünün SHA-256 özetiyle doğrulandı. Yeniden kurulum için [resmi Composer talimatlarını](https://getcomposer.org/download/) izleyin. Kurucunun SHA-384 değerini doğrulamadan çalıştırmayın.

```powershell
$php = 'C:\xampp\php\php.exe'
& $php -d extension=zip .\composer.phar install --working-dir=mail-private --no-dev --no-plugins --no-scripts
& $php .\composer.phar audit --working-dir=mail-private
& $php -d display_errors=0 -S 127.0.0.1:8080 -t .\bekamar-vscode .\mail-private\local.php
```

http://127.0.0.1:8080/bize-ulasin/ , /florim/ ve /calisco/ üzerinden deneyin. local.php yalnızca bu adres ve portta mock çalıştırır. PHPMailer MIME içeriğini hazırlar ve göndermez. Test komutlarından önce sunucuyu Ctrl+C ile kapatın.

```powershell
python .\mail-private\test.py
python .\mail-private\parallel.py
& $php .\mail-private\mime-test.php
node .\mail-private\mobile.cjs
```

Mobil test Edge ve Node kullanır. Playwright Core bu bilgisayarda .tmp/mail-browser altında kuruldu. Gerekirse npm install --prefix .tmp/mail-browser playwright-core --ignore-scripts ile kurun.

## SMTP sırrı ve ayrı bağlantı testi

Hosting panelinde PHP sürecine SMTP_PASSWORD ortam değişkenini gizli değer olarak tanımlayın. .env.example yalnızca referanstır. Dosya otomatik okunmaz. SMTP_HOST için mail.bekamar.com varsayılandır. Sağlayıcı doğrularsa bekamar.com seçilebilir. Diğer örnek değerler güvenlik için kodda sabittir. Her iki sunucu için de 465, implicit TLS, sertifika ve sunucu adı doğrulaması, kimlik doğrulama ve 10 saniye bağlantı zaman aşımı kullanılır. Gönderen no-reply@bekamar.com, alıcı info@bekamar.com ve Reply-To doğrulanmış ziyaretçi adresidir.

```powershell
.\mail-private\smtp-test.ps1
```

Betik parolayı maskeli alır ve yalnızca alt PHP sürecinin ortamına aktarır. Ortam değişkeni güvenli biçimde zaten tanımlıysa doğrudan PHP ile mail-private/smtp-test.php çalıştırılabilir. Etkileşimli terminalde bağlantıdan sonra GONDER yazılması tek bir test iletisine izin verir. Enter gönderimi iptal eder. SMTP kabulü gelen kutusuna teslimatı kanıtlamaz.

## Doğrulama

- PASS — Üç form, Türkçe ve çok satırlı içerik, MIME HTML ve düz metin, kaçış, adresler, teklif ve birleşik talep. PHP ve JS sözdizimi geçerli.
- PASS — Boş zorunlu alan, hatalı e-posta, aşırı uzun mesaj, CRLF, başlık enjeksiyonu, XSS, HTML, sahte alıcı, dizi, geçersiz sayfa ve dolu honeypot reddedildi. GET 405, bozuk JSON 400, yanlış medya türü 415, büyük gövde 413, yabancı Origin ve Referer 403.
- PASS — Yinelenen talep 409, IP sınırı 429. X-Forwarded-For değiştirmek sınırı aşmadı. Ayrı PHP süreçlerinde aynı anda 12 eş talebin biri, 12 farklı talebin beşi geçti.
- PASS — Eksik parola 503, sahte SMTP bağlantı ve kimlik doğrulama hataları 502. Yerel HTTP ile .env, .git/config, özel test betiği, günlükler ve bağımlılık yollarına erişim 404.
- PASS — Edge 390 × 844 emülasyonunda üç formda yüklenme, çift gönderimi engelleme, hata sonrası verileri koruma, düğme genişliği ve mock başarı bildirimi. Fiziksel cihaz testi yapılmadı.
- PASS — PHPMailer 7.5.0 için Composer audit bilinen güvenlik bildirimi bulmadı.
- PENDING — Gerçek SMTP, TLS zinciri, kimlik doğrulaması, gelen kutusu ve canlı hosting.

## Canlı ortam kontrol listesi

1. PHP tarafından işlenen HTTPS alan adını doğrulayın. İzin verilen kökenler https://bekamar.com ve https://www.bekamar.com ile sınırlıdır. Host başlığı eşleşmelidir. Origin göndermeyen istemciler reddedilir. CORS açılmaz.
2. PHP başlangıç ayarlarında display_errors ve display_startup_errors kapalı olmalı. XAMPP büyük isteklerde betik başlamadan uyarı gösterdi. Web sunucusunun gövde sınırını ve 24 KiB üzerindeki yanıtları doğrulayın. İstek gövdelerini, sırları ve ortam dökümlerini kaydetmeyin. phpinfo sayfası yayımlamayın.
3. mail-private dizinine HTTP erişimini ve takma yolları engelleyin. PHP kullanıcısı yalnızca runtime dizinine yazabilsin. events.log işlem zamanı, numarası, türü, durum ve kategori içerir. Günlük rotasyonu ve özel dosya izinlerini doğrulayın.
4. Tek sunucuda flock ve atomik dosya değişimi gerekir. On dakikada IP başına beş geçerli deneme, aynı içerik için on dakika engel vardır. SMTP hatasında içerik kilidi açılır. Süresi dolan özetler sonraki yazımda temizlenir. Ters proxy arkasında ortak IP kullanıcıları etkileyebilir. Birden çok sunucuda ortak sayaç gerekir. Dağıtık spam ve geçersiz istek yoğunluğu için hosting düzeyinde ek sınırları değerlendirin.
5. Dışarıya TCP 465 erişimini, sertifika zincirini, hesap yetkilerini, gönderim kotasını ve mevcut SPF, DKIM, DMARC sonuçlarını sağlayıcıyla doğrulayın. Yetkili testten sonra gelen kutusu, spam ve yanıt adresini kontrol edin. DNS veya canlı sistem değiştirilmedi.
