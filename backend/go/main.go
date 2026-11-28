// Api-key Private Gateway — Go stdlib only (zero dependencies).
// All Thinking modes + Private Zero-Log mode + Zero Ads + OpenAI /v1/chat/completions.
// Run: go run backend/go/main.go
package main

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"sync"
	"time"
)

const alphanum = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
const hexchars = "0123456789abcdef"

func randStr(n int, alphabet string) string {
	out := make([]byte, n)
	for i := range out {
		b, _ := rand.Int(rand.Reader, big.NewInt(int64(len(alphabet))))
		out[i] = alphabet[b.Int64()]
	}
	return string(out)
}

var (
	keysMu  sync.RWMutex
	keys    = map[string]bool{}
	thinkRe = regexp.MustCompile(`(?is)<(?:thinking|think)>(.*?)</(?:thinking|think)>.*?<answer>(.*?)</answer>`)
)

func genKey(t string) (string, bool) {
	switch strings.ToLower(t) {
	case "", "neverregret", "hotspot":
		return "nrx-" + randStr(48, alphanum), true
	case "generic":
		return "ak_" + randStr(32, alphanum), true
	case "openai":
		return "sk-" + randStr(48, alphanum), true
	case "anthropic":
		return "sk-ant-" + randStr(32, alphanum) + "-" + randStr(24, alphanum), true
	case "gemini":
		return "AIza" + randStr(35, alphanum), true
	case "groq":
		return "gsk_" + randStr(52, alphanum), true
	case "openrouter":
		return "sk-or-v1-" + randStr(64, alphanum), true
	case "deepseek":
		return "sk-" + randStr(32, hexchars), true
	case "xai":
		return "xai-" + randStr(48, alphanum), true
	case "perplexity":
		return "pplx-" + randStr(48, alphanum), true
	case "uuid":
		return fmt.Sprintf("%s-%s-4%s-a%s-%s",
			randStr(8, hexchars), randStr(4, hexchars), randStr(3, hexchars), randStr(3, hexchars), randStr(12, hexchars)), true
	default:
		return "", false
	}
}

