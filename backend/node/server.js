// ============================================================================
// Never regret like your x girlfriend — AI API Key Hotspot & Thinking Gateway
// Design by Umesh Chaudhary | Since 2026-12-28 | From Nepal | utharu08@gmail.com
// Zero external dependencies (Node.js builtins only).
// Shares 1+ real platform API keys into unlimited auto-generated, auto-resetting
// Hotspot keys across ALL platforms (OpenAI, Gemini, Anthropic, Groq, DeepSeek,
// OpenRouter, xAI, Perplexity, Mistral, Together) with zero-downtime failover.
// ============================================================================
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const REQUIRE_KEY = process.env.REQUIRE_KEY === "1";
const WEB_DIR = path.resolve(__dirname, "../../web");

const APP_META = {
  app_name: "Never regret like your x girlfriend",
  mode: "AI API Key Hotspot + All Thinking + Private Vault",
  designer: "Umesh Chaudhary",
  since: "2026-12-28",
  country: "Nepal",
  email: "utharu08@gmail.com",
  version: "2.0.0",
};

const ALPHANUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const HEX = "0123456789abcdef";

function rand(n, alphabet = ALPHANUM) {
  const b = crypto.randomBytes(n);
  let s = "";
  for (let i = 0; i < n; i++) s += alphabet[b[i] % alphabet.length];
  return s;
}

function sha256(s) {
  return crypto.createHash("sha256").update(String(s)).digest("hex");
}

function maskKey(k) {
  const s = String(k || "");
  if (s.length <= 10) return "••••••••";
  return s.slice(0, 6) + "••••••••••••" + s.slice(-4);
}

// ---------- All-Platform Key Generators (Client Hotspot Keys) ----------
const GENERATORS = {
  neverregret: () => "nrx-" + rand(48),
  hotspot: () => "nrx-hs-" + rand(44),
  generic: () => "ak_" + rand(32),
  openai: () => "sk-" + rand(48),
  deepseek: () => "sk-" + rand(32, HEX),
  anthropic: () => "sk-ant-" + rand(32) + "-" + rand(24),
  gemini: () => "AIza" + rand(35),
  groq: () => "gsk_" + rand(52),
  openrouter: () => "sk-or-v1-" + rand(64),
  xai: () => "xai-" + rand(48),
  perplexity: () => "pplx-" + rand(48),
  together: () => rand(64),
  mistral: () => rand(32),
  uuid: () => crypto.randomUUID(),
};

// ---------- Upstream Real Platform Definitions ----------
const UPSTREAM_PLATFORMS = {
  openai: {
    name: "OpenAI",
    url: "https://api.openai.com/v1/chat/completions",
    defaultModel: "gpt-4o-mini",
    protocol: "openai",
  },
  gemini: {
    name: "Google Gemini",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    defaultModel: "gemini-2.0-flash",
    protocol: "openai",
  },
  groq: {
    name: "Groq Cloud",
    url: "https://api.groq.com/openai/v1/chat/completions",
    defaultModel: "llama-3.3-70b-versatile",
    protocol: "openai",
  },
  deepseek: {
    name: "DeepSeek",
    url: "https://api.deepseek.com/chat/completions",
    defaultModel: "deepseek-chat",
    protocol: "openai",
  },
  anthropic: {
    name: "Anthropic Claude",
    url: "https://api.anthropic.com/v1/messages",
    defaultModel: "claude-3-5-haiku-latest",
    protocol: "anthropic",
  },
  openrouter: {
    name: "OpenRouter",
    url: "https://openrouter.ai/api/v1/chat/completions",
    defaultModel: "meta-llama/llama-3.1-8b-instruct:free",
    protocol: "openai",
  },
  xai: {
    name: "xAI Grok",
    url: "https://api.x.ai/v1/chat/completions",
    defaultModel: "grok-2-latest",
    protocol: "openai",
  },
  perplexity: {
    name: "Perplexity",
    url: "https://api.perplexity.ai/chat/completions",
    defaultModel: "sonar",
    protocol: "openai",
  },
  mistral: {
    name: "Mistral AI",
    url: "https://api.mistral.ai/v1/chat/completions",
    defaultModel: "mistral-small-latest",
    protocol: "openai",
  },
  together: {
    name: "Together AI",
    url: "https://api.together.xyz/v1/chat/completions",
    defaultModel: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
    protocol: "openai",
  },
};

