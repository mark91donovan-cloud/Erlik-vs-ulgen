package main

import "embed"

// Oyunun tamamı (index.html, video/, muzik/, ses/) derleme sırasında exe'nin içine gömülür.
// Klasörü build.py --exe doldurur ve derleme bitince siler.
//
//go:embed all:oyun
var varliklar embed.FS
