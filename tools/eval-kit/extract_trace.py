#!/usr/bin/env python3
"""Turn a subagent JSONL transcript into a readable, arm-neutral trace.

usage: extract_trace.py <transcript.jsonl> <out.md>

- drops the first user message (the run prompt, which reveals the arm)
- drops tool calls that touch the skill library, and their results
- truncates long tool inputs and results
"""
import json
import re
import sys

import os

# Only the skill library next to this kit is hidden, not any folder named "skills":
# a fixture may hold skills of its own, and its files and the final message that names
# them must stay visible.
LIBROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "skills"))
# The bare library root is hidden too: a run may cd into it and then use relative paths.
LIB = re.compile(re.escape(LIBROOT) + r"(/[a-z-]+(/(SKILL\.md|references))?)?|/prompts/")
MAX_IN, MAX_OUT = 1500, 1800


def clip(s, n):
    s = s if isinstance(s, str) else json.dumps(s, ensure_ascii=False)
    return s if len(s) <= n else s[:n] + f" …[{len(s) - n} more chars]"


def main(src, dst):
    out, hidden, first_user_seen, step = [], set(), False, 0
    for line in open(src, encoding="utf-8"):
        try:
            rec = json.loads(line)
        except ValueError:
            continue
        typ = rec.get("type")
        msg = rec.get("message") or {}
        content = msg.get("content")
        if typ == "user" and isinstance(content, str):
            if not first_user_seen:
                first_user_seen = True
            continue
        if typ == "assistant" and isinstance(content, list):
            for block in content:
                if block.get("type") == "text" and block.get("text", "").strip():
                    out.append("**Agent says:**\n\n" + LIB.sub("[library path]", block["text"]) + "\n")
                elif block.get("type") == "tool_use":
                    raw = json.dumps(block.get("input", {}), ensure_ascii=False)
                    final = "andback" in (block.get("name") or "")
                    if LIB.search(raw) and not final:
                        hidden.add(block.get("id"))
                        continue
                    step += 1
                    if "andback" in (block.get("name") or ""):
                        out.append("**Final message to the person:**\n\n" + LIB.sub("[library path]", json.dumps(block.get("input", {}), ensure_ascii=False, indent=1).replace("\\n", "\n")) + "\n")
                        continue
                    out.append(f"**Step {step}: tool `{block.get('name')}`**\n\n```\n{clip(raw, MAX_IN)}\n```\n")
        elif typ == "user" and isinstance(content, list):
            for block in content:
                if block.get("type") != "tool_result" or block.get("tool_use_id") in hidden:
                    continue
                body = block.get("content")
                if isinstance(body, list):
                    body = "\n".join(b.get("text", "") for b in body if isinstance(b, dict))
                out.append(f"Result:\n\n```\n{clip(body or '', MAX_OUT)}\n```\n")
    open(dst, "w", encoding="utf-8").write("# Run trace\n\n" + "\n".join(out))
    print(f"{dst}: {step} visible steps, {len(hidden)} hidden")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
