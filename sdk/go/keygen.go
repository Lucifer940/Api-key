// Package keygen — Api-key Go SDK. Zero deps. Keys never expire.
package keygen

import (
	"crypto/rand"
	"fmt"
	"math/big"
)

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

func rand(n int) string {
	out := make([]byte, n)
	for i := range out {
		b, _ := rand.Int(rand.Reader, big.NewInt(int64(len(alphabet))))
		out[i] = alphabet[b.Int64()]
	}
	return string(out)
}

func Generate() string        { return "ak_" + rand(32) }
func OpenAIKey() string       { return "sk-" + rand(48) }
func AnthropicKey() string    { return "sk-ant-" + rand(32) + "-" + rand(24) }
func GeminiKey() string       { return "AIza" + rand(35) }
func GroqKey() string         { return "gsk_" + rand(52) }
func OpenRouterKey() string   { return "sk-or-v1-" + rand(64) }

func GenerateAny(kind string) string {
	switch kind {
	case "openai":
		return OpenAIKey()
	case "anthropic":
		return AnthropicKey()
	case "gemini":
		return GeminiKey()
	case "groq":
		return GroqKey()
	case "openrouter":
		return OpenRouterKey()
	default:
		return Generate()
	}
}

func main() { fmt.Println(GenerateAny("openai")) }
