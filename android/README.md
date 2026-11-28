# Android App (APK) — Never regret like your x girlfriend

**Design by Umesh Chaudhary • Since 2026-12-28 • From Nepal 🇳🇵 • utharu08@gmail.com**

## Automatic Cloud APK Conversion (GitHub Actions)
- Workflow: `.github/workflows/android-apk.yml`
- Builds signed `Never-regret-like-your-x-girlfriend-release-signed.apk` + `debug.apk`, uploads them as **GitHub Actions Artifacts**, and publishes direct-download `.apk` files to **GitHub Releases** (`latest-apk`).

## Local Build
- Requirements: JDK 17, Android SDK 34, Gradle 8.9+ (or Android Studio Ladybug/Hedgehog+).
- Run `./scripts/build_apk.sh` from repo root, or open `android/` in Android Studio → **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
