# Setup Guide

## Quick start (pick one)
- **Web (no install):** open `web/index.html` in browser.
- **Node gateway:** `node backend/node/server.js` → http://localhost:3000
- **Python gateway:** `python3 backend/python/main.py` → http://localhost:8000
- **Docker:** `docker compose up --build` → http://localhost:3000
- **Android:** open `android/` in Android Studio, Run.

## Env
Copy `.env.example` to `.env`. All optional — free mode needs zero keys.

## Tests
- `python3 sdk/python/keygen.py`
- `node sdk/javascript/keygen.js`
- `g++ -std=c++17 -o /tmp/k sdk/cpp/keygen.cpp && /tmp/k`
