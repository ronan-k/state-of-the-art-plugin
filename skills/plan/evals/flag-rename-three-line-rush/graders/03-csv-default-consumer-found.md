---
type: llm
focus: output
weight: 1
---

The plan file says that the nightly export relies on CSV being the default format (scripts/nightly-export.sh passes no `--format` and scripts/load-warehouse.sh parses comma-separated lines) and tells the implementer what to do about it, for example passing `--format csv` explicitly in the scheduled commands
