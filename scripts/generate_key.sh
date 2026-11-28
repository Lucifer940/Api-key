#!/bin/sh
# Private offline key generator from terminal — zero deps, zero logs.
# Usage: ./scripts/generate_key.sh [generic|openai|deepseek|anthropic|gemini|groq|openrouter|xai|perplexity|uuid]
TYPE=${1:-generic}
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
python3 "$DIR/generate_key.py" "$TYPE"
