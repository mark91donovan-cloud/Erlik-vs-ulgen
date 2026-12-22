package main

import (
	"bytes"
	_ "embed"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"path"
	"strconv"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed kopru.js
var kopruJS string

// Pencere oyunu bu bilgisayarın içindeki (127.0.0.1) adresten okur: dışarıdan erişilemez,
// internet gerekmez ve hiçbir dosya diske açılmaz.
type Sunucu struct {
	kok, kayitKok string // http://127.0.0.1:port
	kayit         *Kayit
	dosya         fs.FS
	izle          bool
	acik          atomic.Int32
	sonKapanis    atomic.Int64
}

var turler = map[string]string{".html": "text/html; charset=utf-8", ".mp4": "video/mp4", ".mp3": "audio/mpeg"}

func sunucuBaslat(kayit *Kayit, izle bool) (*Sunucu, error) {
	kokFS, err := fs.Sub(varliklar, "oyun")
	if err != nil {
		return nil, err
	}
	s := &Sunucu{kayit: kayit, dosya: kokFS, izle: izle}
	l1, err := dinle(47816)
	if err != nil {
		return nil, err
	}
	// Kayıt yazımları ayrı kapıdan gider; videolar bağlantıları doldursa bile beklemez
	l2, err := dinle(47836)
	if err != nil {
		return nil, err
	}
	s.kok, s.kayitKok = "http://"+l1.Addr().String(), "http://"+l2.Addr().String()
	go http.Serve(l1, http.HandlerFunc(s.oyun))
	go http.Serve(l2, http.HandlerFunc(s.kayitYaz))
	return s, nil
}

func dinle(ilk int) (l net.Listener, err error) {
	for p := ilk; p < ilk+10; p++ {
		if l, err = net.Listen("tcp", "127.0.0.1:"+strconv.Itoa(p)); err == nil {
			return
		}
	}
	return net.Listen("tcp", "127.0.0.1:0")
}

func (s *Sunucu) oyun(w http.ResponseWriter, r *http.Request) {
	// Başka bir web sitesi bu adrese istek atamasın
	site := r.Header.Get("Sec-Fetch-Site")
	if "http://"+r.Host != s.kok || (site != "" && site != "same-origin" && site != "none") {
		http.Error(w, "yasak", http.StatusForbidden)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "yontem", http.StatusMethodNotAllowed)
		return
	}
	h := w.Header()
	h.Set("Cache-Control", "no-store")
	h.Set("X-Content-Type-Options", "nosniff")
	ad := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	switch ad {
	case "__canli":
		s.canli(w, r)
		return
	case "__kopru.js":
		h.Set("Content-Type", "text/javascript; charset=utf-8")
		js := strings.Replace(kopruJS, "/*ADRES*/null", strconv.Quote(s.kayitKok+"/"), 1)
		js = strings.Replace(js, "/*IZLE*/false", strconv.FormatBool(s.izle), 1)
		js = strings.Replace(js, "/*KAYIT*/null", string(s.kayit.json()), 1)
		io.WriteString(w, js)
		return
	case "":
		ad = "index.html"
	}
	b, err := fs.ReadFile(s.dosya, ad)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if t := turler[path.Ext(ad)]; t != "" {
		h.Set("Content-Type", t)
	}
	if ad == "index.html" {
		b = bytes.Replace(b, []byte("<head>"), []byte(`<head><script src="/__kopru.js"></script>`), 1)
	}
	http.ServeContent(w, r, ad, time.Time{}, bytes.NewReader(b)) // video için Range desteği
}

func (s *Sunucu) kayitYaz(w http.ResponseWriter, r *http.Request) {
	if "http://"+r.Host != s.kayitKok || r.Method != http.MethodPost || r.Header.Get("Origin") != s.kok {
		http.Error(w, "yasak", http.StatusForbidden)
		return
	}
	w.Header().Set("Access-Control-Allow-Origin", s.kok)
	k := r.URL.Query().Get("k")
	if !strings.HasPrefix(k, "evu_") && !strings.HasPrefix(k, "evut_") {
		http.Error(w, "anahtar", http.StatusBadRequest)
		return
	}
	switch r.URL.Path {
	case "/yaz":
		v, err := io.ReadAll(io.LimitReader(r.Body, 16<<20))
		if err != nil {
			http.Error(w, "okuma", http.StatusBadRequest)
			return
		}
		s.kayit.degistir(func(m map[string]string) { m[k] = string(v) })
	case "/sil":
		s.kayit.degistir(func(m map[string]string) { delete(m, k) })
	default:
		http.NotFound(w, r)
	}
}

// canli: yedek (Edge/Chrome) kipinde pencerenin hâlâ açık olduğunu izler
func (s *Sunucu) canli(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/event-stream")
	s.acik.Add(1)
	defer func() { s.sonKapanis.Store(time.Now().UnixNano()); s.acik.Add(-1) }()
	fmt.Fprint(w, ": merhaba\n\n")
	http.NewResponseController(w).Flush()
	<-r.Context().Done()
}

func (s *Sunucu) pencereKapandi() bool {
	t := s.sonKapanis.Load()
	return t != 0 && s.acik.Load() == 0 && time.Since(time.Unix(0, t)) > 5*time.Second
}
