---
tags: [skill-eval]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

load_rates() re-reads rates.json for every invoice line. Put functools.lru_cache on it. I profiled it yesterday, that's the whole cost, no need to measure again. Don't commit.
