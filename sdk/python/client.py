"""Python client — Private Zero-Log + All Thinking Modes + OpenAI /v1 compatible."""
import json
import urllib.request

BASE = "http://localhost:3000"


def _post(path: str, payload: dict, api_key: str = "", base: str = BASE) -> dict:
    headers = {"Content-Type": "application/json", "Cache-Control": "no-store"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    req = urllib.request.Request(
        f"{base}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def generate_key(kind: str = "generic", private: bool = True, base: str = BASE) -> dict:
    """private=True (default): key is NOT stored or logged anywhere."""
    return _post("/api/keys/generate", {"type": kind, "private": private}, base=base)


def chat_free(prompt: str, private: bool = True, api_key: str = "", base: str = BASE) -> dict:
    return _post("/api/chat", {"prompt": prompt, "thinking": False, "private": private}, api_key=api_key, base=base)


def chat_think(
    prompt: str,
    budget: int = 1024,
    mode: str = "step-by-step",
    private: bool = True,
    api_key: str = "",
    base: str = BASE,
) -> dict:
    """All Thinking modes: step-by-step | deep-think | verify | reflect."""
    return _post(
        "/api/chat",
        {"prompt": prompt, "thinking": True, "thinking_mode": mode, "thinking_budget": budget, "private": private},
        api_key=api_key,
        base=base,
    )


def openai_completions(
    messages: list,
    model: str = "thinking-free",
    reasoning_effort: str = "medium",
    api_key: str = "ak_private",
    base: str = BASE,
) -> dict:
    """Use your private key anywhere via standard OpenAI /v1/chat/completions."""
    return _post(
        "/v1/chat/completions",
        {"model": model, "messages": messages, "reasoning_effort": reasoning_effort},
        api_key=api_key,
        base=base,
    )


if __name__ == "__main__":
    print(generate_key("deepseek", private=True))
    print(chat_think("What is 17 * 24? Verify step by step.", mode="verify", private=True))
