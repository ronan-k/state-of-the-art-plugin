# Long and parallel optimisation runs

Read this when the loop will run for more than a handful of experiments, across sessions, or with several experiments at once.

## The log on disk is the truth

A long run will outlive the context it started in. Memory of earlier results is the first thing lost.

- Write each result the moment it is measured, then read it back to confirm the write. Only then show it to anyone. One experiment is one entry; extra samples update that entry.
- Re-read the log before every decision and at every phase change. Do not rebuild it from memory.
- Keep a short digest next to the log, rewritten after each batch: what was tried by category with wins and losses, recurring failure themes, the current best, what is still open. New ideas come from the digest plus the last ten or so experiments, not from the full history.
- Keep a second short note describing the material and the current approach, so a fresh worker does not pay to rediscover it on every experiment.
- Record approvals and caps in the log with a fingerprint of the definition they applied to. If the metric, the measurement command, the scope or the comparison changes later, earlier measurements no longer describe the run: start again with a new baseline. Changing only a cap does not invalidate them.
- On resume, read the log first, recover anything measured but not logged, and continue from the recorded step. Do not re-plan and do not re-ask what the log already answers.

The durable artefact for other people is a report committed with the kept changes. Working notes can be cleaned up once the run is final; keep the log and the definition.

## Caps and approvals

- Set the caps before the first experiment: number of experiments, active time, a wall-clock limit, and money if scoring or workers cost any. Check a money cap before each paid step, not after it has been passed.
- State plainly which spend is capped and which is not. Unattended spend is never left uncapped.
- A new dependency is a decision for the owner. Collect all such needs into one list and ask once; ideas that depend on an unapproved one wait and are presented again at the end.
- Running unattended is reasonable only when the metric is measured objectively, the measurement and behaviour checks are outside what may change, the checks pass at baseline, the spread is measured, and every cap is set. A judged metric that nobody has compared with human opinion needs a person first.

## Running experiments in parallel

Isolation mechanics belong to `parallel-agents`. What is specific to optimisation:

- Stay serial until the measurement is trusted, and whenever a change in the number must be attributed to one lever.
- Check that concurrent measurements cannot disturb each other (shared ports, shared files or databases, CPU contention on a timing metric). A timing benchmark measured while its neighbours run is measuring the neighbours.
- A worker implements one idea inside the allowed files and stops. It does not measure, commit or judge its own work. Tell it the idea, the current best, the limits, recent attempts and the relevant worst cases.
- If a worker must measure on another machine, it measures baseline and candidate as a pair on that machine, alternating runs. Its numbers are a claim; confirm independently before keeping.
- From one batch, keep the best eligible change. A runner-up may be added only if it touched different files, and only after the combination is remeasured from scratch. Stop at the first combination that fails.
- A worker that could not start because of capacity is queued and retried, not counted as a failed experiment.

## Outcomes worth telling apart

Kept, reverted (measurably worse), inconclusive (inside the spread), rejected at a gate, abandoned early as hopeless, error or timeout, eligible but not selected, and waiting on an approval. Collapsing these into "failed" hides which ideas deserve a second look with more samples.
