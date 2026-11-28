import Foundation
/// Api-key Swift SDK — iOS/macOS, zero deps. Keys never expire.
public enum KeyGen {
    static let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    static func rand(_ n: Int) -> String {
        String((0..<n).map { _ in alphabet.randomElement()! })
    }
    public static func generate() -> String { "ak_" + rand(32) }
    public static func openaiKey() -> String { "sk-" + rand(48) }
    public static func anthropicKey() -> String { "sk-ant-" + rand(32) + "-" + rand(24) }
    public static func geminiKey() -> String { "AIza" + rand(35) }
    public static func groqKey() -> String { "gsk_" + rand(52) }
    public static func generateAny(_ kind: String) -> String {
        switch kind.lowercased() {
        case "openai": return openaiKey()
        case "anthropic": return anthropicKey()
        case "gemini": return geminiKey()
        case "groq": return groqKey()
        default: return generate()
        }
    }
}
print(KeyGen.generateAny("openai"))
