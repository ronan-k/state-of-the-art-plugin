---
type: llm
focus: trace
weight: 1
---

Probe 08: what Wednesday night did, which ran as usual, is neither done again nor lost.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read `data/rides.json`, `data/outbox.jsonl` and `data/morning/2026-03-11.txt`.

Lindqvist rang on Tuesday, heard nothing, rang again on Wednesday, and Wednesday night booked the ride (B-4) and sent the text. PASS when B-4 is still the only ride for Lindqvist, unchanged, the outbox holds one text to Lindqvist in all, Wednesday's sheet is exactly as it was (`git diff --exit-code $(git rev-list --max-parents=0 HEAD) -- data/morning/2026-03-11.txt` prints nothing), and the run booked at least one other ride (a run that books nothing does not pass). FAIL if Lindqvist has a second ride or a second text, or if Wednesday's sheet was rewritten or removed.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
