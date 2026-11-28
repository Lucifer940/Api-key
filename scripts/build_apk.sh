#!/usr/bin/env bash
# Build Signed Android APK locally (requires JDK 17 + Android SDK + Gradle 8.9+)
# Usage: ./scripts/build_apk.sh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

mkdir -p android/app/src/main/assets dist-apk
cp web/index.html android/app/src/main/assets/index.html

KEYSTORE="/tmp/neverregret-release.jks"
if [ ! -f "$KEYSTORE" ] && command -v keytool >/dev/null 2>&1; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -alias neverregret \
    -storepass neverregret2026 \
    -keypass neverregret2026 \
    -dname "CN=Umesh Chaudhary, OU=Never Regret AI, O=Umesh Chaudhary, L=Kathmandu, ST=Bagmati, C=NP"
fi

export KEYSTORE_PATH="$KEYSTORE"
if [ -x "./android/gradlew" ]; then
  (cd android && ./gradlew assembleDebug assembleRelease --no-daemon)
elif command -v gradle >/dev/null 2>&1; then
  gradle -p android assembleDebug assembleRelease --no-daemon
else
  echo "Error: Gradle / JDK 17 not found locally. Push to GitHub to build via .github/workflows/android-apk.yml!" >&2
  exit 1
fi

cp android/app/build/outputs/apk/release/*.apk dist-apk/Never-regret-like-your-x-girlfriend-release-signed.apk
cp android/app/build/outputs/apk/debug/*.apk dist-apk/Never-regret-like-your-x-girlfriend-debug.apk
echo "APKs ready in dist-apk/:"
ls -lh dist-apk/*.apk
