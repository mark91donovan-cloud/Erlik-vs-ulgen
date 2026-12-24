#!/bin/bash
# Telefon sürümünü taklit eden test sayfası üretir: /tmp/mob/oyun/index.html (scr.py m ... bunu açar)
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$D/../.." && pwd)"
cd "$ROOT" && python3 build.py >/dev/null
mkdir -p /tmp/mob/oyun && rm -rf /tmp/mob/oyun/ses && cp -r ses /tmp/mob/oyun/ses 2>/dev/null || true
python3 - "$ROOT" <<'PY'
import sys;R=sys.argv[1]
t=open(R+'/Erlik vs Ulgen.html',encoding='utf-8').read()
k=open(R+'/mobil_apk/kopru_mobil.js',encoding='utf-8').read()
fake="window.EVUAndroid={kapat(){window.__kapandi=1},kaydet(a,s){window.__kayit=[a,s.length]},titre(p){(window.__vib=window.__vib||[]).push(p)},bildirimIzni(){return !window.__izinyok},bildirimIzniIste(){window.__izin=1},bildirimAyar(){window.__ayar=1},bildirimDene(){window.__dene=1},bildirimPlanla(j){window.__plan=JSON.parse(j)}};"
open('/tmp/mob/oyun/index.html','w',encoding='utf-8').write(t.replace('<head>','<head>\n<script>'+fake+'</script><script>'+k+'</script>',1))
print('/tmp/mob/oyun/index.html hazir')
PY
