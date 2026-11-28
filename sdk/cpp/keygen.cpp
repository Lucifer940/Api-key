// Api-key C++ SDK — C++17, zero deps (uses /dev/urandom on Linux).
#include <iostream>
#include <string>
#include <fstream>
#include <vector>
static std::string rand_str(int n) {
    static const std::string A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    std::ifstream ur("/dev/urandom", std::ios::binary);
    std::string s; s.reserve(n);
    for (int i = 0; i < n; i++) { char c; ur.get(c); s += A[(unsigned char)c % A.size()]; }
    return s;
}
std::string generate() { return "ak_" + rand_str(32); }
std::string openai_key() { return "sk-" + rand_str(48); }
std::string gemini_key() { return "AIza" + rand_str(35); }
std::string groq_key() { return "gsk_" + rand_str(52); }
int main() {
    std::cout << "generic    " << generate() << "\n";
    std::cout << "openai     " << openai_key() << "\n";
    std::cout << "gemini     " << gemini_key() << "\n";
    return 0;
}
