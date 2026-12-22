# Eval kit: with/without runs of a skill, graded blind

Small scripts behind the `evals/RESULTS.md` files. The procedure itself is in `skills/write-skill/references/eval-procedure.md`; this folder only automates its mechanical parts. Verified 2026-12-21.

1. **Scaffold.** `EVAL_RUNS=<scratch folder> python3 prep.py <skill>` creates, for each case of the skill, two run folders `A` and `B` with the fixtures placed, assigns the with-skill and baseline arms to them at random, and writes one prompt file per run. The mapping goes to `map-<skill>.tsv` in the scratch folder.
2. **Run.** Start one fresh agent per prompt file, all at once, each told only: read this file and carry out what it says. Note each agent's id in `agents.tsv` (skill, case, label, id).
3. **Extract.** `traces.sh <skill>` turns each transcript into `trace.md`: the first message is dropped, steps that touch this repository's skill library or the prompt files are removed (a fixture's own `skills/` folder stays visible, and the final message is never removed), long outputs are clipped.
4. **Grade.** One fresh agent per case gets `grader-brief.md`, the case folder and the runs folder. It sees A and B, not the mapping.
5. **Record.** Decode with the mapping, write the round into the skill's `evals/RESULTS.md`, including what was not tested.

Known limits, to state in every record: the with-skill arm is told to read the skill, so triggering from the description is not measured; the trace hides file reads but not what the agent says about its method, so blindness is partial; one run per arm is a signal, not a rate. The with-skill arm can see the skill library: the run prompt forbids listing or opening any `evals` folder there, after one run listed the assertion file names of its own case. The run prompt also forbids publishing, uploading or sending anything outside the machine, after one run published its page to an outside service and another left a web server listening on the local network: after a batch, check for processes the runs left behind and stop them. A run in which the runner refuses commands (for example a permission layer reacting to fixture text) is invalid in both arms and is not scored.
