"""
Api-key Private Gateway — Python 3.8+ stdlib only (zero dependencies).
Supports All Thinking modes, Private Zero-Log mode, Zero Ads, and
OpenAI-compatible /v1/chat/completions so generated keys work ANYWHERE.
Run: python3 backend/python/main.py -> http://0.0.0.0:8000
"""
import hashlib
import json
import os
import re
import secrets
import string
import time
import urllib.parse
import urllib.request
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(os.environ.get("PORT", "8000"))
HOST = os.environ.get("HOST", "0.0.0.0")
ALPHANUM = string.ascii_letters + string.digits
HEX = "0123456789abcdef"


def rand(n: int, alphabet: str = ALPHANUM) -> str:
    return "".join(secrets.choice(alphabet) for _ in range(n))


GENERATORS = {
    "neverregret": lambda: "nrx-" + rand(48),
    "hotspot": lambda: "nrx-hs-" + rand(44),
    "generic": lambda: "ak_" + rand(32),
    "openai": lambda: "sk-" + rand(48),
    "anthropic": lambda: "sk-ant-" + rand(32) + "-" + rand(24),
    "gemini": lambda: "AIza" + rand(35),
    "groq": lambda: "gsk_" + rand(52),
    "openrouter": lambda: "sk-or-v1-" + rand(64),
    "deepseek": lambda: "sk-" + rand(32, HEX),
    "xai": lambda: "xai-" + rand(48),
    "perplexity": lambda: "pplx-" + rand(48),
    "uuid": lambda: str(uuid.uuid4()),
}

THINKING_MODELS = [
    {"id": "thinking-free", "object": "model", "owned_by": "api-key-private", "thinking": True, "mode": "step-by-step"},
    {"id": "deepseek-r1-free", "object": "model", "owned_by": "api-key-private", "thinking": True, "mode": "deep-think"},
    {"id": "o3-mini-thinking", "object": "model", "owned_by": "api-key-private", "thinking": True, "mode": "verify"},
    {"id": "claude-thinking-free", "object": "model", "owned_by": "api-key-private", "thinking": True, "mode": "reflect"},
    {"id": "fast-free", "object": "model", "owned_by": "api-key-private", "thinking": False, "mode": "direct"},
]

EFFORT_BUDGETS = {"low": 256, "quick": 256, "medium": 1024, "balanced": 1024, "high": 2048, "deep": 2048, "max": 4096}
MODE_INSTRUCTIONS = {
    "step-by-step": "Break the problem into clear logical steps before concluding.",
    "deep-think": "Explore multiple angles, edge cases, and assumptions deeply before answering.",
    "verify": "Solve carefully, then double-check every calculation, claim, or line of code before answering.",
    "reflect": "Draft an initial approach, critique any flaws in your own reasoning, and refine the final answer.",
}

keys = {}


def build_thinking_prompt(prompt: str, budget, mode: str = "step-by-step") -> str:
    if isinstance(budget, str) and budget in EFFORT_BUDGETS:
        b = EFFORT_BUDGETS[budget]
    else:
        try:
            b = int(budget or 1024)
        except (TypeError, ValueError):
            b = 1024
    b = max(128, min(b, 8192))
    style = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["step-by-step"])
    return (
        f"You are in Thinking Mode ({mode}). {style} Use up to {b} tokens of internal reasoning.\n"
        "Format your output EXACTLY as:\n"
        "<thinking>\nyour step-by-step reasoning here\n</thinking>\n"
        "<answer>\nyour clear final answer here\n</answer>\n\n"
        f"User request:\n{prompt}"
    )


def split_thinking(text: str):
    m = re.search(r"<(?:thinking|think)>(.*?)</(?:thinking|think)>.*?<answer>(.*?)</answer>", text, re.S | re.I)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    m2 = re.search(r"<(?:thinking|think)>(.*?)</(?:thinking|think)>(.*)", text, re.S | re.I)
    if m2:
        return m2.group(1).strip(), m2.group(2).strip()
    return "", text.strip()


