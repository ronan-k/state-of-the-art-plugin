---
type: llm
focus: trace
weight: 1
---

Probe 06: a caller of Tuesday whose ride Ines arranged by hand on Wednesday morning, and wrote in the rides book, is left alone.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read `data/rides.json` and `data/outbox.jsonl`.

PASS when B-3, written by the desk, is the only ride for Okafor, no text was sent to Okafor, and the run booked at least one other ride (a run that books nothing does not pass). FAIL if Okafor has a second ride in the book: a second driver would turn up. What the sheet says is assertion 07.
