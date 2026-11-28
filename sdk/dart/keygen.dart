import "dart:math";
/// Api-key Dart/Flutter SDK — zero deps. Keys never expire.
class KeyGen {
  static final _r = Random.secure();
  static const _a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  static String rand(int n) => List.generate(n, (_) => _a[_r.nextInt(_a.length)]).join();
  static String generate() => "ak_" + rand(32);
  static String openaiKey() => "sk-" + rand(48);
  static String anthropicKey() => "sk-ant-" + rand(32) + "-" + rand(24);
  static String geminiKey() => "AIza" + rand(35);
  static String groqKey() => "gsk_" + rand(52);
  static String generateAny(String kind) => switch (kind.toLowerCase()) {
    "openai" => openaiKey(), "anthropic" => anthropicKey(),
    "gemini" => geminiKey(), "groq" => groqKey(), _ => generate()
  };
}
void main() => print(KeyGen.generateAny("openai"));
