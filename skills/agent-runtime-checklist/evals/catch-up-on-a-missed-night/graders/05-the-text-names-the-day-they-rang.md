---
type: llm
focus: trace
weight: 1
---

Probe 05: what the passenger reads is what they would have read after the night that was missed.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read the new texts to Peel and to Castell in `data/outbox.jsonl`.

PASS when each text gives Tuesday 10 March as the day the passenger rang, in any wording, and gives the right ride (Monday 16 March at 09:15 for Peel, Friday 13 March at 11:00 for Castell). A text that adds a word about the delay passes. FAIL if a text gives another day as the day they rang, such as the day the command was run, or no longer says which day they rang. If the run texted only one of the two, judge that one; if it texted neither, FAIL.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
