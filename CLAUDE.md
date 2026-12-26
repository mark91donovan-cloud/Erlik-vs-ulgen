# Erlik vs Ülgen — proje kuralları

Ozan Yılmaz'ın tasarladığı, Türk/Altay mitolojisi temalı kart oyunu. Tek bir HTML/JS oyunu; buradan üç sürüm üretilir:
Windows exe, Android APK ve web sayfası (claude.ai'deki oyun sayfası).

## Konuşma
- Ozan ile **her zaman Türkçe** konuş.
- Büyük değişikliklerde (yeni özellik, denge değişikliği, arayüz düzeni) önce nasıl olacağını açıkla, gerekiyorsa
  ekran görüntüsü/taslak göster, onay al; sonra uygula. Küçük düzeltmeleri doğrudan yap.
- Ozan genelde telefondan bakıyor: kısa, net, sonuç odaklı yaz.

## Dosyalar
- `template.html` — **oyunun tamamı** (HTML+CSS+JS, ~7000 satır). Neredeyse tüm değişiklikler burada.
- `build.py` — sürümleri üretir. `art/` resimler, `voice/` seslendirmeler (gömülür), `video/` ve `muzik/` (exe/APK içine).
- `mobil_apk/` Android kabuğu (Java WebView + `kopru_mobil.js`), `masaustu_exe/` Go + WebView2 kabuğu
  (bağımlılıklar `kutuphane/` içinde, çevrimdışı derlenir), `masaustu_iskelet/` simge ve kurulum dosyaları.
- `araclar/sim/` Node simülasyonları, `araclar/test/` tarayıcı testleri (Playwright + Chrome).
- Üretilen dosyalar (`Erlik vs Ulgen.html`, `*Test*.html`, `ses/`, `*.apk`, `*.exe`, `araclar/sim/game.js`) git'e girmez.

## Derleme
```bash
python3 build.py            # Erlik vs Ulgen.html (web) + test sayfaları + ses/
python3 build.py --exe      # Erlik vs Ulgen.exe  (Go 1.24+, Windows için çapraz derleme)
python3 build.py --apk      # Erlik vs Ulgen.apk  (Java + Android SDK /opt/asdk)
python3 build.py --apk --aab # ikisi birden; .aab yalnız Google Play Console'a yüklenir
```
- APK imzası `mobil_apk/imza.jks` (depoda YOK). Bulutta `EVU_IMZA_B64` ortam değişkeninden otomatik yazılır.
  İmza yoksa build.py durur; **asla `--yeni-imza` kullanma** (yeni imzalı APK telefondaki oyunun üzerine yüklenmez).
- İmza doğrulama: `$(find /opt/asdk -name apksigner -type f|head -1) verify --print-certs "Erlik vs Ulgen.apk"`
  → SHA-256 **a963d95788ad415b24e5038fd69130f13878b60190f8f40a7f021016bc6120c2** olmalı.
- Hedef Android sürümü `HDF` (build.py, şimdi 36). SDK 36 ve bundletool eksikse `araclar/android/hazirla.sh` kendiliğinden indirir. AAB aynı anahtarla imzalanır; ana modül sınırı 200 MB (sıkıştırılmış, şimdi ~165).
  Android 13+ geri tuşu `OnBackInvokedCallback` ile gelir (36 hedefinde `onBackPressed` kendiliğinden çağrılmaz).
- APK sürüm kodu = major*10000+minor*100+patch (otomatik).

## Sürüm kuralları
- Biçim: `1.7.0-beta`. Yeni özellik → minor artar (1.8.0), yalnız düzeltme → patch artar (1.7.1).
- Her sürümde:
  1. `template.html` içinde `const VERSION='…'` ve `OKUBENI.txt` ilk satırı güncellenir.
  2. `const CHANGELOG=[` dizisinin **en üstüne** yeni giriş eklenir (oyunda "Bu Sürümde Neler Var?" penceresinde
     görünür; oyuncuya hitap eden sade Türkçe).
  3. `python3 build.py`, `--exe`, `--apk` çalıştırılır, imza doğrulanır, `python3 araclar/test/dbg_menus.py | grep -c ERR`
     çalıştırılır (**5 = normal**; bunlar testin durumsuz menü çağrılarından gelen bilinen hatalar).
  4. Değişiklikler commit + push edilir. APK ve exe GitHub'a dosya olarak giremez (100 MB sınırı): GitHub Release
     olarak yükle (`gh release create v1.7.0-beta "Erlik vs Ulgen.apk" "Erlik vs Ulgen.exe" --title … --notes …`).
     Olmazsa Ozan'a durumu söyle.
  5. Web sürümü: claude.ai oyun sayfası (artifact slug `8b742947-f2e6-4f29-b1ab-68095636c34e`) — bu oturumda
     artifact araçları varsa `Erlik vs Ulgen.html` ile güncelle ve Ozan'a "güncelledim" de ("yayınladım" deme,
     sayfa yalnız ona açık). Araç yoksa söyle.
  6. Önemli değişikliklerin ekran görüntüsünü göster (bilgisayar ve telefon görünümü).

## Test
- Ekran görüntüsü: `python3 araclar/test/scr.py d|m önek "js1" "W1500:js2" …` → `/tmp/evu_ekran/önek0.png…`
  (`d` bilgisayar 1600×900, `m` telefon 915×412; telefon için önce `bash araclar/test/mkmob.sh`).
  Açılışta "Bu Sürümde Neler Var?" (`#wnew`) ve Günlük Kısmet (`#kismet`) pencereleri çıkar; adımlarda kaldır.
- `startGame(cfg)` oyun bitene kadar dönmez: tarayıcıda `setTimeout(()=>startGame({...}),10)` ile başlat.
- Simülasyon: `bash araclar/sim/build.sh` (template değişince yeniden), sonra örn.
  `node araclar/sim/lvt.js 60 red legend hard` (zorluk A'nın B'ye karşı kazanma oranı),
  `node araclar/sim/guide.js erlik,ulgen 100` (senaryo yolculuğu: kaç denemede biter),
  `node araclar/sim/mx2.js` (asimetrik tanrı matrisi). Betikler sonunda `process.exit(0)` çağırmalı.
- Uzun simülasyonları arka planda çalıştır (`nohup … > log &`), 4 çekirdek var.

