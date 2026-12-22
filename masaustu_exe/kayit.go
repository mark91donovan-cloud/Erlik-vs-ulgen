package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sync"
	"time"
)

// Kayit, oyunun localStorage kayıtlarını tek bir JSON dosyasında tutar.
type Kayit struct {
	mu     sync.Mutex
	yol    string
	veri   map[string]string // nil: henüz hiç kayıt yok
	kirli  bool
	zaman  *time.Timer
	yazimK sync.Mutex
}

type kayitDosyasi struct {
	Oyun  string            `json:"oyun"`
	Surum int               `json:"surum"`
	Kayit map[string]string `json:"kayit"`
}

func kayitOku(yol string) map[string]string {
	b, err := os.ReadFile(yol)
	if err != nil {
		return nil
	}
	var d kayitDosyasi
	if json.Unmarshal(b, &d) != nil || d.Oyun != "erlik-vs-ulgen" {
		return nil
	}
	return d.Kayit
}

func kayitAc(klasor string) *Kayit {
	k := &Kayit{yol: filepath.Join(klasor, "kayit.json")}
	k.veri = kayitOku(k.yol)
	if k.veri == nil { // ana dosya yok ya da bozuk: bir önceki sağlam kopya
		k.veri = kayitOku(k.yol + ".yedek")
	}
	return k
}

func (k *Kayit) bos() bool { k.mu.Lock(); defer k.mu.Unlock(); return k.veri == nil }

func (k *Kayit) json() []byte {
	k.mu.Lock()
	defer k.mu.Unlock()
	b, _ := json.Marshal(k.veri) // < > & ve U+2028 kaçışlı: betiğe gömmek güvenli
	return b
}

func (k *Kayit) degistir(f func(map[string]string)) {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.veri == nil {
		k.veri = map[string]string{}
	}
	f(k.veri)
	if !k.kirli {
		k.kirli = true
		k.zaman = time.AfterFunc(250*time.Millisecond, func() { k.diskeYaz() })
	}
}

// diskeYaz bekleyen değişiklikleri hemen yazar; yarım dosya bırakmaz.
func (k *Kayit) diskeYaz() error {
	k.yazimK.Lock()
	defer k.yazimK.Unlock()
	k.mu.Lock()
	if !k.kirli {
		k.mu.Unlock()
		return nil
	}
	k.kirli = false
	b, _ := json.MarshalIndent(kayitDosyasi{"erlik-vs-ulgen", 1, k.veri}, "", " ")
	k.mu.Unlock()

	err := atomikYaz(k.yol, b)
	if err != nil {
		k.mu.Lock()
		k.kirli = true // kapanışta bir kez daha denenir
		k.mu.Unlock()
		time.AfterFunc(2*time.Second, func() { k.diskeYaz() })
	}
	return err
}

func atomikYaz(yol string, b []byte) error {
	gecici := yol + ".yeni"
	f, err := os.Create(gecici)
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	if err == nil {
		err = f.Sync()
	}
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		return err
	}
	if kayitOku(yol) != nil {
		os.Rename(yol, yol+".yedek")
	}
	return os.Rename(gecici, yol)
}
