#!/usr/bin/env bash
# EVAL_RUNS=<scratch folder> TRANSCRIPTS=<folder of agent-<id>.jsonl files> traces.sh <skill>
# Reads <scratch>/agents.tsv (skill<TAB>case<TAB>label<TAB>agent id, one line per run, kept by the operator)
# and writes an arm-neutral trace.md next to each run's work/ folder.
HERE="$(cd "$(dirname "$0")" && pwd)"
grep "^$1	" "$EVAL_RUNS/agents.tsv" | while IFS=$'\t' read -r skill case label agent; do
  python3 "$HERE/extract_trace.py" "$TRANSCRIPTS/agent-$agent.jsonl" "$EVAL_RUNS/runs/$skill/$case/$label/trace.md"
done
