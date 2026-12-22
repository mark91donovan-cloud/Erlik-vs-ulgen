# Claude Code bulut kurulumu (telefondan)

Bir kez yapılır. Sonrasında Claude uygulamasında **Code** sekmesinden oturum açıp "1.8.0 için şunu yap" demen yeterli.

## 1. GitHub'da boş depo aç
1. github.com'a gir (hesabın yoksa ücretsiz aç).
2. **New repository** → ad: `erlik-vs-ulgen` → **Private** (özel) seç.
3. README, .gitignore, lisans **ekleme** (depo boş kalsın) → **Create repository**.

## 2. GitHub'ı Claude'a bağla
Claude uygulaması → **Code** sekmesi → GitHub'ı bağla (Claude GitHub App'i kurar).
Kurulumda "Only select repositories" seçip `erlik-vs-ulgen` deposunu işaretle.

## 3. Dosyaları yükletme
Eski sohbete dönüp depo adını yaz (ör. `kullaniciadin/erlik-vs-ulgen`). Tüm dosyalar oradan tek seferde yüklenir;
telefondan dosya yüklemen gerekmez.

## 4. Bulut ortamını ayarla (claude.ai/code → ortamı düzenle)
- **Network access:** `Limited`, **Allow package managers** işaretli.
  **Allowed domains** kutusuna tek satır: `dl.google.com`
- **Setup script:** `kurulum/bulut_kurulum.sh` dosyasının içeriğini yapıştır.
- **Environment variables** (her satır `AD=değer`):
  ```
  EVU_IMZA_B64=<imza_b64.txt dosyasının içeriği, tek satır>
  BASH_MAX_TIMEOUT_MS=600000
  ```
  Bu ortam yalnızca senin; değişkenleri ortamı kullanan herkes görebilir, bu yüzden ortamı kimseyle paylaşma.

## 5. İlk deneme
Code sekmesinde `erlik-vs-ulgen` deposunu seçip şunu yaz:
> CLAUDE.md'yi oku. Web, exe ve APK'yı derle, APK imzasını doğrula ve menü testini çalıştır. Sonucu kısaca söyle.

İmza SHA-256 değeri `a963d957…` ile başlıyorsa her şey doğru: bu APK telefondaki oyunun üzerine yüklenir.

## İmza anahtarı (çok önemli)
`imza.jks` depoda yok. Dosyayı ve `imza_b64.txt`'yi güvenli bir yerde (ör. Google Drive'da özel klasör + bir yedek)
sakla. Kaybolursa telefondaki ve ileride Play Store'daki oyun **güncellenemez**.
