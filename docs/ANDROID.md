# 📱 Android APK Build & Download Guide

**App Name:** Never regret like your x girlfriend  
**Design by:** Umesh Chaudhary • Since 2026-12-28 • From Nepal 🇳🇵 • `utharu08@gmail.com`

---

## 1. Automatic GitHub Actions APK Build (`.github/workflows/android-apk.yml`)

Every push, pull request, or manual **Run workflow** dispatch automatically compiles and signs two installable Android APKs:

- `Never-regret-like-your-x-girlfriend-release-signed.apk` (V1 + V2 signed — installs directly on any Android 7.0+ phone)
- `Never-regret-like-your-x-girlfriend-debug.apk`

### Where to Download Your `.apk`
1. **Direct 1-Tap Phone Install (GitHub Releases):**
   - Open your repository's **Releases** page (`latest-apk`) after merging to `main` or clicking **Actions → Build Android APK → Run workflow**, and tap `Never-regret-like-your-x-girlfriend-release-signed.apk`.
2. **From Any Workflow Run (GitHub Actions Artifacts):**
   - Go to **Actions → Build Android APK**, open the latest green run, and download **`Never-Regret-Android-APK`**.

---

## 2. What's Inside the APK

- **⚡ Native 3D Hotspot Tab (Kotlin + Jetpack Compose):**
  - 60 FPS 3D Perspective Gyroscopic Reactor (`Hotspot3DView.kt`)
  - Connect Original Platform API Key(s) → Share Unlimited Working Auto-Resetting Keys Across All Platforms
  - Live All-Thinking AI Playground (`step-by-step`, `deep-think`, `verify`, `reflect`)
  - AES-256-GCM Encrypted Vault + PIN Lock + `FLAG_SECURE` Screenshot Shield
- **🌌 3D WebGL Shader Tab:**
  - Embedded offline GPU WebGL Raymarched 3D Reactor (`assets/index.html`)

---

## 3. Local Build

```bash
./scripts/build_apk.sh
```
