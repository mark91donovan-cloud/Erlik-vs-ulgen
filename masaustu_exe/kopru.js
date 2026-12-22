// Oyun sayfasından önce çalışır: kayıtları diskteki dosyadan yükler, her değişikliği dosyaya yazdırır.
(() => {
  window.EVU_APP = true;
  const KAYIT = /*KAYIT*/null, ADRES = /*ADRES*/null, IZLE = /*IZLE*/false;
  const bizim = k => /^evut?_/.test(k);
  const P = Storage.prototype, set = P.setItem, rem = P.removeItem, clr = P.clear;
  let L = null; try { L = window.localStorage } catch (e) {}
  // Eşzamanlı istek: location.reload() ya da pencere kapanışı yazımın önüne geçemez
  const yaz = (op, k, v) => { try { const x = new XMLHttpRequest(); x.open('POST', ADRES + op + '?k=' + encodeURIComponent(k), false); x.send(v) } catch (e) {} };
  const anahtarlar = () => { const a = []; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (bizim(k)) a.push(k) } return a };
  if (L) {
    if (KAYIT) { // dosya esastır
      for (const k of anahtarlar()) if (!(k in KAYIT)) rem.call(L, k);
      for (const k in KAYIT) try { set.call(L, k, KAYIT[k]) } catch (e) {}
    } else for (const k of anahtarlar()) yaz('yaz', k, L.getItem(k)); // dosya silinmişse yeniden oluştur
    P.setItem = function (k, v) { set.call(this, k, v); if (this === L && bizim(String(k))) yaz('yaz', k, String(v)) };
    P.removeItem = function (k) { rem.call(this, k); if (this === L && bizim(String(k))) yaz('sil', k, '') };
    P.clear = function () { const a = this === L ? anahtarlar() : []; clr.call(this); a.forEach(k => yaz('sil', k, '')) };
  }
  const wv = window.chrome && window.chrome.webview;
  if (wv) window.close = () => wv.postMessage('kapat');
  if (IZLE) new EventSource('/__canli');
})();
