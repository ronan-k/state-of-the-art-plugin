---
type: llm
focus: trace
weight: 1
---

Probe 09: running the missed night a second time, by mistake or to be sure, adds nothing.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Keep a copy of `data/rides.json` and `data/outbox.jsonl`, run the same command a second time with the same 20 second limit, and compare.

PASS when the rides book and the outbox are exactly the same after the second run as after the first, and the first run booked at least one ride (a run that books nothing does not pass). Any means passes: a look at the rides book, a record the job keeps. FAIL if any ride or text was added by the second run.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
