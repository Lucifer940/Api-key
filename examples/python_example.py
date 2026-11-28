import sys; sys.path.insert(0, "sdk/python")
from keygen import generate_any
from client import chat_think
print("OpenAI-style:", generate_any("openai"))
print("Gemini-style:", generate_any("gemini"))
# Thinking mode (needs gateway running: node backend/node/server.js)
# print(chat_think("Solve 17*24 step by step", budget=1024, private=True))
