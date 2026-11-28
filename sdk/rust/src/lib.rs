//! Api-key Rust SDK — keys never expire.
use rand::{distributions::Alphanumeric, Rng};

fn rand_str(n: usize) -> String {
    rand::thread_rng().sample_iter(&Alphanumeric).take(n).map(char::from).collect()
}
pub fn generate() -> String { format!("ak_{}", rand_str(32)) }
pub fn openai_key() -> String { format!("sk-{}", rand_str(48)) }
pub fn anthropic_key() -> String { format!("sk-ant-{}-{}", rand_str(32), rand_str(24)) }
pub fn gemini_key() -> String { format!("AIza{}", rand_str(35)) }
pub fn groq_key() -> String { format!("gsk_{}", rand_str(52)) }
pub fn generate_any(kind: &str) -> String {
    match kind.to_lowercase().as_str() {
        "openai" => openai_key(),
        "anthropic" => anthropic_key(),
        "gemini" => gemini_key(),
        "groq" => groq_key(),
        _ => generate(),
    }
}
