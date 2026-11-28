# Android App v1.2 — Private AI Key Generator + All Thinking (Kotlin + Jetpack Compose)

Features:
- **100% Offline Private Key Generator** (`generic`, `openai`, `deepseek`, `anthropic`, `gemini`, `groq`, `openrouter`, `xai`, `perplexity`, `uuid`)
- **All Thinking Modes** (`step-by-step`, `deep-think`, `verify`, `reflect`, plus adjustable token budget)
- **Private Zero-Trace Mode** (RAM-only by default, zero ads, zero analytics)
- **Screenshot & Screen-Recording Shield** (`FLAG_SECURE` enabled by default)
- **PIN Lock + AES-256-GCM Encrypted Vault** (`PBKDF2WithHmacSHA256`, 100,000 iterations)

## Build & Run

Requirements: Android Studio Hedgehog+, JDK 17, Android SDK 34.
Open `android/` in Android Studio and press **Run**, or build from terminal:

```bash
cd android && ./gradlew assembleDebug
```
