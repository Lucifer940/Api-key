// TypeScript SDK — private offline key generator + thinking types. Compile: npx tsc keygen.ts
import * as crypto from "crypto";

const ALPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const HEX = "0123456789abcdef";

function rand(n: number, alphabet = ALPH): string {
  const bytes = crypto.randomBytes(n);
  let out = "";
  for (let i = 0; i < n; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export const generate = (prefix = "ak_", length = 32): string => prefix + rand(length);
export const openaiKey = (): string => "sk-" + rand(48);
export const deepseekKey = (): string => "sk-" + rand(32, HEX);
export const anthropicKey = (): string => "sk-ant-" + rand(32) + "-" + rand(24);
export const geminiKey = (): string => "AIza" + rand(35);
export const groqKey = (): string => "gsk_" + rand(52);
export const openrouterKey = (): string => "sk-or-v1-" + rand(64);
export const xaiKey = (): string => "xai-" + rand(48);
export const perplexityKey = (): string => "pplx-" + rand(48);
export const uuidKey = (): string => crypto.randomUUID();

export type KeyKind =
  | "generic"
  | "openai"
  | "deepseek"
  | "anthropic"
  | "gemini"
  | "groq"
  | "openrouter"
  | "xai"
  | "perplexity"
  | "uuid";

export type ThinkingMode = "step-by-step" | "deep-think" | "verify" | "reflect" | "off";

export function generateAny(kind: KeyKind = "generic"): string {
  const map: Record<KeyKind, () => string> = {
    generic: generate,
    openai: openaiKey,
    deepseek: deepseekKey,
    anthropic: anthropicKey,
    gemini: geminiKey,
    groq: groqKey,
    openrouter: openrouterKey,
    xai: xaiKey,
    perplexity: perplexityKey,
    uuid: uuidKey,
  };
  return map[kind]();
}
