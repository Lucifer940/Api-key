import java.security.SecureRandom;
import java.util.UUID;
/** Api-key Java SDK — JDK 8+, zero deps. Keys never expire. */
public class KeyGen {
    private static final SecureRandom R = new SecureRandom();
    private static final String A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    static String rand(int n) {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < n; i++) s.append(A.charAt(R.nextInt(A.length())));
        return s.toString();
    }
    public static String generate() { return "ak_" + rand(32); }
    public static String openaiKey() { return "sk-" + rand(48); }
    public static String anthropicKey() { return "sk-ant-" + rand(32) + "-" + rand(24); }
    public static String geminiKey() { return "AIza" + rand(35); }
    public static String groqKey() { return "gsk_" + rand(52); }
    public static String openrouterKey() { return "sk-or-v1-" + rand(64); }
    public static String uuidKey() { return UUID.randomUUID().toString(); }
    public static String generateAny(String kind) {
        switch (kind.toLowerCase()) {
            case "openai": return openaiKey();
            case "anthropic": return anthropicKey();
            case "gemini": return geminiKey();
            case "groq": return groqKey();
            case "openrouter": return openrouterKey();
            case "uuid": return uuidKey();
            default: return generate();
        }
    }
    public static void main(String[] args) {
        System.out.println("generic    " + generate());
        System.out.println("openai     " + openaiKey());
        System.out.println("anthropic  " + anthropicKey());
        System.out.println("gemini     " + geminiKey());
        System.out.println("groq       " + groqKey());
        System.out.println("uuid       " + uuidKey());
    }
}
