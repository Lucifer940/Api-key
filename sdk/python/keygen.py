"""
Api-key Python SDK — private, zero-ads, crypto-secure key generator + thinking helpers.
Keys generated here NEVER expire (no TTL, no server needed).
Uses only Python stdlib (secrets, hashlib, uuid) — works on Python 3.8+ forever.
"""
import base64
import hashlib
import re
import secrets
import string
import uuid

ALPHANUM = string.ascii_letters + string.digits
HEX = "0123456789abcdef"


def _rand(n: int, alphabet: str = ALPHANUM) -> str:
    return "".join(secrets.choice(alphabet) for _ in range(n))


def neverregret_key() -> str:
    """Never regret like your x girlfriend — Hotspot key (nrx-...)."""
    return "nrx-" + _rand(48)


def generate(prefix: str = "ak_", length: int = 32, alphabet: str = ALPHANUM) -> str:
    """Private universal API key. Example: ak_Xk9..."""
    return prefix + _rand(length, alphabet)


def openai_key() -> str:
    return "sk-" + _rand(48)


def deepseek_key() -> str:
    return "sk-" + _rand(32, HEX)


def anthropic_key() -> str:
    return "sk-ant-" + _rand(32) + "-" + _rand(24)


def gemini_key() -> str:
    return "AIza" + _rand(35)


def groq_key() -> str:
    return "gsk_" + _rand(52)


def openrouter_key() -> str:
    return "sk-or-v1-" + _rand(64)


def xai_key() -> str:
    return "xai-" + _rand(48)


def perplexity_key() -> str:
    return "pplx-" + _rand(48)


def together_key() -> str:
    return _rand(64)


def mistral_key() -> str:
    return _rand(32)


def uuid_key() -> str:
    return str(uuid.uuid4())


def jwt_key() -> str:
    header = base64.urlsafe_b64encode(b'{"alg":"HS256","typ":"JWT"}').rstrip(b"=").decode()
    payload = base64.urlsafe_b64encode(b'{"sub":"private-user","iat":0}').rstrip(b"=").decode()
    sig = base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode()
    return f"{header}.{payload}.{sig}"


def hash_key(key: str) -> str:
    """SHA-256 hash for safe storage (never store raw keys)."""
    return hashlib.sha256(key.encode("utf-8")).hexdigest()


def mask_key(key: str) -> str:
    """Mask key for safe private display in logs or terminals."""
    if len(key) <= 10:
        return "••••••••"
    return f"{key[:6]}{'•' * 16}{key[-4:]}"


def validate_format(key: str, kind: str = "generic") -> bool:
    patterns = {
        "openai": r"^sk-[A-Za-z0-9]{48}$",
        "deepseek": r"^sk-[0-9a-f]{32}$",
        "anthropic": r"^sk-ant-[A-Za-z0-9\-]{50,}$",
        "gemini": r"^AIza[A-Za-z0-9_\-]{35}$",
        "groq": r"^gsk_[A-Za-z0-9]{52}$",
        "openrouter": r"^sk-or-v1-[A-Za-z0-9]{64}$",
        "xai": r"^xai-[A-Za-z0-9]{48}$",
        "perplexity": r"^pplx-[A-Za-z0-9]{48}$",
        "generic": r"^ak_[A-Za-z0-9]{32}$",
        "uuid": r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
    }
    return bool(re.match(patterns.get(kind, patterns["generic"]), key))


GENERATORS = {
    "neverregret": neverregret_key,
    "hotspot": neverregret_key,
    "generic": lambda: generate(),
    "openai": openai_key,
    "deepseek": deepseek_key,
    "anthropic": anthropic_key,
    "gemini": gemini_key,
    "groq": groq_key,
    "openrouter": openrouter_key,
    "xai": xai_key,
    "perplexity": perplexity_key,
    "together": together_key,
    "mistral": mistral_key,
    "uuid": uuid_key,
    "jwt": jwt_key,
}


def generate_any(kind: str = "generic") -> str:
    fn = GENERATORS.get(kind.lower())
    if not fn:
        raise ValueError(f"Unknown kind: {kind}. Choose from {list(GENERATORS)}")
    return fn()


if __name__ == "__main__":
    for k in GENERATORS:
        print(f"{k:12} {generate_any(k)}")
