<?php
/** Api-key PHP SDK — PHP 7.4+, zero deps. Keys never expire. */
function rand_str(int $n): string {
    $a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    $s = "";
    for ($i = 0; $i < $n; $i++) $s .= $a[random_int(0, strlen($a) - 1)];
    return $s;
}
function generate_key(): string { return "ak_" . rand_str(32); }
function openai_key(): string { return "sk-" . rand_str(48); }
function anthropic_key(): string { return "sk-ant-" . rand_str(32) . "-" . rand_str(24); }
function gemini_key(): string { return "AIza" . rand_str(35); }
function groq_key(): string { return "gsk_" . rand_str(52); }
function generate_any(string $kind): string {
    return match (strtolower($kind)) {
        "openai" => openai_key(), "anthropic" => anthropic_key(),
        "gemini" => gemini_key(), "groq" => groq_key(), default => generate_key()
    };
}
if (PHP_SAPI === "cli") {
    echo "generic    " . generate_key() . PHP_EOL;
    echo "openai     " . openai_key() . PHP_EOL;
    echo "gemini     " . gemini_key() . PHP_EOL;
}
