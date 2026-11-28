using System;
using System.Security.Cryptography;
/** Api-key C# SDK — .NET 6+, zero deps. Keys never expire. */
public static class KeyGen {
    private static readonly RandomNumberGenerator R = RandomNumberGenerator.Create();
    private const string A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    static string Rand(int n) {
        var b = new byte[n]; R.GetBytes(b);
        var s = new char[n];
        for (int i = 0; i < n; i++) s[i] = A[b[i] % A.Length];
        return new string(s);
    }
    public static string Generate() => "ak_" + Rand(32);
    public static string OpenAIKey() => "sk-" + Rand(48);
    public static string AnthropicKey() => "sk-ant-" + Rand(32) + "-" + Rand(24);
    public static string GeminiKey() => "AIza" + Rand(35);
    public static string GroqKey() => "gsk_" + Rand(52);
    public static string GenerateAny(string kind) => kind.ToLower() switch {
        "openai" => OpenAIKey(), "anthropic" => AnthropicKey(),
        "gemini" => GeminiKey(), "groq" => GroqKey(), _ => Generate()
    };
}
