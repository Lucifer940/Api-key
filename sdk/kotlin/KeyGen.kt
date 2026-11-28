import java.security.SecureRandom
import java.util.UUID
/** Api-key Kotlin SDK — JVM, zero deps. Keys never expire. */
object KeyGen {
    private val R = SecureRandom()
    private const val A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    fun rand(n: Int): String = buildString { repeat(n) { append(A[R.nextInt(A.length)]) } }
    fun generate(): String = "ak_" + rand(32)
    fun openaiKey(): String = "sk-" + rand(48)
    fun anthropicKey(): String = "sk-ant-" + rand(32) + "-" + rand(24)
    fun geminiKey(): String = "AIza" + rand(35)
    fun groqKey(): String = "gsk_" + rand(52)
    fun uuidKey(): String = UUID.randomUUID().toString()
    fun generateAny(kind: String): String = when (kind.lowercase()) {
        "openai" -> openaiKey(); "anthropic" -> anthropicKey(); "gemini" -> geminiKey()
        "groq" -> groqKey(); "uuid" -> uuidKey(); else -> generate()
    }
}
fun main() { println(KeyGen.generateAny("openai")) }
