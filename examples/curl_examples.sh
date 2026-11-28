#!/bin/sh
# Start gateway first: node backend/node/server.js

echo "1) Generate a private zero-trace key:"
curl -s -X POST http://localhost:3000/api/keys/generate \
  -H 'Content-Type: application/json' \
  -d '{"type":"deepseek","private":true}'
echo

echo "2) All-Thinking private chat:"
curl -s -X POST http://localhost:3000/api/think \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"Solve 17*24 step by step","thinking_mode":"verify","thinking_budget":1024,"private":true}'
echo

echo "3) Use your private key ANYWHERE via OpenAI-compatible /v1/chat/completions:"
curl -s -X POST http://localhost:3000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer ak_private_key_example_1234567890' \
  -d '{"model":"deepseek-r1-free","reasoning_effort":"high","messages":[{"role":"user","content":"Hello with private thinking!"}]}'
echo
