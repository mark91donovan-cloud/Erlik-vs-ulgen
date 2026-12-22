package main

import (
	"bytes"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
	"unicode/utf16"

	"github.com/syndtr/goleveldb/leveldb"
	"github.com/syndtr/goleveldb/leveldb/opt"
)

// eskiKayit, zip ile kurulan önceki masaüstü sürümünün (Edge profili) ilerlemesini okur.
// Eski klasöre dokunmaz; geçici bir kopya üzerinde çalışır. Eski sürüm hiç yoksa (nil, nil) döner.
func eskiKayit(profil string) (map[string]string, error) {
	kaynak := filepath.Join(profil, "Default", "Local Storage", "leveldb")
	dosyalar, err := os.ReadDir(kaynak)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil, nil
		}
		return nil, err
	}
	gecici, err := os.MkdirTemp("", "evu-goc-")
	if err != nil {
		return nil, err
	}
	defer os.RemoveAll(gecici)
	for _, d := range dosyalar {
		if d.IsDir() || d.Name() == "LOCK" {
			continue
		}
		if err := kopyala(filepath.Join(kaynak, d.Name()), filepath.Join(gecici, d.Name())); err != nil {
			return nil, err
		}
	}
	db, err := leveldb.OpenFile(gecici, &opt.Options{ErrorIfMissing: true})
	if err != nil {
		db, err = leveldb.RecoverFile(gecici, nil)
	}
	if err != nil {
		return nil, err
	}
	defer db.Close()

	on := []byte("_file://\x00")
	sonuc := map[string]string{}
	it := db.NewIterator(nil, nil)
	defer it.Release()
	for it.Next() {
		if !bytes.HasPrefix(it.Key(), on) {
			continue
		}
		k, ok1 := chromiumYazi(it.Key()[len(on):])
		v, ok2 := chromiumYazi(it.Value())
		if ok1 && ok2 && strings.HasPrefix(k, "evu_") {
			sonuc[k] = v
		}
	}
	if err := it.Error(); err != nil {
		return nil, err
	}
	if len(sonuc) == 0 {
		return nil, nil
	}
	return sonuc, nil
}

// Chromium metinleri: ilk bayt 0 ise UTF-16LE, 1 ise Latin-1
func chromiumYazi(b []byte) (string, bool) {
	if len(b) == 0 {
		return "", false
	}
	tur, b := b[0], b[1:]
	switch tur {
	case 0:
		u := make([]uint16, len(b)/2)
		for i := range u {
			u[i] = uint16(b[2*i]) | uint16(b[2*i+1])<<8
		}
		return string(utf16.Decode(u)), true
	case 1:
		r := make([]rune, len(b))
		for i, c := range b {
			r[i] = rune(c)
		}
		return string(r), true
	}
	return "", false
}

func kopyala(kaynak, hedef string) error {
	g, err := os.Open(kaynak)
	if err != nil {
		return err
	}
	defer g.Close()
	c, err := os.Create(hedef)
	if err != nil {
		return err
	}
	_, err = io.Copy(c, g)
	if e := c.Close(); err == nil {
		err = e
	}
	return err
}
