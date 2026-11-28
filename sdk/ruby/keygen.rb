# Api-key Ruby SDK — Ruby 2.7+, zero deps. Keys never expire.
require "securerandom"
module KeyGen
  A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  def self.rand_str(n)
    Array.new(n) { A[SecureRandom.random_number(A.length)] }.join
  end
  def self.generate = "ak_" + rand_str(32)
  def self.openai_key = "sk-" + rand_str(48)
  def self.anthropic_key = "sk-ant-" + rand_str(32) + "-" + rand_str(24)
  def self.gemini_key = "AIza" + rand_str(35)
  def self.groq_key = "gsk_" + rand_str(52)
  def self.generate_any(kind)
    case kind.to_s.downcase
    when "openai" then openai_key
    when "anthropic" then anthropic_key
    when "gemini" then gemini_key
    when "groq" then groq_key
    else generate
    end
  end
end
puts "generic    #{KeyGen.generate}" if __FILE__ == $0
puts "openai     #{KeyGen.openai_key}" if __FILE__ == $0