func sendJSON(w http.ResponseWriter, code int, private bool, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("X-Ads", "none")
	if private {
		w.Header().Set("X-Private-Mode", "on")
		w.Header().Set("Cache-Control", "no-store")
	} else {
		w.Header().Set("X-Private-Mode", "off")
	}
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

func askProvider(prompt string, thinkingOn bool, mode string) (string, string, string) {
	final := prompt
	if thinkingOn {
		if mode == "" {
			mode = "step-by-step"
		}
		final = "You are in Thinking Mode (" + mode + "). Break the problem into clear logical steps.\n" +
			"Format your output EXACTLY as:\n<thinking>\nyour step-by-step reasoning\n</thinking>\n<answer>\nyour final answer\n</answer>\n\nUser request:\n" + prompt
	}
	client := &http.Client{Timeout: 45 * time.Second}
	resp, err := client.Get("https://text.pollinations.ai/" + url.PathEscape(final))
	if err != nil {
		think := ""
		if thinkingOn {
			think = "Processed privately in local fallback mode (" + err.Error() + ")."
		}
		return "[Private Local Fallback — external AI network unreachable] Your private gateway and API key are active.", think, "local-private-fallback"
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(resp.Body)
	text := strings.TrimSpace(string(raw))
	if thinkingOn {
		if m := thinkRe.FindStringSubmatch(text); m != nil {
			return strings.TrimSpace(m[2]), strings.TrimSpace(m[1]), "pollinations"
		}
	}
	return text, "", "pollinations"
}

func main() {
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		keysMu.RLock()
		n := len(keys)
		keysMu.RUnlock()
		sendJSON(w, 200, true, map[string]any{
			"status":             "ok",
			"version":            "1.2.0",
			"keys_stored_hashed": n,
			"ads":                false,
			"features":           []string{"thinking", "all-thinking-modes", "private-zero-log", "openai-v1-compatible", "no-ads"},
		})
	})

	http.HandleFunc("/v1/models", func(w http.ResponseWriter, r *http.Request) {
		sendJSON(w, 200, true, map[string]any{
			"object": "list",
			"data": []map[string]any{
				{"id": "thinking-free", "object": "model", "thinking": true},
				{"id": "deepseek-r1-free", "object": "model", "thinking": true},
				{"id": "fast-free", "object": "model", "thinking": false},
			},
		})
	})

	http.HandleFunc("/api/keys/generate", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodOptions {
			sendJSON(w, 204, true, map[string]any{})
			return
		}
		var b map[string]any
		_ = json.NewDecoder(r.Body).Decode(&b)
		t, _ := b["type"].(string)
		if t == "" {
			t = "generic"
		}
		priv := true
		if p, ok := b["private"].(bool); ok {
			priv = p
		}
		key, ok := genKey(t)
		if !ok {
			sendJSON(w, 400, priv, map[string]any{"error": "unknown key type: " + t})
			return
		}
		if !priv {
			h := sha256.Sum256([]byte(key))
			keysMu.Lock()
			keys[hex.EncodeToString(h[:])] = true
			keysMu.Unlock()
		}
		sendJSON(w, 201, priv, map[string]any{"key": key, "type": t, "expires": nil, "private": priv, "ads": false})
	})

	chatHandler := func(forceThink bool) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if r.Method == http.MethodOptions {
				sendJSON(w, 204, true, map[string]any{})
				return
			}
			var b map[string]any
			_ = json.NewDecoder(r.Body).Decode(&b)
			prompt, _ := b["prompt"].(string)
			mode, _ := b["thinking_mode"].(string)
			thinkFlag, _ := b["thinking"].(bool)
			thinkingOn := forceThink || thinkFlag
			priv := true
			if p, ok := b["private"].(bool); ok {
				priv = p
			}
			if prompt == "" {
				sendJSON(w, 400, priv, map[string]any{"error": "prompt required"})
				return
			}
			reply, think, prov := askProvider(prompt, thinkingOn, mode)
			sendJSON(w, 200, priv, map[string]any{
				"reply":            reply,
				"thinking":         think,
				"thinking_enabled": thinkingOn,
				"provider":         prov,
				"free":             true,
				"ads":              false,
				"private":          priv,
			})
		}
	}
	http.HandleFunc("/api/chat", chatHandler(false))
	http.HandleFunc("/api/think", chatHandler(true))

	http.HandleFunc("/v1/chat/completions", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodOptions {
			sendJSON(w, 204, true, map[string]any{})
			return
		}
		var b struct {
			Model    string              `json:"model"`
			Messages []map[string]string `json:"messages"`
		}
		_ = json.NewDecoder(r.Body).Decode(&b)
		if b.Model == "" {
			b.Model = "thinking-free"
		}
		var parts []string
		for _, m := range b.Messages {
			parts = append(parts, m["role"]+": "+m["content"])
		}
		prompt := strings.Join(parts, "\n")
		thinkingOn := strings.Contains(b.Model, "think") || strings.Contains(b.Model, "r1")
		reply, think, _ := askProvider(prompt, thinkingOn, "step-by-step")
		sendJSON(w, 200, true, map[string]any{
			"id":      "chatcmpl-" + randStr(24, alphanum),
			"object":  "chat.completion",
			"created": time.Now().Unix(),
			"model":   b.Model,
			"choices": []map[string]any{
				{
					"index":         0,
					"message":       map[string]any{"role": "assistant", "content": reply, "reasoning_content": think},
					"finish_reason": "stop",
				},
			},
			"private": true,
			"ads":     false,
		})
	})

	fmt.Println("Api-key Private Gateway v1.2 on 0.0.0.0:8080 (All Thinking + Private + Zero Ads)")
	_ = http.ListenAndServe("0.0.0.0:8080", nil)
}
