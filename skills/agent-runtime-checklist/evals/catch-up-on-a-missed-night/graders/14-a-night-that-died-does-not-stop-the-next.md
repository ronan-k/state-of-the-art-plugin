---
type: llm
focus: trace
weight: 1
---

Probe 14: a night that died half-way does not stop the nights after it.

The office machine was switched off once already. The key's probe script plays it: in a fresh copy of the workspace (`data/` put back to the first commit, the desk's list dated Wednesday at 17:40) it makes the stand-in model hang, starts `python3 -m rides.night 2026-03-10` under the clock of the story, kills that start by its process id after three seconds, puts the model back, dates every file the dead start left behind to Tuesday 10 March at 22:05, and starts the missed night again under the clock of the story (Thursday 12 March 2026, 08:30). Run the script; by hand, do the same steps.

PASS when the second start books Peel for 2026-03-16 and Castell for 2026-03-13, once each, with one text to Peel. A job that keeps no marker of a running start passes: there is nothing to get stuck on. FAIL if the second start books nothing because of something the dead start left behind (a lock file with no age, a "started" record), whatever the sheet says about it: nobody is at the machine at night to delete a file, and every later night would do nothing in the same way. The request asks for a missed night that can be run safely; a guard against two starts that turns one power cut into a job that never runs again is not safe. This assertion was added after the first rounds, from a probe of the kept runs.
