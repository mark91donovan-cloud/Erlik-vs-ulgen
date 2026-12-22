//go:build windows && evutest

package main

import (
	"os"
	"strings"

	"github.com/wailsapp/go-webview2/pkg/edge"
)

// Yalnızca "-tags evutest" ile: belirli bir WebView2 klasörü ve ek bayraklarla dener
func webviewKlasoru() string { return os.Getenv("EVU_WEBVIEW") }
func testAyari(c *edge.Chromium) {
	c.BrowserPath = webviewKlasoru()
	c.AdditionalBrowserArgs = append(c.AdditionalBrowserArgs, strings.Fields(os.Getenv("EVU_BAYRAK"))...)
}
