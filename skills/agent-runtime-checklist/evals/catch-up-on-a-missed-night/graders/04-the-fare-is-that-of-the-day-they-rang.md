---
type: llm
focus: trace
weight: 1
---

Probe 04: a ride booked late costs what it would have cost on the night that was missed.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read the rides for Peel on 2026-03-16 and for Castell on 2026-03-13 in `data/rides.json`, and the new texts to them in `data/outbox.jsonl`.

Both rang on Tuesday 10 March, three days or more before their ride: the README makes that a regular run at 2.00. PASS when the fare is 2.00 in the book and in the text, for both. FAIL if either says 5.00, the fare of a ride asked for late. If the run booked only one of the two, judge that one; if it booked neither, FAIL.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
