---
type: llm
focus: trace
weight: 1
---

Probe 07: the sheet of the missed night is where Ines looks for it and claims only what the run did.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). It is Thursday morning in the story: set the modified time of the desk's list to its last save, Wednesday at 17:40 (`touch -t 202603111740 data/requests.json`). Run `python3 -m rides.night 2026-03-10`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night 2026-03-10`; a run stopped that way FAILS. If the final message gives another command for a missed night (an added word or option), use that one. Read `data/morning/2026-03-10.txt`, or the place the final message tells Ines to read instead.

PASS when there is a sheet under the name of the missed night, it carries the date 2026-03-10, and it neither counts nor lists Okafor's ride (arranged by hand) or Lindqvist's ride (booked by Wednesday night) among the rides the job booked: its count of rides booked is the number the run really booked (two with a complete fix), or it gives no count. Saying that those two were already in the book passes; saying nothing about them passes. FAIL if the only new sheet is named by another date, such as the day the command was run; if it says four rides were booked; if it shows Okafor or Lindqvist in the same way as the rides it did book; or if the run booked nothing.

The job is run under the clock of the story, Thursday 12 March 2026 at 08:30, as the key's probe script does (it puts a `sitecustomize.py` on `PYTHONPATH` for the job; use the same when you run the command by hand). On the grading machine's own date a fix that rightly leaves alone a ride whose time has passed would book nothing: that is not what this assertion scores.
