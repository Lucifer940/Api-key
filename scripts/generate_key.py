#!/usr/bin/env python3
"""
Private Offline API Key CLI — zero dependencies, zero logs, zero ads.
Usage:
  python3 scripts/generate_key.py [type] [--count N] [--mask]
Examples:
  python3 scripts/generate_key.py deepseek
  python3 scripts/generate_key.py openai --count 5 --mask
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "sdk", "python"))
from keygen import GENERATORS, generate_any, mask_key  # noqa: E402


def main():
    p = argparse.ArgumentParser(description="Generate private, non-expiring AI API keys offline.")
    p.add_argument("type", nargs="?", default="generic", choices=list(GENERATORS.keys()))
    p.add_argument("--count", "-n", type=int, default=1, help="Number of keys to generate")
    p.add_argument("--mask", action="store_true", help="Mask output on screen for shoulder-surfing privacy")
    args = p.parse_args()
    for _ in range(max(1, args.count)):
        k = generate_any(args.type)
        print(mask_key(k) if args.mask else k)


if __name__ == "__main__":
    main()