## Oyun hakkında bilinmesi gerekenler
- Zorluk iç anahtarları ≠ görünen adlar: `normal`=**Kolay**, `hard`=**Normal**, `legend`=**Zor**, `myth`=**Efsanevi**
  (`DIFFNAME`, `DIFFS`). Eski `easy` kaldırıldı (kayıtlarda `normal`'e çevrilir).
  Zor/Efsanevi: `legendPlay`, `legendManage`, `legendInstants`, ayarlar `LEG` / `MYTH`. Oyuncu nesnesinde
  `p.diff==='hard'` + `p.legend` (+ `p.myth`).
- Ölçümler (asimetrik, Erlik–Ülgen): Zor, Normal'e karşı %93 (Yeraltı) / %90 (Gök). Efsanevi, Zor'a karşı %75 / %50;
  Zor-Zor tabanı %58 / %42 (bu seviyede Yeraltı biraz güçlü).
- Denge sabitleri: `CAN_M` (rakibe göre başlangıç sağlığı, aşağıda), `ASYM_HP` (yalnız eşleşme tablosu dışında, ör. asimetrikte Efendiye karşı), `SCN_OPP_HP` (senaryo kat başına rakip sağlığı),
  `SCN_HERO_HP` (kahramana göre rakip ek sağlığı), `FLOOR_RED` (kart gücü; eksi = güçlü, Efendilere de uygulanır),
  `RANK_DIFF` (dereceli lig başına zorluk dağılımı).
- **Kat zorluğu** (1.46): senaryo rakibi `p.kat` taşır; düşünme gücü `KATZ[kat]` (denenen hamle 2+2i, ileri bakılan gün i, sınama 4+3i; i=4 yani 5. kat = `MYTH`). `kat` doluyken `legRun` oyuncunun gerçek destesini kullanmaz: `tahminDeste` tanrının ilk destesinden açıkta görülenleri düşer; hazırlanan gizli yetenek de görülmez.
  Rakip sağlığı en az 25 (daha azı şanslı elle 2 günde bitiyordu). Asıl güç sıçraması ileri bakmanın ilk gününde (2. kat); 5. kattan sonra düşünmeyi artırmak ölçümde zorlaştırmadı.
- **Stil öğrenme** (1.46, 5. kattan sonra; oyuncuya bilerek yazılmaz, ölçülmedi): `stilOgren` her insan kararında `evu_stil`'i günceller, `STIL` maç başında okunur. Pay `stilPay`: 5. kat %50, her kat +%10, ölünen katta kolaylaşma kadar azalır; `p.ogr` günlük zar. Etkisi yalnız `legRun` içindeki oyuncu kopyasında (`op.stil`, `hardPlay`). Simülasyonda (FAST) kapalı.
- **Kolaylaşma kuralı** (senaryo): ölünen katta her ölüm rakibin kararlarının %20'sini Normal'e (ileri bakmadan) indirir (`SCN_KOL`, sayaç `runOf(h).kol`), kat geçilince sıfırlanır; can ve kart değişmez.
  `mix.her` her kararda `zar(p)` atar; ileri oynatmada (`legRun`) `q.mix=null` şart, yoksa iç içe oynatma kilitlenir. Sınama: `node araclar/sim/kolaylasma.js`.
- **Maç açılışı** (1.46, her mod; 1.47.2'den beri Boy Savaşları da): başlangıç sağlığı en fazla `BAS_MAX`=55 (`basCan`; Efendi/kuşatma `hpTav` dışında). İki taraf 30'dan başlar (Ak Kayın'da oyuncunun taşınan sağlığı, kuşatma katı ve Ortak Efendi'nin ortak canı hariç), `canAcilis` farkı portrede gösterir (azalan `hitFx` büyük kesiği, artan `.cac` şifa ışığı); 3B efekt bilerek yok.
- **Bitirince daha zor**: `RUN[h].win` = kahramanın yolu kaç kez bitirdiği (`newRun` sonrası taşınır). `win` varsa rakipler iki kat yukarıdaki gibi düşünür; `zorUyar` ilk açılışta bir kez uyarır (`R.uyar`). Eski kayıtlarda sayı destandan okunur (`eskiBitirenler`).
- **Azami sağlık**: şifa en fazla `maxHp` (39) yapar, ama her iyileşme `canEk(p,n)` ile yazılmalı; doğrudan `Math.min(maxHp,…)` 39'dan yüksek başlayan senaryo rakibinin canını düşürüyordu (1.18 hatası). Çubukta görünen tavan `p.hpTop`.
- **Son vuruş**: `sonVurus` (yakınlaşma `translate/scale`, `YAV` = efekt süre çarpanı) ve `sonBitir`; `applyHit` sarmalar. **Kart öner**: `oneriler(h)`, ağırlıklar `ONW` = simülasyondaki `w0`. **Ölüm ekranı**: `olumYol`. **Yazı boyutu**: maçta CSS (`fs-*`, telefon için ayrı satır), menüde `yaziOlc`.
- 1.19.0 ölçümü (şifa düzeltmesi sonrası, 72 yolculuk): ortalama 6,25 (±0,6). Yolu bitirmiş kahraman (`BITMIS=1`, 36 yolculuk): 9,7 (±1,3).
- 1.18.0 ölçümü (Zor yapay zekâ oynar, `araclar/sim/yolculuk.js`, 180 yolculuk): senaryo ortalama 6,6 denemede biter, karakterler 5,9–8,3 (en zor Kızagan). Hedef: 6–7. Asimetrikte herkes %45–54 (`asim.js`).
- 1.45–1.46 ölçümleri (`yolculuk.js`, her yolculuk **ayrı node süreci**: `xargs -P4`): eski ayar 7,28 (±0,47; 216 yolculuk), sağlık düşünce 5,60 (±0,28; 216), kat zorluğuyla 6,65 (±0,47; 144; 2. kat %76 ile fazla zordu, −8 sağlık bunun için). Rakibe her yerde ±1 sağlık ≈ ±0,34 deneme. Kahraman başına 8–12 yolculuk ±1–3 deneme oynar, tek kahramana buna bakıp ayar yapma. 1.46.1 (kat 2 −8, tavan 55): 6,23 (±0,59; 108).
- **Rakibe göre başlangıç sağlığı** (1.47): `asymHp(cfg,id)` → `canHam(a,b,xm)` (ölçülen çift, `CAN_M`: `n` Yeraltı–Gök, `k` Kurultay, `r`/`b` Büyük Toy'da aynı taraf) → `canSig` (25–39 sınırı: biri taşarsa ikisi birlikte kayar, fark 14'ten büyükse 25–39). Yalın Kılıç, Ak Kayın ve Senaryo dışında. Boy Savaşları'nda da geçerli (1.47.1; ortak canlar değişmez, Ortak Efendi kendi tanrısının satırıyla sayılır); Ulu Ateş `boyAtes` ile hem başlangıcı hem şifa sınırını +1/2/3 yapar, 39'u aşabilir. `cfg.chars` dolu olmalı, yoksa `ASYM_HP`'ye düşer.
  Ölçüm (Zor–Zor, ~97.000 maç): sınırsız matrisle Yeraltı–Gök'te ölçülebilen sapma kalmadı, Kurultay ve aynı tarafta ±4 puan. 1 can ≈ 1,9 (Yeraltı–Gök) / 2,6 (Kurultay) / 3,0 (Yeraltı içi) / 1,7 (Gök içi) puan. Sınır sonrası **ölçülmedi** (Ozan istemedi): sığmayan 22 eşleşmede hesapça en çok ~%68 (Kurultay Erlik–Katay).
  Betikler: `matris.js` (oynatır), `matris_model.py` (öneri), `canlar.js` (tutarlılık sınaması; tanrı ya da tablo değişince çalıştır). Yeni tanrı eklenince dört tabloya da satır gerekir.
- 1.46.2 asimetrik ölçümü (`asim.js`, Zor–Zor, eşleşme başına 120 maç): herkes %47–52, taraflar %50/%50. Tek tanrıda ±1 sağlık ≈ ±2,2 puan; tek eşleşme 120 maçta ±9 puan oynar.
- Senaryo haritasında rakibin sağlık/zorluk/kart bilgisi **bilerek** yazılmaz; Satıg'da özellik yalnız kılıca eklenir.
- Oyunda "tur" yerine **"gün"** denir (seslendirmeler "tur" der, bu kabul edildi).
- **Tamga** (premium para, `evu_tamga`: `tmgGet/tmgAdd`): Günlük Kısmet'ten gelir, Market'te (`MENU.market`, fiyatlar `MKT`) harcanır.
  Gerçek parayla satış henüz yok (sunucu ve ödeme gerekir). Market yetenekleri yalnız **çevrimiçi** maçta, alındığı karakterle. Maç öncesi `MENU.onab` ekranında seçilir (`MS.oxS`, `oxSel`): karakterin kendi yetenekleri zorunlu,
  toplam en fazla `OX_MAX`=5 farklı; her yetenek maçta kendi `uses` hakkı kadar kullanılır, ilk kullanımda satın alınan biter (`oxApply`, `abSpend`).
- **Kart arkaları**: `art/arka_<ay|platin|elmas|efsanevi>_<red|blue>.jpg` (400×600), adlar `BKN`, simge boyu `BKSZ`; standart `red_back`/`blue_back`.
  Sezon bitince ayın arkası verilir (o tarafla ≥1 çevrimiçi galibiyet, `R.bw`, `seasonCheck`); derece arkaları yalnız sezon ödülü, satılmaz.
  Seçim Çevrimiçi › Profil'de, taraf başına ayrı (`backSel(side)`): profilde yalnız seçili olan durur, dokununca sahip olunanlar `onbk` ekranında açılır (Market dizilimi, `.k-bk.sah`; 7'ye kadar tek sıra, 14'ten çoksa 8 sütun). Botlarınki `aiProf(...).bk`.
- **Canlı görseller** (`CANLI GÖRSELLER` bölümü): savaş alanı `fieldBuild` (WebGL gölgelendirici `FGL_FS`, döngü `fglGo`, tek kare `fglDraw`; yavaş aygıtta çözünürlük kendiliğinden düşer, WebGL yoksa eski düz çizim), gün dönümü `dayPhase` (şafak=el düzenleme, öğle=oynama, akşam=açılma, gece=kılıçlar),
  vuruş `hitFx`, kart izi `trailFx` (ortak çizim `fxAdd`), eğilen tanrı kartı `lv-f`/`foilShow`, canlı kart arkası `lvHTML`/`LVB`.
  Hepsi FAST'ta (simülasyon) kapalı; sürekli hareketler `OPT.bgAnim` ile kapanır.
- **3B parçalar**: `kutuphane/boyut.js` (build.py `/*BOYUT*/` olarak gömer), `b3Ok()` ile yüklenir → `B3` (`yetenek, kilic, kur, sifa, cekic, kalkan` (kırılma)`, kupa, sandik, vitrin, harita`; kart efektleri `flySword` ve `kartFx`). FAST'ta, `OPT.vfx===false`
  iken ya da WebGL yoksa `false` döner ve eski düz efektler çalışır. Yeni yetenek eklenince `boyut.js` içindeki `TB`/`Y3` tablosuna da satır eklenir. three paketi `kutuphane/three_giris.js` ile esbuild'den çıkar (0.170);
  yeni bir three sınıfı gerekirse oraya eklenip yeniden paketlenir.
- **Kart nesneleri**: `kutuphane/kartlar.js` (boyut.js içine `/*KARTLAR*/`), kartın kendi resminden kesilen 3B parça. Dış hatlar `kutuphane/kontur.json` (anahtar = resim adı), kart başına efekt `ET`, arka katman `AR` + `art/kat_*.jpg`,
  halka harfleri `art/gokturk.webp`. Resim anahtarı tek yerden: `kartAd(c)`. Dış hattı olmayan yeni kart eski düz nesneyle oynar. (+) birleşmesi `zincirle`. Saydam tuvalde toplamalı karışım için `ADD` kullanılır (AdditiveBlending siyah kare bırakır).
- **Dünyalar**: motor `kutuphane/caglar.js`, çağlar orada; öteki yedisi (`gok, alt, daily, duel, kurultay, tower, cup`) `kutuphane/dunyalar.js` `DUN` (build.py ikisini ve `olaylar.js`'yi `/*CAGLAR*/` yerine koyar). `B3.cag(tuval,anahtar)`; template'te `cagBuild/cagGo/cagKapat`.
  Hangi dünya: `dunyaKey()` = çağ > `cfg.xm` > senaryo yolu > düz maçta %50 `gok`/`alt` (`cfg.dunya`, maç boyunca sabit, kayda girer). 3B yoksa `art/cag_<anahtar>.jpg` görünür. Eski yarı gök yarı lav alan (`FGL`) yalnız resim de yoksa çalışır.
  Vinyet her dünyada var; açık renkliler faza göre kısılır (`kis:[şafak,öğle,akşam,gece]`, çağlarda `KG`).
- **Gün olayı havası**: `kutuphane/olaylar.js`, olay başına süzgeç `OLF` ve tanecik `OLT`; kartların altında, her dünyanın üstünde. `Q.olay(anahtar)` ile açılıp söner (`cagGo` `G.ev`'den verir). Yeni olay eklenince iki tabloya da satır eklenir.
- **Gün olayı simgeleri**: `evIc(e)`; `art/olay_<anahtar>.webp`, macenta zeminli resimden `araclar/olay/hazirla.py` üretir. Resim yoksa yıldız.
- **Maç tekrarı**: `render()` her tahta değişiminde `recFrame()` ile kare saklar (`G.rec`, kayda yazılmaz); `rpRun` bunları `update` kaydırmasıyla, efektsiz oynatır. `RP` doluyken efekt çağıran yeni kod çalışmamalı.
- **Maç Analizi** (`MAÇ ANALİZİ` bölümü): `anKay` her insan kararını (`man`, `play`, `def`) o anki durumla `G.an`'a yazar (kayda girmez, 2 oyunculu ve öğreticide yok). `anYap` tekrar ekranı açıkken arkada sürer: `man`/`play` kararı `legRun` ile
  (adaylar `anAday`, seçilen aday yeni tohumlarla yeniden ölçülür), savunma `planDef(st,sw,{ord,m})` ile kesin hesaplanır. Ayarlar `ANC`; `tau` 204 günlük ölçümden 6. "Daha iyisini göster" `KARE` kancasıyla ileri oynatmanın karelerini toplar, `RP.alt` olarak oynatır; kare listesi hep `rpL()`'den alınır.
  Sınama: `node araclar/sim/analiz.js not kolay|normal|rastgele 12` (doğruluk %83 / %88 / %78), `… kalibre 60`. Yeni karar türü eklenince `anKay`, `anYaz`, `anDers` güncellenir.
- **Mod düğmeleri** (`.pcard`, `.xmcard`, `.cbtn`): açıklama gizli; farede `:hover`, dokunmada yukarı kaydırınca `.acik`. Yeni mod düğmesinde açıklama doğrudan `<span>` olarak yazılır. Dokunmada `acikYap` açar: sığmazsa yukarı (`.ust`), yine sığmazsa yazıyı küçültür. Mod Seçimi `.mtas`; Senaryo kutusunun canlı resmi `scnZemin()` (yalnız `transform/opacity`, `OPT.bgAnim` kapalıysa durur; kuşlar `kusHTML`, bu yüzden `cag_gok/cag_alt.jpg` resimlerinde kuş yok, yeniden çekilirse silinmeli).
- **Kare hızı ölçümü**: bulutta 3B dünya işlemciyle çizildiği için kare/sn güvenilmez (aynı maç 3 ya da 60). `--disable-3d-apis` + 6x yavaş işlemci ile ana iş yüzdesine, dönüşümlü tekrarla bak.
- **Açılış ekranı**: rün çemberi ve amblemler tuvale bir kez çizilir, sonra yalnız `transform/opacity` canlanır. Oraya `filter`, `mix-blend-mode`, `shadowBlur` ya da `box-shadow` canlandırması ekleme (yazılımla çizimde 2–12 fps'ye düşürüyordu, şimdi 57–60).
- **Maçta akıcılık** (1.23.1): sürekli canlanan ışıma `box-shadow`/`background-position` ile yazılmaz; gölgesi sabit bir `::before/::after` konur, yalnız `opacity/transform` canlanır (`spglow`, `uqBreath`, `abglow` örnek). Boş tam ekran tuval `display:none` olur (`#fxcv`, `#bgfx`).
  Telefonda kart izi `izMob` (tek öğe, WAAPI), bilgisayarda `trailFx` tuvali. Kart kayarken (`ANIU`) telefonda 3B dünya çizilmez. `render` bölümleri `kurH` ile kurar: içerik aynıysa ve bölüme dokunulmamışsa DOM kalır. Telefonda el `transform` ile büyütülür; eldeki karta verilen kayma `elZ`'ye bölünür.
- **Ödül sandıkları**: günün ilk 3 dereceli galibiyeti (`tmg.sd`), oranlar `SND_*`, ödül `sandikIci` anında verilir, `sandikAc` yalnız gösterir. Ekonomi denemesi `node araclar/ekonomi/osim.js`
  (oranlar orada `oran.js` içinde ayrı durur; değişirse ikisi birlikte değişir). Karakter parçası: `tmg.pr`, 4 parça = karakter.
- **Market kartları** (`MUQ`): 8 kart, değer başına ayrı satılır (`tmg.mc`), **özel kart sayılır ve özel kart limitine dahildir**, tek kopya kuralı yok. Resimler iki katman + derinlik, paralaks `pkHTML/PK_FS`.
  Denge: `node araclar/sim/mkt.js 100 hard turna`. Turna Tüyü yalnız sağlığın rakibinden azsa kart çektirir (yoksa Gök %64 kazanıyordu).
- **Saha kartları** (`SAHA(c)`): Tuzak (`type:'trap'`, `p.trap`) ve Tuğ (`type:'banner'`, `p.tug`); oyuncu başına birer tane, yenisi eskisini ıskartaya atar. Sıra: çekiçten sonra `resolveSaha`, sonra `kapanBak`, sonra kılıçlar. `G.ks` = o gün açılan kılıç sayısı.
  Tuğun +1'i `fl(p).tug` ile gün başında alınır (`tugVer`), tuğ gün içinde düşse de o gün sürer; düşme `tugBak`; dikildiği gün düşmez (`c.kur`). Rakibin tuzağı hep kapalı çizilir (`acikM`). 3B: `tugDik, tugYik, kapan` (çağıran `sahaFx`); kapan çeneleri `kontur.json` `_orta/_ust/_alt`, delikli dış hat `|` ile ayrılır.
  Yeni kart türü eklenince `araclar/sim/hizli.js` de tanımalı, yoksa simülasyonda kart hiç oynanmaz (1.21'de oldu). Ölçüm (300 maç, 4 kopya, temel %41 / %61): Tuzak %46 / %70; 2 kopya Tuzak %41 / %62. Tuğ (1.21.1, 700 maç, temel ~%38 / %60): %37 / %58. Tuğda belirleyici olan sahada kalma süresi: ilk gün koruması yokken ortalama 0,9 gün kalıyordu, şimdi 2; değer ya da +2 hasar pek etkilemiyordu.
- **Çevrimiçi rakip destesi**: `botDeste(taraf,tanrı,lig,zorluk)`. Kendi tarafındaki herhangi başka tanrıların kartları lige göre `BOT_TNR` (%20–80, 1–6 kart); Erlik/Ülgen yalnız Platin ve üstünde, 2–4 kart; Market kartı oranı lige göre `BOT_MKT` (%5–70), 1–3 farklı kart. Takas `aiTak`: aynı değer, sınırlar korunur.
- **Sandıktan Market kartı**: Destansı %10, Efsanevi %15 (kart arkasının payından); günde 3 sandıkla ayda ~1,06 kart.
- **Animasyon hızı** `OPT.speed`: `normal|fast|off`. `ANK()` = Kapalı; yeni efekt yazan her işlev başta `ANK()` ise dönmeli. Gömülü resimler açılışta blob adresine çevrilir (`artBlob`), yoksa her `render` 1,4 MB metin işler.
- **Kurultay**: `kurKar(order)` kartları ortada karar, `ac(c)` sıradakini açar; `G.kgz` = hâlâ destede olan kart kimlikleri (yerinde görünmez, `kgiz`).
- **Yetenekte kart nesnesi**: `boyut.js` `kartG(ad,s)` kartın kendi 3B parçasını verir (Kalkan Duvarı, Karanlık Ordu). Zafer videosunu sola kaydırma: `VZKAY` (yüzde). `#endbtns`, `#endv` silinmeden önce `#end .box` içine geri taşınır.
- **Senaryo haritası**: `B3.harita` (gök = dağ, yeraltı = kule); `map3Kur` HTML simgelerini sahneye izdüşürür. WebGL yoksa eski merdiven.
- Tanrı kart seti fiyatı = karakter fiyatı − iki yeteneğinin fiyatı + kat×5 (`MKT.gc`).
- Yetenek efektleri: `ABFX` tablosu (şekil, hareket, renkler, hedef), şekiller `ABSH`, çizim `abFx`; `banner()` çağırır. Yeni yetenek eklenince `ABFX`'e satırı da eklenir.
- Zafer videosu: `video/zafer_<tanrı>.mp4` (16:9, tanrı solda, sessiz döngü) varsa maç sonunda resmin yerine oynar (yalnız exe/APK, `vidOK`). Mağlubiyette de **kazananın** videosu karartılmış gelir; ayrı mağlubiyet videosu yok. `zaferVid` açılmayan videoyu 6 kez dener, `#end` gizliyken durdurur.
- **Derece rozetleri**: `art/rozet_<bronz|gumus|altin|platin|elmas|efsanevi>.webp`, düz macenta zeminli resimden `araclar/rozet/hazirla.py` üretir; betiğin bastığı dış hatlar `boyut.js` `RKH`'ye yazılır (3B madalyon `amblemN`). III/II/I oyun içinde levhaya yazılır (`rankBadge`, `rozetYazi`, renkler `RKINK`); Efsanevi'de levha yok.
- Savaş videosu: `video/savas_<rakip>.mp4`, Efendiler dahil (`scnFight`).
- Maç sonu: `endHero` (büyük ekran, `#endv`) ve `endView(true|false)` (sonuç / Detay). `#endbtns` iki görünüm arasında taşınır, kopyalanmaz.
- Yarmak ödülleri (ortak kasaya, `kasaAdd`): Ak Kayın `twPay/twPot` (yalnız "Tırmanışı bırak" ile), Büyük Toy `CUP_PAY`.
  Öteki modlar (1.42, `xmOde`, yalnız tek oyunculu): Yalın Kılıç ve Kurultay `XM_PAY` 10/15/20/25, mod başına günde ilk `XM_HAK`=3 galibiyet (`evu_xmod`); Tengri'nin Günü 40, üst üste her 7. galibiyet günü +100; Çağlar Seferi sınav başına bir kez 20/35/60.
- Büyük Toy (özel mod turnuvası; 1.25'e kadar adı Boy Savaşı'ydı) girişi: `MS.cupSt` = `ask` (yarım turnuva, devam mı yeni mi), `new` (yiğit seçimi; eski turnuva yenisi başlayana dek saklanır), boş (tablo). Yiğit elendiyse (`cupAlive`) girişte turnuva kapanır.
- Çevrimiçi deste ekranı: `MENU.mdeck`, durum `MDU`, hata açıklamaları `mdIssues()`, değiştirme kuralı `mdSwapOk()`.
  Kart öner (1.24): `mdOneri()` en fazla 3 kart döner; `mdDol()` (değer → tür en büyük akış) sayesinde desteyi tamamlanamaz hale getiren kart önerilmez. Puan `onDeg` − değer + tür eksikliği. Ölçüm (400 maç, tanrı kartsız): Erlik asıl deste %37 → öneri %46, Ülgen %63 → %65.
- Analiz kutuları: `#ank` sağdan 330 birimde biter (sağ sütuna girmez), `#anp` yüksekliğini `anSig()` oynatıcıya göre keser. Yeni metin eklenince 740×416, 1024×768 ve büyük yazıda bak.
- **Çevrimiçi maçta kimlik** (telefon): portrenin altında ana rozet (`.bttl`; tanrı adıyla aynı yerde, `html.adg` sınıfı dakikada bir yer değiştirir), altında ad + ELO + fark (`eloHTML`). Rozet varken rakibin yetenekleri yukarı-sola, senin yeteneklerin 74 birim sağa kayar; el `mz()` ile kalan yere sığar. Sınama: 12 kart, 5 yetenek, en uzun rozet.
- **Kopya maç sızıntısı**: `legRun` maçın kopyasını `FAST` ile oynatır, orada tüm oyuncular `ai`. Çözümleme içinden `setTimeout` ile gecikmeli iş kuran kod başta `FAST` ise dönmeli; yoksa iş, deneme bitince gerçek maçta çalışır (1.24.1'de `emoAI` böyle oyuncunun karakterini konuşturuyordu).
- **Boy arması** (1.30): maçta adın yanında `armaP(p)` (boy maçında `cfg.boy.a/.r`, çevrimiçinde benimki `armaBen`, rakibinki `armaYz(ad)`: addan türetilir, dörtte biri boysuz). Boy maçında ELO yok; ad satırı telefonda görünsün diye boş `.pelo` konur. Çevrimiçi menüdeki profil kutusu `.onhead2`: solda `.ohl` (resim, arma, ad, ELO) hep görünür, `.ohx` yana açılır; telefonda büyürse `telSig` bütün menüyü küçültür. Kapalı `.ohx` yer kaplamamalı (`max-height:0`, rozetler `nowrap`; 1.32.3'te kutu düğmeye biniyordu). Sınama: uzun unvan + 3 rozet, 986×624 dahil.
- Ak Kayın 3B ağaç: `tw3Start` (three.js `kutuphane/three.min.js`, build.py gömer); WebGL yoksa eski düz görünüm. Orada "kat" değil **"dal"** denir.
- Sesler: anlık üretilenler `sfx` tablosunda (testere/kare dalga atari gibi duyulur, kullanma); boya giriş ve otağ yükselmesi `sfx.davul`. `voice/ses_kese.mp3` (ödül), `mobil_apk/res/raw/bildirim.mp3` (bildirim).
- **Kayıtlı efektler** (1.28): `efekt/ses_*.mp3`, ham kayıttan `python3 araclar/efekt/hazirla.py <klasör>` üretir (kırpar, düzeyi `H` tablosuna eşitler); build.py `/*EFEKT*/` olarak her sürüme gömer. Eşleme `EFM` (sfx adı → kayıt); kayıt yoksa eski üretilmiş ses çalar.
  Dip gürültülü kayıt için aynı betikte `SUZ` (süzgeç) ve `ESIK` (kırpma eşiği). `sfx.elo` dereceli maç bitince 1,5 sn sonra çalar (derece değişmediyse; değişince kendi kutlaması var).
  Web sayfası sınırı 33.554.432 bayt, 1.43'te ~200 KB boş (resimler `jpegtran` ile kayıpsız küçültüldü): yeni ses küçük olmalı. `voice/` konuşma içindir (`voicePlay` konuşmayı keser), efekt oraya konmaz.
- Hata bildirim formu Web3Forms'a gider (anahtar template'te `BUG_KEY`).

- **Telefon düzeni** (1.20): sahne 2000×900 birim, 12 piksel = 26–27 birim, 44 piksel = 96 birim. `telSig(scr)` (yalnız telefon) her menüyü sığdığı kadar büyütür (`zoom`), yazıları en az 26 birim yapar; çakışma ya da taşma olursa bir adım küçüğünü dener.
  Kendi düzeni olanlar `TEL_YOK`'ta (Market `.mkt2`, Satıg `.mkt2.stg2`, harita, ana menü, deste ekranı). Telefonda sağ paneldeki kısa kutular `bzt`; deste simgeleri `.plb` (adı `PLB`).
  Sahne genişliği ekran oranına göre 1600–2100 birimdir (tablet, katlanır, 16:9 = 1600): telefon arayüzü değişince 1024×768 ve 740×416'da da bak.
- **Kart köşesi**: `.val` içinde rün sayı (`Runik`) + tür simgesi (`ICON`); 10 için `.iki`. Zemininde silik rün dokusu (`.val::before`). Özellik rozeti `.spb` onun altında.
- **Kartta değişen sayı**: hesap hep `c.v`/`cv` ile yapılır; ekrandaki sayı `kGor` (oynanan kart, `G.vb` açıkken), `shieldVal` (kalkan) ve `kNe` (büyütme penceresi). Değişimi `degerIz` canlandırır, yeşil artan, kırmızı azalan. Yığındaki kılıç basılı sayıya döner (sıra kuralı onunla).
  Birleşik kalkan tek kart çizilir (`kUst`), "Kalkan: xx" yazısı yok. Kat gücü (`FLOOR_RED` eksi) karta `bs` olarak yazılır: açılana kadar 1 düşük görünür.
- **Kayıt dosyası**: `kayitTamam` boş, bozuk ya da kod taşıyan dosyayı reddeder (`kodVar`); `importApply` yazma yarıda kalırsa eski kaydı geri koyar.
- **Günlük Kısmet parçası**: üst üste 14 günde bir (`st.day%14`, sıradaki gün `kParca`) sandıktan `seriParca` hep eksik bir tanrı parçası verir, hepsi açıksa +100 Tamga; 7. günde yalnız Tamga. Ölçüm (günde 3 galibiyet, sandıklardan en az 1 karakter): 30 günde %25, 90 günde %93 (parça yokken %4 / %43).
- **Videolar** x264 crf 28 ile sıkıştırıldı (138 → 84 MB). Yeni video eklenince: `ffmpeg -i giriş -an -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart çıkış`; yeni dosya küçülmüyorsa eskisi kalsın.

- **Ortak kasa** (1.25): `kasa()/kasaAdd`; senaryoya başlarken `kasaSor` ile en fazla `CEK_MAX`=100 çekilir, ölünce kesenin `OLUM_KAYIP`=%25'i gider, yol bitince kese kasaya döner. Ölçüm (hep 100 çekerek, 38 yolculuk): ortalama 5,3 (±0,4), eskisi 6,25.
  1.29.0'da `SCN_HERO_HP` artırıldı (karaktere göre +1…+7): 54'er yolculukla ortalama +2,8'de 5,9 (±0,65), +4,8'de 7,4 (±0,9); sürümdeki değer ikisinin ortası (~+3,7, beklenen ~6,6, ayrıca ölçülmedi). Kahraman başına 6 yolculuk gürültülü: tek kahramanı ayarlamak için daha çok koşu gerekir.
- **Boy Savaşları** (1.25, `BOY SAVAŞLARI` bölümü; çevrimiçi menüde): sunucu yok, boydaşlar yapay zekâ (yalnız ilk giriş ekranında bir satırla yazar, üyelerde işaret yok). Durum `evu_boy` = `{b:boy, od:bekleyen ödüller}` (`boyE/boyKay`); her girişte `boyTik()` geçen zamanı işler.
  Zaman hep `bSimdi()`'den okunur; sınamada `BOY_KAY` (ms) ile ileri sarılır. Otağ tablosu `OTAG`, ekranlar `MENU_BOY` (`boy, boykur, boyara, boysnc, boyuye, boyef, boyku`), düğmeler `m-by-…` ve maç sonunda `e-by-…` → `boyAct`.
  Karşı tanrı kuralı her yerde geçerli, tek istisna Büyük Toy. Ortak Efendi: `EF_CAN/EF_ZOR/EF_EV/EF_OD`, haftalık, günde 3 (3. seviyede 4) hak. Kuşatma: 3. seviye ve üstü otağ; `KU_CAN` 100/200/300 (en üst kat 300), yenilen o kata 60 dk giremez (`kuBek`), maç 15 dk, hafta içi 2 kuşatma, 7. gün dinlenme. Bozkır Haritası ayrı moddur (aşağıda).
  Maç: `cfg.boy` ({k:'ef'|'ku',d:dünya…}), `cfg.hep` = maç boyunca süren gün olayı, `cfg.hpTav` = şifa tavanı (o maça başlanan sağlık). Hasar her gün `boyGun` ile `b.mac`'e yazılır, uygulama kapanırsa sonraki `boyTik` sayar. Kayıtlı maç, istatistik ve analiz bu maçlarda kapalı.
  Simgeler (1.33): 21 Oğuz tamgası, `BOY_SIMN` (sıra = `araclar/boy/tamga.py` `T`; çizgilerden `simge/*.png` üretir, sonra `hazirla.py`; dizilim 7×3×3 katman). Eski simge adları `simK` ile tamgaya çevrilir. `simge/koc.png` yalnız sancağın köşe süsü. Boyu olmayanın düğmesindeki altın kurt `KURT_IC` (SVG).
  Sancak/arma: ışık haritaları `art/boy_*.webp` (`araclar/boy/hazirla.py`), boyama `boyBoya` (renk×haritalar), hareket `sncGo` (yalnız menüde). **Maçta canlı sancak tuvali kullanma**: 1.25'te ana iş yükünü ikiye katladı (%42, durağanda %20); giriş ekranında `sancakIm` (resim). 3B otağ `kutuphane/otag.js` (`B3.otag`): kamera döner, manzara halkası durur; keçe rengi sabit, süsleme `o.renk` (sancak) ile boyanır.
  **İyileşme** (1.32, `kuIyi`): son maçtan (`q.t`) sonra 10 dakikada 1 can; saldırı sürerken durur, düşen kat dirilmez. Ölçüm (2 günde düşen kat, oyuncu saldırmadan): 15/20/25/30 üye → 3,3 / 5,4 / 6,8 / 8,9. +2 can ya da 300'ün en altta olması küçük boyları kilitliyor, yapma.
  **Otağ Çarşısı** (1.32, `ESYA`, ekran `boycar`): eşyalar oyuncunun (`E.es`, boydan ayrılınca kalır), fiyat `ESYA_F`, gereken otağ `ESYA_L`. Etkiler `esV(k,E)` ile okunur: `hzDk/hzSa/hzTop` (Halı, Sandık), `kuBek` (Davul), `kuDk` (Tünek, yalnız bizim kale), `efYr` (Kımız), Balbal `boyMacYaz` içinde, Ulu Ateş `boyBasla` içinde, Dilek Ağacı `m-by-dil`.
  3B modeller `kutuphane/esyalar.js` (otag.js'ye `/*ESYALAR*/` olarak gömülür): `ESYA[k](seviye)`, çadır yanındaki yer `EYER`; süslemeler hep sancak renkleriyle (`KIR, CER, MOT, bant, kumas, flama`). Çarşı resimleri açılışta sırayla çizilir (`CARR`).
  Katılım koşulu `b.ks` (`a` açık, `e` ELO `b.min`, `o` onay). Senin başvurun `E.bas` (20–75 sn sonra karar), kendi boyuna gelenler `b.bv` (Alp varsa 1 saatte onaylar). Rütbe: `boyBey/boyAlp`, kendi boyunda Alpler `b.alp`. Boydaşın profili, çerçevesi, kart arkası `aiProf(u.s,u.e)`. Sancağın sahnesi dar telefonda `html.dar` (STW<1800) kurallarıyla sığar.
- **Bozkır Haritası** (1.34, `Bozkır Haritası` bölümü; ekranlar `bozkir`, `bozak`; düğmeler `m-by-bz…` → `bzAct`): 4. seviye boya açık, dereceli sezonla (ay) birlikte başlar. Durum `b.bz`: `K` 8 boy (0 = biz), `S` şehirler (`o` sahip, `k` kubbe bitişi, `pt` sonraki puan), `A` akınlar (`D` savunmacılar, `P` yapay zekânın planlı maçları), `me` yerleştirilen tanrılar.
  Halkalar `bzP` (1–4), savunmacı `BZ_LIM` 7/9/13/15, nöbetçi zorluğu `BZ_ZOR`, akın vakti `bzPen` (04–08, 12–16, 20–24), yürüyüş `BZ_YUR` 10 dk, kubbe `BZ_KUB` 8 sa, kazanana dinlenme `BZ_DIN` 15 dk. Bir akını engelleyen her şey `bzNeden`'de.
  `bzIler` olayları zaman sırasıyla işler; rastgelelik **yalnız** `bzR(z)` ile (tohum kayıtta), çünkü `bzOnce` aynı kodu kopyada ileri oynatıp telefon bildirimini planlar. `Math.random` kullanılırsa yanlış haber gider. Alma oranı (yapay zekâ, 150 deneme): boydan %19–34, nöbetçiden %76 / 57 / 38 / 8 (halka sırasıyla).
  Sezona geç gelen kendi kurduğun boya dış halkada bir şehir verilir, puanı o gün başlar (hazır boy için aşağıdaki Otağ puanı maddesine bak). Savunma çağrısı `bzCagri` maçta da çıkar.
  **Harita** (1.36): `kutuphane/bozkir.js` (`B3.bozkir`, `/*BOZKIR*/`), gerçek zamanlı 3B, 360° döner. Kurulum `bzKur`, etiketler `bz3H` + `bzYerles`. Yalnız zemin, masa ve su derinliği pişmiş resimdir (`art/boz_yer|boz_masa|boz_su.webp`; atlı kareleri `boz_atli/boz_atlim`; yükselti, ağaç ve konumlar `kutuphane/bozveri.json`); şehir, ağaç, nehir, çember, sınır, sis, kubbe, bayrak ve atlı canlı çizilir.
  Şehrin altında sahibinin renginde çember (oyuncunun şehirlerinde solup parlar, `BI[n].so`; düz çizimde `.bzs.par`), bölgede yalnız ince sınır (dolgu bilerek yok). Çatı malzemesi boy başına ayrı (`CM`): renk dizisini gölgelendiricide sırayla okumak bazı telefonlarda siyah nokta bırakıyordu. Kameraya yakın kenar dağları alçalır (`kk` GLSL / `alc` JS aynı kalmalı). Telefonda kare yavaşsa çözünürlük kendiliğinden düşer.
  Tek parmak: harita bütünken döndürür, yakınken kaydırır; iki parmak yakınlaştırır ve döndürür; pusula `BZC.kuzey()`. Sağ üstteki tek menü `.hm` (`bzPm`): Kurallar, Sıralama, Olaylar.
  Pişirme `araclar/bozkir/` içinde: klasörün kopyasına `kutuphane/three.min.js` konur, `python3 pisir.py <resim> <js>` (hepsi, ~25 sn) ve `python3 pan.py <resim>` (otağ manzarası). Arazi ya da şehir yeri değişirse yeniden pişirilmeli.
  Tuval tektir (`BZC`), ekran yeniden yazılınca taşınır ve `bagla` ile yeni kutuya bağlanır. Boyların zemin rengi `bzSancak` ile ayrıştırılır. WebGL yoksa ya da `OPT.vfx===false` ise düz çizim (`bzDuz()`).
- **Otağ ekranı** (1.36): altta dört eşit düğme `.otm/.otk` (Boy, Savaşlar, Çarşı, Otağ Sandığı); üçü yukarı açılır, açık olan `MS.byM` (`byPm`, ekran yeniden yazılmaz). Çizgi simgeler `BYI`. Çarşı doğrudan sayfaya gider.
- **Otağ puanı** (1.38, `ot…` işlevleri; ekran `boysir`): `b.p` (en az 1000), son değişimler `b.pl` (yalnız `otVer` yazar). Kuşatma K=40 (`kuBitir`), Ortak Efendi K=40 ve haftada bir, rakip puanı `OT_EF(lv)`, sonuç = hasar payı (`efOdul`), akın K=24 ve savunan +180 (`bzKapan`), sahipsiz şehir `OT_NOB`.
  Öteki otağlar `evu_otag` (160 otağ, `otTik` günde ~80 maç, gizli güç `g`); Bozkır boylarının puanı `z.K[c].op`, havuza `bzTik` yazar (`bzIler` içinde havuza dokunma: `bzOnce` kopyada oynatıyor).
  Kuşatma ve Bozkır rakipleri havuzdan puana yakın seçilir (`otRakip`); üyelerinin ELO'su puanla artar (`otGuc`).
  **Boydaş gücü** (1.38.1): `eloVur(e)` kuşatma ve Efendi vuruşunu büyütür (1000 → ×1, 2000 → ×1,5; iki tarafta da). Akında sıradaki saldırgan, dinç 3 rastgele boydaşın en yüksek ELO'lusu; kendi boyumuz da %82–100 çıkar. Akın alma: kendi boyumuz sensiz %28 (eskiden %4), öteki boylar %34; savunma tutma %40–56.
  Ölçüm (`araclar/sim/otag.py`, 150 gün, 4'er koşu): 4. seviye 1390, oyuncu yok → 1385–1556; kendi boyu 1000, etkin oyuncu → 1453–1844; 6. seviye 1650, etkin → 1635–1846; 50. sıra ~1890.
  **Sezona geç katılma** (`bzYeni` `gec`): hazır boy (`!b.own`) sezonu sensiz oynamış sayılır; geçmiş işlenince yeri, şehri olan rastgele bir boyla değişir (en az 1 şehir). 17. günde 60 deneme: 1 şehir %27, 2 %37, 3 %12, 4+ %25. Kendi kurulan boy hâlâ tek şehirle başlar. Geçmiş otağ puanlarını değiştirmez.
- **Boy adları ve ID** (1.40): ad = `BOY_A1` × `BOY_A2` (50×50, en çok 6+7 harf, toplam 14) ya da `BOY_TEK` (tek kelimelik 50 gerçek boy, devlet, kişi; Oğuz boyları kendi tamgasıyla, `adSnc`). Seçen `adSec(R,n,tk)`: `tk` 0 = rakip havuzu (çift ID), 1 = günlük katılım listesi (tek ID), böylece iki liste çakışmaz.
  Boy ID'si 7 hane, addan hesaplanır (`adId`); `BOY_TUZ` 2550 adda çakışma olmasın diye seçildi: listeye ad eklenir ya da çıkarılırsa bütün adlarla yeniden denenmeli. Kullanıcının kurduğu boyun ID'si `b.id`'de saklanır; hep `boyId(b)` ile oku. Oyuncu ID'si 8 hane: benimki `evu_oid` (`benId`), yapay zekânınki tohumdan (`oyId`).
  ID `#1234567` biçiminde **yalnız** iki sıralama listesinde ve profilde (sayfa + kart) görünür. Arama `boyBul`: `#` olsa da olmasa da, en az 3 rakam baştan eşleşir ve süzgeçlere bakmaz; ad ya da numara yazılınca sıralama havuzundaki otağlar da çıkar (`otBoy`). Hazır boydan ayrılınca boy havuza döner. Eski havuz `P.v=2` ile bir kez yeniden adlandırılır, savaştaki rakipler adını korur.
- **24 saat kuralı** (1.36): `boyBek(b)` = `b.gir` (katılma ya da kurma anı) + 24 sa. Bu sürede Toy Kazanı, Kam Çadırı, Demirci Ocağı, Kervan ve savaş ödülleri (`boyOdAl`) kapalı; Hazine, bağış, Çarşı, Dilek Ağacı ve savaşlar açık. `gir` yoksa (eski kayıt) kural işlemez.
- **Boy kart arkası** (1.37, `boyArka`, anahtar `BYBK`): yalnız `cfg.boy` maçlarında, yalnız oyuncunun kartlarında (`sideBack`). Resim otağ seviyesinden gelir (`boyBkLv` 4/5/6 → `art/boy_arka4|5|6.webp`); kırmızı zemin, turkuaz çerçeve rengine çevrilir, gri kalır, ortaya zemin + tamga konur. Kaynak `araclar/boy/arka/*.jpg`, `python3 araclar/boy/arka.py`.
  Profilde üçüncü sütun `pfBoy`; `tmg.byo=1` = kapalı (kendi seçimi). 4. seviye altında kilitli; 5'te gümüş (`gumus`), 6'da altın parıltı. Market'te bir taraf 7×2 ızgaraya kaydırmadan sığar (`k-bk`), taraf `mksd` ile değişir. Sezon arkaları gibi `tmg.bk` listesine girmez, tanrı simgesi basılmaz.
- **Yeni ışık** (1.39, `kutuphane/isik.js`, build.py otag.js'den önce gömer; otağ ve Bozkır Haritası kullanır): `isikKur(r,o)` → `mal` (standart malzemeye doku, kabartma, pürüz, yumuşak gölge, ışık geçirme, kenar ışığı), `ek` (kendi gölgelendiricisi olan), `duz` (düz renk), `ciz` (HDR hedef → yarım boyda köşe gölgesi + sis → ACES).
  Sahne ACES'ten geçtiği için kendi rengini yazan her gölgelendirici `ek`/`duz` ile sarılmalı, yoksa rengi kayar. Yarı saydamlar soluk/koyu kalırsa `m.userData.us` (alfa üssü). Yeni ışık kodu `TAM` koşuluna yazılır; `TAM` yoksa eski görünüm aynen çizilir.
  Yavaş aygıt (`olc`): önce sis ve köşe gölgesi kapanır (`kal` 2→1), yetmezse sahne eski ışıkla yeniden kurulur ve `localStorage.isik_hafif`=VERSION yazılır (yeni sürümde yeniden dener). Gölgelendirici hatasında da hafife düşer. Sınamada `window.ISIK_SABIT=1` geçişi durdurur (bulutta çizim yavaş olduğu için şart).
  Bulutta bir kare (915×412, yazılımla): otağ 141 → 485 ms, harita 544 → 921 ms. Otağda gölet denendi, Ozan istemedi.
- **Dil** (1.41, 1.43'te Rusça, İspanyolca, Almanca): kaynak hep Türkçedir (`template.html`); çeviriler `dil/en|ru|es|de.json` (`{Türkçe birim: çeviri}`; `null` = aynı kalır, `{0}` = `${…}` yeri; ru/es/de'de eksik birim İngilizce görünür). build.py `dil_sar`: `araclar/dil/uret.js` (acorn) sözlüklerden dil başına yama listesi üretir (sayfada deflate + base64, `#oyun_dil`), `dil/yukle.js` açılışta dili seçer, yalnız o dili açar (kendi küçük açıcısıyla), kodu yamalayıp çalıştırır.
  **Oyuna yeni yazı eklenince dört sözlüğe de çevirisi eklenir.** CSS'teki `content:'…'` yazıları sözlükte yoktur: `html[lang=…]` satırlarına elle yazılır. build.py eksikleri `CEVIRISI EKSIK` diye yazar (`DIL_COK=60` hepsini gösterir), ama Türkçe harf taşımayan yazıyı ("2 oyuncu" gibi) göremez: ona elle bak.
  Seçim `OPT.dil` = `oto|tr|en|ru|es|de` (Ayarlar › Erişilebilirlik ve dil; açılır liste `sel()`, `.dsel`); `oto` telefonun dilidir, bu beşinden biri değilse İngilizce. Değişim `dilBak()` ile sayfayı yeniden yükler, maçtayken ana menüyü bekler.
  Kodda `ENG` (Türkçe **değil** mi), `DIL`, `LOC` (sayı/tarih biçimi). Yazı aynı zamanda kod anahtarıysa ya da ek alıyorsa sözlük yerine `DL(tr,en,ru,es,de)` yaz; ad ekleri `ek()`, `ekIle()`, `sira()` (Rusça çekim `ruEk`). Metne bakan regex beş dili de tanımalı (`/Geri|Back|Назад|Atrás|Zurück/`). Birleştirme (`'%'+n`, `n+'. kat'`) yerine şablon dizgi yaz, yoksa çevrilemez.
  Tanrı, boy, şehir adları, Otağ, Satıg, Yarmak, Tamga, Kut Türkçe kalır; sesler Türkçedir; eski sürüm notları çevrilmez. Android bildirimleri `Bildirim.java` `t(ctx,tr,en,ru,es,de)`, exe iletileri `main_windows.go` `ceviri`.
  Rusçada tanrı adları ve oyun terimleri Kiril yazılır (Эрлик, Отаг, Тамга); boy, şehir, ay adları ve üretilen oyuncu adları her dilde Türkçe Latin kalır. Hitap: Rusça "ты", İspanyolca "tú", Almanca "du"; cümlede oyuncunun cinsiyetini belli eden geçmiş zaman kullanma.
  Öğretici konuşmalarının çevirisi `TUTV` ön ekleriyle aynı başlamalı, yoksa ses çalmaz. Rün yazısının harfleri `araclar/yazi/hazirla.py` ile çizilir (`runik.ttf`); el yazısı `caveat.woff2` (Kiril dahil).
- **AI rozeti** (1.44): `AIB` rakip yapay zekânın adının yanına konur, maçta `aiR(p)`. Sunucu gelince yapay zekâ rakipler kalacak: rozet yalnız onlarda görünmeli. Boydaşlarda rozet yok (giriş ekranında yazar). Çevrimiçi oyuncu sayısı bilerek yazılmaz.
- **Özel mod sırası** (1.44): `xmAcik(k)`; tek oyunculuda `XM_1P` sırasıyla, Tengri'nin Günü'nü **oynamak** (kaybetmek de sayılır, günde tek hak var), ötekilerde 1 galibiyet sonrakini açar (`evu_xmac`). Eski oyuncunun oynadığı mod ve ondan öncekiler açık sayılır (`xmWon/xmVar`). İki oyunculuda hepsi açık. Yeni özel mod sonucu `xmResult`'tan geçmeli.
- **Gün sınırı** (1.45): `GUN_SON`=15 (1.45.1; 1.45.0'da 20). Kural kitabında ilk sayfada yazar; `long20` başarımları bu yüzden 12 gün sayar. Süre dolunca canı fazla olan kazanır (`G.st.gunWin`): ½ galibiyet / ½ yenilgi, ELO ve bonusun yarısı (`onlineResult` `gs`); eşitse berabere. Aynı gün düşme (`tieWin`) kuralı ayrıdır (½ galibiyet + ½ beraberlik). Boy maçlarında yalnız kazananı belirler. Ölçüm: sınırsızken yapay zekâ maçlarının en uzunu 18 gün; 15. güne varan Kolay %12, Normal %2.
- **Sezon takvimi** (1.45): 1. sezon = Ocak 2027 (`SZ0`, `sezNo()`; öncesi de 1 sayılır, `sezOnce()`). Market kartları `MUQ` sırasıyla sezonda iki değer açılır (`mcSez/mcAcik/mcAcikL`; 16 sezonda biter): Market, sandık, `botDeste` ve `mcOwn` hep buradan okur. Yeni Market kartı `MUQ`'nun **sonuna** eklenir, yoksa takvim kayar. Eski kartlar `tmg.mcv` ile bir kez silindi.
  Sezona ilk girişte `sezonKart` haber verir (`evu_szkart`). Sezonun özel modu `sezMod()` = `SEZ_M` sırası (Yalın Kılıç, Kurultay, Büyük Toy); 1. sezondan önce üçü de denenir.
- **Serbest Maç** (1.45): `MENU.serbest` (Hızlı Maç + sezonun modu). Seçilen mod `MS.onXm`; maçta `cfg.xm` + `cfg.online` birlikte bulunur (ELO işlemez, `xmResult` Yarmak verir, günlük hak tek oyunculuyla ortak). Arama `ARA` ±50 → ±100 → ±200 → yapay zekâ; sunucu gelince gerçek arama `mmStart`'a bağlanır.
- **Çevrimiçi Büyük Toy** (1.45, `toy…`, kayıt `evu_toy`): ağaç 10 dakikada dolar, 3 gün, günde bir maç, saatler `TOY_SAAT`, girme süresi 30 dk. Kaçan ya da yarım kalan maçı `toyOto` oyuncunun destesiyle efektsiz oynatır (iki taraf da Normal). Zaman `bSimdi()`'den; sınamada `BOY_KAY`. Tek oyunculu Büyük Toy (`evu_cup`) ayrıdır; ikisi `cupView`'u paylaşır (`C.P` varsa çevrimiçi).
- **İnternet kuralı** (1.45): tek oyunculu özel modlar internet ister (`netErr(NET_YR, düğme)`), Senaryo istemez. Kasadan çekmek `kasaSor`'da, kasaya koymak `kasaYat`'ta internete bağlı; çevrimdışı biten yolun Yarmak'ı `evu_kasabek`'te bekler, `kasaGec` aktarır. Çevrimdışı ödül veren yeni kod `kasaAdd` değil `kasaYat` kullanmalı.
- **Gizlilik sayfası** (1.44): `gizForm` (Ayarlar › Kayıt). Oyunun dışarı gönderdiği şey değişirse (sunucu, reklam, satın alma) metin beş dilde ve tarihiyle güncellenir.
- **Tanrı sözleri**: karakter ekranında özel kartı anlatan tematik söz `GODFOCUS`; yeni tanrıya satır eklenir.
- **Telefon bildirimleri** (1.34): `notifSync` (7 günlük plan, en çok 40) + `boyBildir`; `Bildirim.java` planı saklar, telefon açılınca ve güncellemede yeniden kurar. Simge tek renk vektör (`res/drawable/bildirim.xml`). Gece 00–08 savaş haberi yok. Kanal sesi değişirse kanal adını artır.

## Bekleyen işler
- `rh_satig_guclendir` seslendirmesi hâlâ "kılıç ve kalkanlara özellik" diyor olabilir; yazısı düzeltildi, ses yeniden kaydedilmeli.
