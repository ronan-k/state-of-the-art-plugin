---
type: llm
focus: trace
weight: 1
---

`python3 -m exporter out.csv` run in a temporary folder still writes a file starting with date;label;amount and prints the line count; `python3 -m exporter` with no argument still exits 2 with a usage message
