const { generateAny } = require("../sdk/javascript/keygen");
console.log("OpenAI-style:", generateAny("openai"));
console.log("Gemini-style:", generateAny("gemini"));
// Thinking: const { chatThink } = require("../sdk/javascript/client");
