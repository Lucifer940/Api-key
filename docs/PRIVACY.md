# 🔒 Private Mode, Encryption & Zero-Ads Guarantee

## 1. Zero Ads, Zero Tracking, Zero Accounts
- **No ads anywhere** (`X-Ads: none`, zero ad networks, zero popups, zero affiliate links).
- **No analytics or telemetry** (`referrer="no-referrer"`, no cookies, no third-party scripts).
- **No signup** — works immediately offline or self-hosted.

## 2. Private Zero-Trace Mode (Default ON)
- **Offline Local Key Generation:** Keys are generated in RAM on your device using cryptographic RNG (`crypto.getRandomValues` on Web, `SecureRandom` on Android/JVM, `secrets` in Python, `crypto.randomBytes` in Node).
- **Zero Server Storage:** `POST /api/keys/generate` defaults to `"private": true` — the server stores **nothing** (not even a hash) and sets `Cache-Control: no-store`.
- **Auto-Clear RAM & Clipboard:** Keys auto-wipe from screen RAM after 60 seconds in Zero-Trace Mode, with optional 30-second clipboard auto-clear.
- **Android Screen Shield:** `FLAG_SECURE` blocks screenshots, screen recording, and recent-apps previews.

## 3. AES-256-GCM Encrypted Vault + PIN Lock
- When you choose to save keys, enabling **PIN Lock** derives a 256-bit key using **PBKDF2-HMAC-SHA256 (100,000 iterations)** + random 128-bit salt and encrypts your vault with **AES-256-GCM**.
- Plaintext keys are purged from `localStorage` / `SharedPreferences` as soon as encryption is enabled.
- Wrong PIN cannot decrypt the vault, and there is no backdoor recovery.
