//go:build windows && !evutest

package main

import "github.com/wailsapp/go-webview2/pkg/edge"

func testAyari(*edge.Chromium) {}
func webviewKlasoru() string   { return "" }