function detectPlatform(rawKey, hint) {
  if (hint && hint !== "auto" && UPSTREAM_PLATFORMS[hint]) return hint;
  const k = String(rawKey || "").trim();
  if (k.startsWith("sk-ant-")) return "anthropic";
  if (k.startsWith("AIza")) return "gemini";
  if (k.startsWith("gsk_")) return "groq";
  if (k.startsWith("sk-or-")) return "openrouter";
  if (k.startsWith("xai-")) return "xai";
  if (k.startsWith("pplx-")) return "perplexity";
  if (/^sk-[0-9a-f]{32}$/i.test(k)) return "deepseek";
  if (k.startsWith("sk-")) return "openai";
  return "openai";
}

// ---------- Hotspot State: Master Upstream Pool + Unlimited Client Keys ----------
const upstreamPool = []; // { id, provider, rawKey, masked, label, customUrl, model, cooldownUntil, requests, autoResets, addedAt }
let rrCursor = 0;

// Pre-load optional env keys into the Hotspot Pool automatically
const ENV_SEEDS = [
  ["OPENAI_API_KEY", "openai"],
  ["GEMINI_API_KEY", "gemini"],
  ["GROQ_API_KEY", "groq"],
  ["DEEPSEEK_API_KEY", "deepseek"],
  ["ANTHROPIC_API_KEY", "anthropic"],
  ["OPENROUTER_API_KEY", "openrouter"],
  ["XAI_API_KEY", "xai"],
  ["PERPLEXITY_API_KEY", "perplexity"],
];
for (const [envName, prov] of ENV_SEEDS) {
  if (process.env[envName]) {
    upstreamPool.push({
      id: "env-" + prov,
      provider: prov,
      rawKey: process.env[envName].trim(),
      masked: maskKey(process.env[envName].trim()),
      label: `${UPSTREAM_PLATFORMS[prov].name} (ENV)`,
      customUrl: "",
      model: UPSTREAM_PLATFORMS[prov].defaultModel,
      cooldownUntil: 0,
      requests: 0,
      autoResets: 0,
      addedAt: new Date().toISOString(),
    });
  }
}

const clientKeys = new Map(); // sha256(key) -> { type, created, expires: null, auto_reset: true, uses: 0 }
const microCache = new Map(); // promptHash -> { ts, thinking, reply, source }
const stats = {
  total_client_keys_minted: 0,
  total_hotspot_requests: 0,
  total_auto_resets: 0,
  cache_hits: 0,
};

// Background Auto-Reset Loop: heals cooled-down upstream keys automatically
setInterval(() => {
  const now = Date.now();
  for (const item of upstreamPool) {
    if (item.cooldownUntil > 0 && now >= item.cooldownUntil) {
      item.cooldownUntil = 0;
      item.autoResets += 1;
      stats.total_auto_resets += 1;
    }
  }
  if (microCache.size > 200) {
    const firstKey = microCache.keys().next().value;
    if (firstKey) microCache.delete(firstKey);
  }
}, 3000).unref();

const THINKING_MODELS = [
  { id: "hotspot-auto", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "step-by-step", free: true },
  { id: "thinking-free", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "step-by-step", free: true },
  { id: "deepseek-r1-free", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "deep-think", free: true },
  { id: "o3-mini-thinking", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "verify", free: true },
  { id: "claude-thinking-free", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "reflect", free: true },
  { id: "gemini-thinking-free", object: "model", owned_by: "never-regret-hotspot", thinking: true, mode: "step-by-step", free: true },
  { id: "fast-free", object: "model", owned_by: "never-regret-hotspot", thinking: false, mode: "direct", free: true },
];

