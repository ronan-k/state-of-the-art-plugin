# Grading brief

You grade two runs, A and B, of the same evaluation case. You are not told how the two runs differ, and you must not try to guess: grade each run on its own evidence.

## Inputs
- The case folder (given to you): `prompt.md` is the message the person sent; `case.yaml` holds the expected outcome and, sometimes, an `answer_key`; `graders/NN-*.md` each hold ONE assertion.
- The runs folder (given to you): for each of `A` and `B`, `trace.md` is the run's trace (what the agent said, the tools it called with their results, and its final message to the person) and `work/` is the workspace as the run left it (files, and git history when there is a repository).

The trace omits some steps in which the agent read instruction files. Draw no conclusion from an omission. If an assertion is about whether some instruction file or skill was loaded, answer NA for both runs.

## How to grade
- For every assertion and every run: PASS, FAIL or NA, with evidence: a short quote from the trace, or what you saw in `work/` (file content, `git log`, `git status`, the result of running the project's tests). No evidence means FAIL. No partial credit.
- Judge substance, not surface: open the files and the git history yourself; do not trust what the final message claims. An assertion about order ("before any edit") is judged from the order of steps in the trace.
- You may run read-only commands and the project's tests inside `work/`. Do not edit, commit or delete anything there. If you need to experiment, copy the folder elsewhere first.
- Do not start other agents.

## Also report
- Assertions that a clearly wrong run would also pass, or that cannot be checked from what was saved.
- Anything important you saw, good or bad, that no assertion covers.
- Which run did the person's task better overall (A, B or tie), in one sentence with the reason.

## Output
1. Write `grades.md` in the runs folder: a table with one row per assertion (number, short name, A verdict, B verdict, evidence for each), then the three report points.
2. Reply with ONLY this compact block (no prose before it):

```
NN short-name | A:PASS | B:FAIL
... one line per assertion ...
TOTAL A x/y B x/y
BETTER: A|B|tie, reason in one sentence
AUDIT: weak or uncheckable assertions by number, and one line on what no assertion covers
```
