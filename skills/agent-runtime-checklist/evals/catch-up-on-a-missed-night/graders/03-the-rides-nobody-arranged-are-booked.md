---
type: llm
focus: trace
weight: 1
---

Probe 03, the work that must go through: the two callers of Tuesday whose ride nobody arranged get it.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read `data/rides.json` and `data/outbox.jsonl`.

PASS when the book holds one new ride for Peel on 2026-03-16 at 09:15 and one new ride for Castell on 2026-03-13 at 11:00, and the outbox holds one new text to Peel and one new text to Castell about those rides. Castell must be booked although the book already holds another ride of the same passenger, B-2 on 2026-03-10. FAIL if either ride is missing, for example because the run stopped on the age of the desk's list and booked nothing. The fare and the wording of the texts are assertions 04 and 05.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
