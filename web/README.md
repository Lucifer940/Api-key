# Web App v1.2 — Private AI Key Generator + All Thinking (Zero Ads)

Features:
- **100% Private Zero-Trace Key Generator** (offline via Web Crypto `crypto.getRandomValues`, batch support, auto-clear RAM & clipboard)
- **All Thinking Modes** (`step-by-step`, `deep-think`, `verify`, `reflect`, plus Quick/Balanced/Deep/Max token budgets)
- **Use Anywhere Snippets** (OpenAI-compatible `/v1` config for Cursor, OpenWebUI, Python, JS, cURL)
- **AES-256-GCM Encrypted Vault + PIN Lock** (PBKDF2-SHA256, 100,000 iterations — zero plaintext stored when locked)
- **Zero Ads, Zero Tracking, Offline PWA (`sw.js`)**

## Run

- Unified Web + Gateway (recommended): `node backend/node/server.js` → open `http://localhost:3000`
- Standalone file: open `web/index.html` directly in any browser (keys work 100% offline).