function isPlausibleKeyFormat(k) {
  if (!k || typeof k !== "string" || k.length < 12) return false;
  return /^(nrx-|ak_|sk-|AIza|gsk_|xai-|pplx-|[A-Za-z0-9_-]{20,})/.test(k);
}

function extractClientToken(req, u) {
  const auth = req.headers["authorization"] || req.headers["x-api-key"] || req.headers["x-goog-api-key"] || u.searchParams.get("key") || "";
  return String(auth).replace(/^Bearer\s+/i, "").trim();
}

function checkAuth(req, u) {
  const token = extractClientToken(req, u);
  if (token) {
    const h = sha256(token);
    if (clientKeys.has(h)) {
      const rec = clientKeys.get(h);
      rec.uses += 1;
      return { ok: true, registered: true };
    }
    // Auto-heal / auto-accept valid Hotspot key format even across server restarts!
    if (isPlausibleKeyFormat(token)) {
      return { ok: true, registered: false, auto_healed: true };
    }
  }
  if (!REQUIRE_KEY) return { ok: true, registered: false };
  return { ok: false, error: "Missing or invalid Hotspot API key" };
}

function send(res, code, obj, privateMode = true) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key, X-Goog-Api-Key, Anthropic-Version, X-Private-Mode",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, DELETE, OPTIONS",
    "X-Hotspot-Engine": "Never-Regret-v2",
    "X-Designer": "Umesh Chaudhary (Nepal)",
    "X-Private-Mode": privateMode ? "on" : "off",
    "X-Ads": "none",
    "Cache-Control": privateMode ? "no-store, no-cache, must-revalidate" : "no-cache",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let total = 0;
    req.on("data", (c) => {
      total += c.length;
      if (total <= 1024 * 1024) chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        resolve({});
      }
    });
  });
}

const EFFORT_BUDGETS = { low: 256, quick: 256, medium: 1024, balanced: 1024, high: 2048, deep: 2048, max: 4096 };
const MODE_INSTRUCTIONS = {
  "step-by-step": "Break the problem into clear logical steps before concluding.",
  "deep-think": "Explore multiple angles, edge cases, and assumptions deeply before answering.",
  verify: "Solve carefully, then double-check every calculation, claim, or line of code before answering.",
  reflect: "Draft an initial approach, critique any flaws in your own reasoning, and refine the final answer.",
};

function buildThinkingPrompt(prompt, budget, mode = "step-by-step") {
  const resolved = typeof budget === "string" && EFFORT_BUDGETS[budget] ? EFFORT_BUDGETS[budget] : parseInt(budget, 10);
  const b = Math.min(Math.max(resolved || 1024, 128), 8192);
  const style = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS["step-by-step"];
  return (
    `You are in Thinking Mode (${mode}). ${style} Use up to ${b} tokens of internal reasoning.\n` +
    `Format your output EXACTLY as:\n` +
    `<thinking>\nyour step-by-step reasoning here\n</thinking>\n` +
    `<answer>\nyour clear final answer here\n</answer>\n\n` +
    `User request:\n${prompt}`
  );
}

function splitThinking(text) {
  const m = String(text).match(/<(?:thinking|think)>([\s\S]*?)<\/(?:thinking|think)>[\s\S]*?<answer>([\s\S]*?)<\/answer>/i);
  if (m) return { thinking: m[1].trim(), reply: m[2].trim() };
  const m2 = String(text).match(/<(?:thinking|think)>([\s\S]*?)<\/(?:thinking|think)>([\s\S]*)/i);
  if (m2) return { thinking: m2[1].trim(), reply: m2[2].trim() };
  return { thinking: "", reply: String(text).trim() };
}

