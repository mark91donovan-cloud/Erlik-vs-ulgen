#!/bin/bash
# Claude Code bulut ortamı kurulum betiği (Setup script).
# claude.ai/code > ortamı düzenle > Setup script kutusuna bu dosyanın içeriğini yapıştır.
# Gerekli izin: Network access = Limited, "Allow package managers" işaretli, Allowed domains: dl.google.com
# Hazır gelenler: Python 3, Node 22, OpenJDK 21, Go, Chrome. Burada eklenenler: Android SDK parçaları, (gerekirse) Go 1.24, Playwright.
set -e

# 1) Android SDK: build-tools 35 (aapt2, d8, zipalign, apksigner) + platform 35 (android.jar) -> /opt/asdk
if [ ! -f /opt/asdk/android-35/android.jar ]; then
  mkdir -p /opt/asdk && cd /tmp
  curl -fsSLo bt.zip https://dl.google.com/android/repository/build-tools_r35_linux.zip
  curl -fsSLo pf.zip https://dl.google.com/android/repository/platform-35_r02.zip
  unzip -q -o bt.zip -d /opt/asdk && unzip -q -o pf.zip -d /opt/asdk
  rm -f bt.zip pf.zip
fi

# 2) Go: masaüstü exe için en az 1.24 gerekir (go.mod). Hazır gelen eskiyse 1.24.7 kurulur.
need_go=1
if command -v go >/dev/null 2>&1; then
  v=$(go env GOVERSION 2>/dev/null | sed 's/^go//'); maj=${v%%.*}; rest=${v#*.}; min=${rest%%.*}
  if [ "${maj:-0}" -gt 1 ] || { [ "${maj:-0}" -eq 1 ] && [ "${min:-0}" -ge 24 ]; }; then need_go=0; fi
fi
if [ $need_go -eq 1 ]; then
  cd /tmp && curl -fsSLo go.tgz https://dl.google.com/go/go1.24.7.linux-amd64.tar.gz
  rm -rf /usr/local/go && tar -C /usr/local -xzf go.tgz && rm -f go.tgz
  ln -sf /usr/local/go/bin/go /usr/local/bin/go && ln -sf /usr/local/go/bin/gofmt /usr/local/bin/gofmt
fi

# 3) Ekran görüntüsü / menü testleri için Playwright (tarayıcı olarak hazır gelen Chrome kullanılır)
pip install -q --break-system-packages playwright || pip install -q playwright || true

echo "Kurulum tamam: $(ls /opt/asdk) | $(go version)"
