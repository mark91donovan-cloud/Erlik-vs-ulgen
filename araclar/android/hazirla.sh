#!/bin/bash
# Android derlemesi için gerekenler -> /opt/asdk: build-tools 36, platform 36 ve bundletool (AAB için).
# build.py --apk / --aab eksik görürse bunu kendisi çalıştırır. Gerekli alan adları: dl.google.com, maven.google.com, repo1.maven.org
set -e
K=${1:-/opt/asdk}; BT=1.18.3; mkdir -p "$K"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
al(){ curl -fsSLo "$T/$2" "https://dl.google.com/android/repository/$1" && unzip -q -o "$T/$2" -d "$K"; }
[ -f "$K/android-16/aapt2" ] || al build-tools_r36_linux.zip bt.zip &
P1=$!
[ -f "$K/android-36/android.jar" ] || al platform-36_r02.zip pf.zip &
P2=$!
if [ ! -f "$K/bundletool/tamam" ]; then
  mkdir -p "$T/m"; cat > "$T/m/pom.xml" <<X
<project><modelVersion>4.0.0</modelVersion><groupId>evu</groupId><artifactId>bt</artifactId><version>1</version>
<repositories><repository><id>google</id><url>https://maven.google.com</url></repository></repositories>
<dependencies><dependency><groupId>com.android.tools.build</groupId><artifactId>bundletool</artifactId><version>$BT</version></dependency></dependencies></project>
X
  mvn -q -B -f "$T/m/pom.xml" dependency:copy-dependencies -DoutputDirectory="$K/bundletool" && touch "$K/bundletool/tamam"
fi
wait $P1; wait $P2
echo "Android araçları tamam: $(ls "$K" | tr '\n' ' ')"