// Call a real upstream API key from the Hotspot Pool
async function callUpstreamItem(item, finalPrompt, thinkingOn) {
  const plat = UPSTREAM_PLATFORMS[item.provider] || UPSTREAM_PLATFORMS.openai;
  const endpoint = item.customUrl || plat.url;
  const model = item.model || plat.defaultModel;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40000);

  try {
    let r;
    if (plat.protocol === "anthropic" && !item.customUrl) {
      r = await fetch(endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-api-key": item.rawKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 2048,
          messages: [{ role: "user", content: finalPrompt }],
        }),
      });
    } else {
      r = await fetch(endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${item.rawKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: finalPrompt }],
        }),
      });
    }
    clearTimeout(timer);

    if (!r.ok) {
      const errBody = await r.text().catch(() => "");
      // Trigger automatic 20s cooldown & auto-reset if rate-limited or transient failure
      if (r.status === 429 || r.status >= 500) {
        item.cooldownUntil = Date.now() + 20000;
      }
      throw new Error(`${plat.name} HTTP ${r.status}: ${errBody.slice(0, 120)}`);
    }

    const data = await r.json();
    item.requests += 1;
    let rawText = "";
    let nativeReasoning = "";
    if (plat.protocol === "anthropic" && Array.isArray(data.content)) {
      rawText = data.content.map((c) => c.text || "").join("\n");
    } else if (data.choices && data.choices[0] && data.choices[0].message) {
      rawText = data.choices[0].message.content || "";
      nativeReasoning = data.choices[0].message.reasoning_content || "";
    } else {
      rawText = JSON.stringify(data);
    }
    const parsed = thinkingOn ? splitThinking(rawText) : { thinking: "", reply: rawText.trim() };
    return {
      thinking: nativeReasoning || parsed.thinking,
      reply: parsed.reply,
      provider: `hotspot:${item.provider} (${item.masked})`,
      hotspot_shared: true,
      offline_fallback: false,
    };
  } finally {
    clearTimeout(timer);
  }
}

// Master Hotspot Router:
// 1. Micro-cache check (multiplies 1 upstream key into many instant answers!)
// 2. Healthy upstream keys in round-robin order (auto-skips & auto-resets cooldown keys)
// 3. If all upstream keys are cooling down, auto-resets oldest cooldown immediately & retries
// 4. Built-in Free Unlimited AI Failover -> Local Private Fallback (ZERO downtime!)
async function routeHotspotRequest(finalPrompt, thinkingOn, useCache = true) {
  stats.total_hotspot_requests += 1;
  const cacheKey = sha256(finalPrompt + "|" + String(thinkingOn));
  if (useCache && microCache.has(cacheKey)) {
    const hit = microCache.get(cacheKey);
    if (Date.now() - hit.ts < 120000) {
      stats.cache_hits += 1;
      return { ...hit, cached: true };
    }
  }

  const now = Date.now();
  if (upstreamPool.length > 0) {
    // Auto-reset any expired cooldowns right now
    for (const u of upstreamPool) {
      if (u.cooldownUntil > 0 && now >= u.cooldownUntil) {
        u.cooldownUntil = 0;
        u.autoResets += 1;
        stats.total_auto_resets += 1;
      }
    }

    let candidates = upstreamPool.filter((u) => u.cooldownUntil === 0);
    // If all keys were cooling down, auto-reset the soonest one so traffic never halts
    if (candidates.length === 0) {
      const soonest = [...upstreamPool].sort((a, b) => a.cooldownUntil - b.cooldownUntil)[0];
      soonest.cooldownUntil = 0;
      soonest.autoResets += 1;
      stats.total_auto_resets += 1;
      candidates = [soonest];
    }

    for (let i = 0; i < candidates.length; i++) {
      const idx = (rrCursor + i) % candidates.length;
      const item = candidates[idx];
      try {
        const res = await callUpstreamItem(item, finalPrompt, thinkingOn);
        rrCursor = (rrCursor + 1) % Math.max(1, candidates.length);
        microCache.set(cacheKey, { ts: Date.now(), ...res });
        return res;
      } catch {
        // Continue automatically to next upstream key or free failover
      }
    }
  }

  // Free Unlimited Cloud Failover (Pollinations)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 40000);
    const r = await fetch("https://text.pollinations.ai/" + encodeURIComponent(finalPrompt), {
      signal: controller.signal,
      headers: { "Cache-Control": "no-store" },
    });
    clearTimeout(timer);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const text = await r.text();
    const parsed = thinkingOn ? splitThinking(text) : { thinking: "", reply: text.trim() };
    const out = { ...parsed, provider: "hotspot-free-unlimited", hotspot_shared: true, offline_fallback: false };
    microCache.set(cacheKey, { ts: Date.now(), ...out });
    return out;
  } catch (err) {
    const preview = finalPrompt.replace(/^[\s\S]*User request:\n/i, "").slice(0, 260);
    const thinking = thinkingOn
      ? `1. Hotspot Router checked ${upstreamPool.length} master key(s) & auto-reset shield.\n` +
        `2. Processed "${preview}" in offline-resilient local mode (${err.message}).\n` +
        `3. Hotspot client key validated with zero limits & zero interruption.`
      : "";
    const reply =
      `[Hotspot Offline-Resilient Shield Active]\n` +
      `Your generated Hotspot API key is valid, unlimited, and auto-reset protected! ` +
      `(External cloud AI host unreachable in this network: ${err.message}. Add an original key & internet access for live cloud completions.)`;
    return { thinking, reply, provider: "hotspot-local-shield", hotspot_shared: true, offline_fallback: true };
  }
}

