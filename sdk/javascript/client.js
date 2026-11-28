// JS Client — Private Zero-Log + All Thinking Modes + OpenAI /v1 compatible.
async function post(path, payload, { apiKey = "", base = "http://localhost:3000" } = {}) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
  const r = await fetch(base + path, { method: "POST", headers, body: JSON.stringify(payload) });
  return r.json();
}

async function generateKey(kind = "generic", privateMode = true, base) {
  return post("/api/keys/generate", { type: kind, private: privateMode }, { base });
}

async function chatFree(prompt, { privateMode = true, apiKey = "", base } = {}) {
  return post("/api/chat", { prompt, thinking: false, private: privateMode }, { apiKey, base });
}

async function chatThink(prompt, { budget = 1024, mode = "step-by-step", privateMode = true, apiKey = "", base } = {}) {
  return post("/api/chat", { prompt, thinking: true, thinking_mode: mode, thinking_budget: budget, private: privateMode }, { apiKey, base });
}

async function openaiCompletions(messages, { model = "thinking-free", reasoningEffort = "medium", apiKey = "ak_private", base } = {}) {
  return post("/v1/chat/completions", { model, messages, reasoning_effort: reasoningEffort }, { apiKey, base });
}

module.exports = { generateKey, chatFree, chatThink, openaiCompletions };
