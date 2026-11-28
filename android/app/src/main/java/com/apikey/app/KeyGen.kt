package com.apikey.app

import java.security.SecureRandom
import java.util.UUID

/**
 * Never regret like your x girlfriend — Hotspot Key Generator (Android)
 * Design by Umesh Chaudhary | Since 2026-12-28 | From Nepal | utharu08@gmail.com
 */
object KeyGen {
    private val R = SecureRandom()
    private const val A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    private const val HEX = "0123456789abcdef"

    fun rand(n: Int, alphabet: String = A): String =
        buildString(n) { repeat(n) { append(alphabet[R.nextInt(alphabet.length)]) } }

    fun neverRegretKey(): String = "nrx-" + rand(48)
    fun generate(): String = "ak_" + rand(32)
    fun openaiKey(): String = "sk-" + rand(48)
    fun deepseekKey(): String = "sk-" + rand(32, HEX)
    fun anthropicKey(): String = "sk-ant-" + rand(32) + "-" + rand(24)
    fun geminiKey(): String = "AIza" + rand(35)
    fun groqKey(): String = "gsk_" + rand(52)
    fun openrouterKey(): String = "sk-or-v1-" + rand(64)
    fun xaiKey(): String = "xai-" + rand(48)
    fun perplexityKey(): String = "pplx-" + rand(48)
    fun uuidKey(): String = UUID.randomUUID().toString()

    val KINDS = listOf(
        "neverregret", "openai", "deepseek", "gemini", "groq",
        "anthropic", "openrouter", "xai", "perplexity", "generic", "uuid"
    )

    fun generateAny(kind: String): String = when (kind.lowercase()) {
        "neverregret", "hotspot" -> neverRegretKey()
        "openai" -> openaiKey()
        "deepseek" -> deepseekKey()
        "anthropic" -> anthropicKey()
        "gemini" -> geminiKey()
        "groq" -> groqKey()
        "openrouter" -> openrouterKey()
        "xai" -> xaiKey()
        "perplexity" -> perplexityKey()
        "uuid" -> uuidKey()
        else -> generate()
    }

    fun detectPlatform(rawKey: String): String {
        val k = rawKey.trim()
        return when {
            k.startsWith("sk-ant-") -> "anthropic"
            k.startsWith("AIza") -> "gemini"
            k.startsWith("gsk_") -> "groq"
            k.startsWith("sk-or-") -> "openrouter"
            k.startsWith("xai-") -> "xai"
            k.startsWith("pplx-") -> "perplexity"
            k.matches(Regex("^sk-[0-9a-fA-F]{32}$")) -> "deepseek"
            else -> "openai"
        }
    }
}