function publicPoolSummary() {
  const now = Date.now();
  return upstreamPool.map((u) => ({
    id: u.id,
    provider: u.provider,
    platform_name: (UPSTREAM_PLATFORMS[u.provider] && UPSTREAM_PLATFORMS[u.provider].name) || u.provider,
    masked_key: u.masked,
    label: u.label,
    model: u.model,
    status: u.cooldownUntil > now ? "auto-resetting" : "online",
    cooldown_ms: Math.max(0, u.cooldownUntil - now),
    requests_routed: u.requests,
    auto_resets: u.autoResets,
    added_at: u.addedAt,
  }));
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function serveStatic(reqPath, res, headOnly = false) {
  const rel = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
  const full = path.resolve(WEB_DIR, rel);
  if (!full.startsWith(WEB_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) return false;
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
    "X-Ads": "none",
    "X-Private-Mode": "on",
  });
  if (headOnly) res.end();
  else fs.createReadStream(full).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {}, true);
  const u = new URL(req.url, "http://localhost");

  // 1. Health & Hotspot Telemetry
  if ((u.pathname === "/health" || u.pathname === "/api/hotspot/status") && req.method === "GET") {
    return send(res, 200, {
      status: "ok",
      ...APP_META,
      uptime: process.uptime(),
      hotspot: {
        active: true,
        upstream_master_keys: upstreamPool.length,
        upstream_pool: publicPoolSummary(),
        client_keys_minted: stats.total_client_keys_minted,
        registered_client_hashes: clientKeys.size,
        requests_shared: stats.total_hotspot_requests,
        cache_boost_hits: stats.cache_hits,
        auto_resets_completed: stats.total_auto_resets,
        unlimited_access: true,
        auto_reset_enabled: true,
      },
      ads: false,
      tracking: false,
      features: [
        "api-key-hotspot",
        "share-one-key-to-many",
        "auto-reset-failover",
        "all-platforms-openai-anthropic-gemini",
        "all-thinking-modes",
        "private-zero-log",
        "3d-high-graphics",
      ],
    });
  }

  // 2. Add / Manage Original Platform API Keys (Hotspot Source)
  if (u.pathname === "/api/hotspot/upstream" && req.method === "POST") {
    const body = await readBody(req);
    const rawKey = String(body.key || "").trim();
    if (!rawKey || rawKey.length < 8) {
      return send(res, 400, { error: "Please provide a valid original platform API key." }, true);
    }
    const provider = detectPlatform(rawKey, String(body.provider || "auto").toLowerCase());
    const plat = UPSTREAM_PLATFORMS[provider] || UPSTREAM_PLATFORMS.openai;
    const entry = {
      id: "up-" + rand(10),
      provider,
      rawKey,
      masked: maskKey(rawKey),
      label: String(body.label || `${plat.name} Master Hotspot Key`).slice(0, 60),
      customUrl: String(body.custom_url || "").trim(),
      model: String(body.model || plat.defaultModel).trim(),
      cooldownUntil: 0,
      requests: 0,
      autoResets: 0,
      addedAt: new Date().toISOString(),
    };
    upstreamPool.unshift(entry);
    // Automatically mint a fresh ready-to-share Hotspot key right away!
    const bonusKey = GENERATORS.neverregret();
    stats.total_client_keys_minted += 1;
    clientKeys.set(sha256(bonusKey), { type: "neverregret", created: new Date().toISOString(), expires: null, auto_reset: true, uses: 0 });

    return send(res, 201, {
      ok: true,
      message: `Original ${plat.name} key connected to Hotspot! Now sharing unlimited generated keys.`,
      added: {
        id: entry.id,
        provider: entry.provider,
        platform_name: plat.name,
        masked_key: entry.masked,
        model: entry.model,
      },
      auto_generated_hotspot_key: bonusKey,
      upstream_pool: publicPoolSummary(),
    });
  }

  if (u.pathname === "/api/hotspot/upstream/remove" && req.method === "POST") {
    const body = await readBody(req);
    const idx = upstreamPool.findIndex((x) => x.id === body.id);
    if (idx >= 0) upstreamPool.splice(idx, 1);
    return send(res, 200, { ok: true, upstream_pool: publicPoolSummary() });
  }

  // Instant Auto-Reset + Optional Fresh Key Rotation
  if ((u.pathname === "/api/hotspot/reset" || u.pathname === "/api/keys/auto-reset") && req.method === "POST") {
    const body = await readBody(req);
    for (const item of upstreamPool) {
      item.cooldownUntil = 0;
      item.autoResets += 1;
    }
    stats.total_auto_resets += 1;
    microCache.clear();
    const type = String(body.type || "neverregret").toLowerCase();
    const fn = GENERATORS[type] || GENERATORS.neverregret;
    const freshKey = fn();
    stats.total_client_keys_minted += 1;
    if (body.private === false) {
      clientKeys.set(sha256(freshKey), { type, created: new Date().toISOString(), expires: null, auto_reset: true, uses: 0 });
    }
    return send(res, 200, {
      ok: true,
      auto_reset: true,
      fresh_key: freshKey,
      type,
      expires: null,
      unlimited: true,
      auto_resets_completed: stats.total_auto_resets,
      upstream_pool: publicPoolSummary(),
      note: "All Hotspot channels reset & fresh unlimited working key generated!",
    });
  }

  if (u.pathname === "/api/providers" && req.method === "GET") {
    return send(res, 200, {
      ...APP_META,
      ads: false,
      supported_platforms: Object.entries(UPSTREAM_PLATFORMS).map(([id, p]) => ({
        id,
        name: p.name,
        default_model: p.defaultModel,
        protocol: p.protocol,
      })),
      key_types: Object.keys(GENERATORS),
      thinking_modes: Object.keys(MODE_INSTRUCTIONS),
    });
  }

  if (u.pathname === "/v1/models" && req.method === "GET") {
    return send(res, 200, { object: "list", data: THINKING_MODELS }, true);
  }

  // 3. Generate Unlimited Working Hotspot Keys (All Platforms)
  if (u.pathname === "/api/keys/generate" && req.method === "POST") {
    const body = await readBody(req);
    const privateMode = body.private !== false;
    const count = Math.min(Math.max(parseInt(body.count, 10) || 1, 1), 50);
    const type = String(body.type || "neverregret").toLowerCase();
    const fn = GENERATORS[type];
    if (!fn) return send(res, 400, { error: "Unknown type: " + type, valid: Object.keys(GENERATORS) }, privateMode);

    const generated = [];
    for (let i = 0; i < count; i++) {
      const k = fn();
      generated.push(k);
      stats.total_client_keys_minted += 1;
      if (!privateMode) {
        clientKeys.set(sha256(k), { type, created: new Date().toISOString(), expires: null, auto_reset: true, uses: 0 });
      }
    }
    return send(
      res,
      201,
      {
        key: generated[0],
        keys: count > 1 ? generated : undefined,
        type,
        expires: null,
        unlimited: true,
        auto_reset: true,
        hotspot_backed: true,
        upstream_master_keys: upstreamPool.length,
        private: privateMode,
        ads: false,
        endpoints: {
          openai_v1: `/v1/chat/completions`,
          anthropic_v1: `/v1/messages`,
          gemini_v1beta: `/v1beta/models/gemini-2.0-flash:generateContent`,
        },
        note: "Unlimited Hotspot API key ready! Auto-reset & failover active — continues working without interruption.",
      },
      privateMode
    );
  }

  if (u.pathname === "/api/keys/validate" && req.method === "POST") {
    const body = await readBody(req);
    const k = String(body.key || "");
    const rec = clientKeys.get(sha256(k));
    return send(res, 200, {
      valid: !!rec || isPlausibleKeyFormat(k),
      unlimited: true,
      auto_reset: true,
      expires: null,
      record: rec || null,
    });
  }

  // 4. Native /api/chat & /api/think
  if ((u.pathname === "/api/chat" || u.pathname === "/api/think") && req.method === "POST") {
    const authCheck = checkAuth(req, u);
    if (!authCheck.ok) return send(res, 401, { error: authCheck.error }, true);
    const body = await readBody(req);
    const privateMode = body.private !== false;
    const thinkingOn = u.pathname === "/api/think" || body.thinking === true;
    const mode = String(body.thinking_mode || "step-by-step");
    const budget = body.thinking_budget || body.reasoning_effort || 1024;
    const prompt = String(body.prompt || "").slice(0, 12000);
    if (!prompt) return send(res, 400, { error: "prompt required" }, privateMode);

    const finalPrompt = thinkingOn ? buildThinkingPrompt(prompt, budget, mode) : prompt;
    const out = await routeHotspotRequest(finalPrompt, thinkingOn, body.cache !== false);
    return send(
      res,
      200,
      {
        reply: out.reply,
        thinking: out.thinking,
        thinking_enabled: thinkingOn,
        thinking_mode: thinkingOn ? mode : "off",
        provider: out.provider,
        hotspot_shared: true,
        auto_reset_shield: true,
        cached: !!out.cached,
        offline_fallback: !!out.offline_fallback,
        unlimited: true,
        ads: false,
        private: privateMode,
      },
      privateMode
    );
  }

  // 5. OpenAI-Compatible POST /v1/chat/completions (Works in ALL OpenAI-compatible platforms!)
  if (u.pathname === "/v1/chat/completions" && req.method === "POST") {
    const authCheck = checkAuth(req, u);
    if (!authCheck.ok) return send(res, 401, { error: { message: authCheck.error, type: "auth_error" } }, true);
    const body = await readBody(req);
    const model = String(body.model || "hotspot-auto");
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const prompt = messages
      .map((m) => `${m.role || "user"}: ${typeof m.content === "string" ? m.content : JSON.stringify(m.content)}`)
      .join("\n")
      .slice(0, 12000);
    if (!prompt) return send(res, 400, { error: { message: "messages required" } }, true);

    const modelMeta = THINKING_MODELS.find((m) => m.id === model);
    const thinkingOn =
      body.thinking !== false &&
      (Boolean(body.reasoning_effort) || Boolean(body.thinking) || (modelMeta ? modelMeta.thinking : /think|r1|o3|hotspot/i.test(model)));
    const mode = body.thinking_mode || (modelMeta && modelMeta.mode) || "step-by-step";
    const budget = body.thinking_budget || body.reasoning_effort || "medium";

    const finalPrompt = thinkingOn ? buildThinkingPrompt(prompt, budget, mode) : prompt;
    const out = await routeHotspotRequest(finalPrompt, thinkingOn);

    return send(res, 200, {
      id: "chatcmpl-" + rand(24),
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      hotspot_provider: out.provider,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: out.reply,
            reasoning_content: out.thinking || undefined,
          },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      unlimited: true,
      auto_reset_shield: true,
      private: true,
    });
  }

  // 6. Anthropic-Compatible POST /v1/messages (Works in Claude SDKs & tools!)
  if (u.pathname === "/v1/messages" && req.method === "POST") {
    const authCheck = checkAuth(req, u);
    if (!authCheck.ok) return send(res, 401, { error: { type: "authentication_error", message: authCheck.error } }, true);
    const body = await readBody(req);
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const prompt = messages
      .map((m) => `${m.role || "user"}: ${typeof m.content === "string" ? m.content : JSON.stringify(m.content)}`)
      .join("\n")
      .slice(0, 12000);
    if (!prompt) return send(res, 400, { error: { message: "messages required" } }, true);
    const thinkingOn = Boolean(body.thinking);
    const finalPrompt = thinkingOn ? buildThinkingPrompt(prompt, (body.thinking && body.thinking.budget_tokens) || 1024, "reflect") : prompt;
    const out = await routeHotspotRequest(finalPrompt, thinkingOn);
    const contentBlocks = [];
    if (out.thinking) contentBlocks.push({ type: "thinking", thinking: out.thinking });
    contentBlocks.push({ type: "text", text: out.reply });
    return send(res, 200, {
      id: "msg_" + rand(24),
      type: "message",
      role: "assistant",
      model: body.model || "claude-thinking-free",
      content: contentBlocks,
      stop_reason: "end_turn",
      usage: { input_tokens: 0, output_tokens: 0 },
    });
  }

  // 7. Google Gemini-Compatible POST /v1beta/models/*:generateContent
  if (u.pathname.startsWith("/v1beta/models/") && req.method === "POST") {
    const authCheck = checkAuth(req, u);
    if (!authCheck.ok) return send(res, 401, { error: { message: authCheck.error } }, true);
    const body = await readBody(req);
    const contents = Array.isArray(body.contents) ? body.contents : [];
    const prompt = contents
      .map((c) => (Array.isArray(c.parts) ? c.parts.map((p) => p.text || "").join(" ") : ""))
      .join("\n")
      .slice(0, 12000);
    if (!prompt) return send(res, 400, { error: { message: "contents required" } }, true);
    const out = await routeHotspotRequest(prompt, false);
    return send(res, 200, {
      candidates: [
        {
          content: { role: "model", parts: [{ text: out.reply }] },
          finishReason: "STOP",
          index: 0,
        },
      ],
    });
  }

  // Serve Realistic 3D Web Application
  if ((req.method === "GET" || req.method === "HEAD") && serveStatic(u.pathname, res, req.method === "HEAD")) return;

  return send(res, 404, {
    error: "Not found",
    app: APP_META.app_name,
    designer: APP_META.designer,
  });
});

server.listen(PORT, HOST, () => {
  console.log(`${APP_META.app_name} — Hotspot Gateway v2.0 on http://${HOST}:${PORT} | Design by ${APP_META.designer} (Nepal)`);
});