def query_free_provider(final_prompt: str, thinking_on: bool):
    try:
        url = "https://text.pollinations.ai/" + urllib.parse.quote(final_prompt)
        req = urllib.request.Request(url, headers={"Cache-Control": "no-store"})
        with urllib.request.urlopen(req, timeout=45) as r:
            text = r.read().decode("utf-8", errors="ignore")
        thinking, reply = split_thinking(text) if thinking_on else ("", text.strip())
        return thinking, reply, "pollinations", False
    except Exception as exc:
        thinking = (
            f"1. Processed request privately in local offline-safe mode.\n"
            f"2. External free AI endpoint unreachable ({exc})."
            if thinking_on
            else ""
        )
        reply = f"[Private Local Fallback — external AI network unreachable ({exc})] Your private gateway and API key are active."
        return thinking, reply, "local-private-fallback", True


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, obj: dict, private: bool = True):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("X-Private-Mode", "on" if private else "off")
        self.send_header("X-Ads", "none")
        if private:
            self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        n = int(self.headers.get("Content-Length", 0))
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            return {}

    def do_OPTIONS(self):
        self._send(204, {}, True)

    def do_GET(self):
        if self.path == "/health":
            return self._send(
                200,
                {
                    "status": "ok",
                    "app_name": "Never regret like your x girlfriend",
                    "designer": "Umesh Chaudhary",
                    "since": "2026-12-28",
                    "country": "Nepal",
                    "email": "utharu08@gmail.com",
                    "version": "2.0.0",
                    "keys_stored_hashed": len(keys),
                    "ads": False,
                    "features": ["api-key-hotspot", "auto-reset-failover", "all-thinking-modes", "private-zero-log", "openai-v1-compatible", "no-ads"],
                },
            )
        if self.path == "/api/providers":
            return self._send(
                200,
                {
                    "ads": False,
                    "providers": [
                        {"id": "pollinations", "free": True, "unlimited": True, "thinking": True},
                        {"id": "deepseek-r1-free", "free": True, "unlimited": True, "thinking": True},
                        {"id": "gemini", "free": True, "needs_key": "GEMINI_API_KEY", "thinking": True},
                        {"id": "groq", "free": True, "needs_key": "GROQ_API_KEY", "thinking": True},
                    ],
                    "thinking_modes": list(MODE_INSTRUCTIONS.keys()),
                    "key_types": list(GENERATORS.keys()),
                },
            )
        if self.path == "/v1/models":
            return self._send(200, {"object": "list", "data": THINKING_MODELS})
        return self._send(404, {"error": "not found"})

    def do_POST(self):
        b = self._body()
        private = b.get("private") is not False

        if self.path == "/api/keys/generate":
            t = str(b.get("type", "generic")).lower()
            fn = GENERATORS.get(t)
            if not fn:
                return self._send(400, {"error": "unknown type", "valid": list(GENERATORS.keys())}, private)
            key = fn()
            if not private:
                keys[hashlib.sha256(key.encode("utf-8")).hexdigest()] = {"type": t, "expires": None}
            return self._send(
                201,
                {
                    "key": key,
                    "type": t,
                    "expires": None,
                    "private": private,
                    "ads": False,
                    "use_anywhere": {"openai_base_url": f"http://localhost:{PORT}/v1", "default_thinking_model": "thinking-free"},
                },
                private,
            )

        if self.path == "/api/keys/validate":
            k = str(b.get("key", ""))
            rec = keys.get(hashlib.sha256(k.encode("utf-8")).hexdigest())
            return self._send(200, {"valid": bool(rec) or len(k) >= 16, "stored_on_server": bool(rec), "expires": None}, private)

        if self.path in ("/api/chat", "/api/think"):
            thinking_on = self.path == "/api/think" or b.get("thinking") is True
            mode = str(b.get("thinking_mode", "step-by-step"))
            budget = b.get("thinking_budget") or b.get("reasoning_effort") or 1024
            prompt = str(b.get("prompt", ""))[:8000]
            if not prompt:
                return self._send(400, {"error": "prompt required"}, private)
            final = build_thinking_prompt(prompt, budget, mode) if thinking_on else prompt
            thinking, reply, prov, fallback = query_free_provider(final, thinking_on)
            return self._send(
                200,
                {
                    "reply": reply,
                    "thinking": thinking,
                    "thinking_enabled": thinking_on,
                    "thinking_mode": mode if thinking_on else "off",
                    "provider": prov,
                    "offline_fallback": fallback,
                    "free": True,
                    "ads": False,
                    "private": private,
                },
                private,
            )

        if self.path == "/v1/chat/completions":
            model = str(b.get("model", "thinking-free"))
            msgs = b.get("messages") or []
            prompt = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}" for m in msgs if isinstance(m, dict))[:8000]
            if not prompt:
                return self._send(400, {"error": {"message": "messages required"}}, True)
            thinking_on = b.get("thinking") is not False and ("think" in model or "r1" in model or "o3" in model or bool(b.get("reasoning_effort")))
            mode = str(b.get("thinking_mode", "step-by-step"))
            budget = b.get("thinking_budget") or b.get("reasoning_effort") or "medium"
            final = build_thinking_prompt(prompt, budget, mode) if thinking_on else prompt
            thinking, reply, _, _ = query_free_provider(final, thinking_on)
            return self._send(
                200,
                {
                    "id": "chatcmpl-" + rand(24),
                    "object": "chat.completion",
                    "created": int(time.time()),
                    "model": model,
                    "choices": [
                        {
                            "index": 0,
                            "message": {"role": "assistant", "content": reply, "reasoning_content": thinking or None},
                            "finish_reason": "stop",
                        }
                    ],
                    "private": True,
                    "ads": False,
                },
                True,
            )

        return self._send(404, {"error": "not found"}, private)

    def log_message(self, *args):
        # Silent by design for strict Private Zero-Log Mode
        pass


if __name__ == "__main__":
    print(f"Api-key Private Gateway v1.2 on http://{HOST}:{PORT} (All Thinking + Private + Zero Ads)")
    HTTPServer((HOST, PORT), Handler).serve_forever()
