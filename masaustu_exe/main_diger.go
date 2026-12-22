//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/signal"
	"path/filepath"
)

// Windows dışında yalnızca sunucu çalışır (geliştirirken denemek için): EVU_VERI=<klasör>
func main() {
	d := os.Getenv("EVU_VERI")
	os.MkdirAll(d, 0o755)
	k := kayitAc(d)
	if k.bos() {
		e, err := eskiKayit(filepath.Join(d, "Kayit"))
		fmt.Println("goc:", len(e), err)
		if len(e) > 0 {
			k.degistir(func(m map[string]string) {
				for a, b := range e {
					m[a] = b
				}
			})
		}
	}
	s, err := sunucuBaslat(k, os.Getenv("EVU_IZLE") != "")
	if err != nil {
		panic(err)
	}
	fmt.Println(s.kok)
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt)
	<-c
	k.diskeYaz()
}
