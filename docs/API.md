# API Reference (v1.2 — All Thinking + Private + Use Anywhere)

All endpoints set `X-Ads: none` and (when private) `X-Private-Mode: on` + `Cache-Control: no-store`.

## `POST /api/keys/generate`
Generate 1–20 non-expiring keys in any provider format. Private (`private: true`) by default!
- Body: `{"type": "generic|openai|deepseek|anthropic|gemini|groq|openrouter|xai|perplexity|uuid", "count": 1, "private": true}`
- Response: `{"key": "ak_...", "type": "generic", "expires": null, "private": true, "ads": false, "use_anywhere": {...}}`

## `POST /api/keys/validate`
- Body: `{"key": "..."}` → `{"valid": true, "format_valid": true, "stored_on_server": false, "expires": null}`

## `POST /api/chat` & `POST /api/think`
- Body: `{"prompt": "...", "thinking": true, "thinking_mode": "step-by-step|deep-think|verify|reflect", "thinking_budget": 1024, "private": true}`
- Response: `{"reply": "...", "thinking": "...", "thinking_enabled": true, "thinking_mode": "step-by-step", "ads": false, "private": true}`

## `POST /v1/chat/completions` (OpenAI-Compatible — Use Anywhere!)
- Headers: `Authorization: Bearer <your_generated_key>`
- Body: `{"model": "thinking-free|deepseek-r1-free|o3-mini-thinking|claude-thinking-free|fast-free", "reasoning_effort": "low|medium|high|max", "messages": [{"role": "user", "content": "..."}]}`
- Response: Standard OpenAI `chat.completion` object with `choices[0].message.content` and `choices[0].message.reasoning_content`.

## `GET /v1/models`, `GET /api/providers`, `GET /health`
Lists available thinking models, free providers, and gateway health.
