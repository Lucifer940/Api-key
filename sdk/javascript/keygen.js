// Api-key JS SDK — zero deps, private, works in Node 16+ & browsers. Keys never expire.
const crypto = require("crypto");

const ALPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const HEX = "0123456789abcdef";

function rand(n, alphabet = ALPH) {
  const bytes = crypto.randomBytes(n);
  let out = "";
  for (let i = 0; i < n; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

const neverregretKey = () => "nrx-" + rand(48);
const generate = (prefix = "ak_", length = 32) => prefix + rand(length);
const openaiKey = () => "sk-" + rand(48);
const deepseekKey = () => "sk-" + rand(32, HEX);
const anthropicKey = () => "sk-ant-" + rand(32) + "-" + rand(24);
const geminiKey = () => "AIza" + rand(35);
const groqKey = () => "gsk_" + rand(52);
const openrouterKey = () => "sk-or-v1-" + rand(64);
const xaiKey = () => "xai-" + rand(48);
const perplexityKey = () => "pplx-" + rand(48);
const uuidKey = () => crypto.randomUUID();
const hashKey = (k) => crypto.createHash("sha256").update(k).digest("hex");
const maskKey = (k) => (k && k.length > 10 ? k.slice(0, 6) + "••••••••••••••••" + k.slice(-4) : "••••••••");

const GENERATORS = {
  neverregret: neverregretKey,
  hotspot: neverregretKey,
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

function generateAny(kind = "generic") {
  const fn = GENERATORS[kind.toLowerCase()];
  if (!fn) throw new Error("Unknown kind: " + kind);
  return fn();
}

module.exports = {
  neverregretKey,
  generate,
  openaiKey,
  deepseekKey,
  anthropicKey,
  geminiKey,
  groqKey,
  openrouterKey,
  xaiKey,
  perplexityKey,
  uuidKey,
  hashKey,
  maskKey,
  generateAny,
  GENERATORS,
};

if (require.main === module) {
  for (const k of Object.keys(GENERATORS)) console.log(k.padEnd(12), generateAny(k));
}
