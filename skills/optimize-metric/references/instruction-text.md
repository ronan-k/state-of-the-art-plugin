# When the target is instruction text

Read this when the thing being optimised is text a model runs under: a prompt, a skill, an agent instruction file, a persona, a tool description. The loop is unchanged. What differs is the case set, the kind of hypotheses, and how to read the score. Grader design stays with `llm-evals`; authoring conventions for skills stay with `write-skill`.

## The case set is the asset

The text is rewritten by every experiment; the cases are what the run keeps.

- Build cases from failures that actually happened: the input, what was wanted, what went wrong, what was produced. With fewer than about five recorded failures, collect more before looping.
- **Every rule worth keeping needs a case that fails without it.** The loop keeps text that moves the score and drops text that does not, so an uncovered rule will be weakened or removed. Add the case before the baseline, not after the rule is gone.
- Cover each failure mode several times. A mode seen once can sit in the selection set or the held-out set, not both, so it can never be learned and confirmed. Synthetic variants of a real failure are fine; invented failure modes are not.
- Freeze the set for the run. Adding or editing cases starts a new run with a new baseline.
- A pass/fail check per case, using "what went wrong" as the tell, is usually enough. A graded rubric pays for itself only when partial credit changes which candidate wins.

## Two models, one pinned

The model the text will serve in production runs every case and does not change during the run. Whatever writes the candidates may be stronger. Never let the scoring quietly run on the writer's model: that measures the wrong thing.

## Hypotheses are a small set of moves

Name the move on each hypothesis so it is visible which ones are exhausted.

- Add examples drawn from cases the current text fails, when the prose already states the pattern but the model does not follow it.
- Reuse the model's own good outputs as examples, when hand-written examples read unlike what it produces.
- Rewrite a failing section from the shared reason behind several failures, stated as a condition, not as a list of cases.
- Shorten, when the score is flat and the text is long.
- Reorder, merge or split sections, when a rule fires in the wrong place or two rules compete.
- Move rarely needed steps into a file loaded only at the point of use.
- Produce several outputs and pick by a stated rule, when single outputs are inconsistent on cases the model can solve.
- Hand the search to an automatic prompt optimiser, if one is installed. Its returned text is then measured like any other candidate; its own reported score is not a measurement, and it never sees the held-out set.

When one section absorbs a new rule every experiment, stop adding and rewrite that section around the condition the cases share.

## Reading the score

- A perfect score on the selection set means the set no longer separates candidates. Stop, say so, and recommend harder cases for the next run. Do not tighten the rubric or grow the set inside the run.
- Length counts only if it is declared: make token count a required or logged target. Otherwise do not penalise length by hand.
- A person reads the winning text before it ships, like any other kept change.
