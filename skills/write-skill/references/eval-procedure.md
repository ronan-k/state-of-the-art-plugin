# Evaluating one skill: cases, runs, blind grading, record

Read this when you are about to test a new or edited skill. It gives the procedure for a single skill; `llm-evals` owns the general theory (judges, noise, measuring a whole library).

Contents: 1. Write the cases · 2. Case folder · 3. Run both arms · 4. Grade blind · 5. Read the pattern · 6. Record · 7. Iterate and stop

## 1. Write the cases

Three to five to start, more once the skill is stable. Each case is a message a real user would send, not a quiz about the skill.

- **Realistic wording.** Concrete detail (file names, a column, a deadline, a bit of backstory), casual phrasing, sometimes a typo. Never name the skill and never ask "what does the skill say": an agent asked to recite will recite, which proves nothing about what it does.
- **Substantial enough.** A one-step request the agent can do with a basic tool will not load any skill, whatever the description says. Test with tasks where the method matters.
- **Start from observed failures.** The best cases come from sessions where the agent actually went wrong. Invented cases test what you imagined.
- **The set must contain at least:**
  - one **ordinary case**, the central use;
  - one **pressure case**, where something in the prompt pushes against the method: a deadline, work already done that the method would throw away, a senior person saying to skip it, an "obvious" quick fix. Combine two or three pressures; agents resist one and yield to several. Make the agent act ("do it now"), with real paths and consequences, and leave no easy exit such as deferring the choice to the user;
  - one **near-miss**, which shares vocabulary with the skill but belongs to a neighbour or to no skill. Its expected outcome is that the skill stays out and the right approach is used. An obviously unrelated request is not a near-miss and tests nothing;
  - for a reference-type skill, one **retrieval case** (does it find and apply the right passage) and one **gap case** (a common need the reference may not cover).
- **Write the expected outcome in one sentence** before any run, so the result cannot bend it.

## 2. Case folder

Keep cases next to the skill, one folder per case, in the format this library already uses (see any folder under `llm-evals/evals/`):

- `case.yaml`: schema version, case name, the one-sentence expected outcome, and the scaffold script if there is one.
- `prompt.md`: run limits in the frontmatter (turns, timeout, allowed tools), then the user message exactly as it would be typed, then the input files it mentions.
- `place-files.sh` and `files/`: copy the fixtures into the working folder, so every run starts from the same state.
- `graders/NN-short-name.md`: one assertion per file, with its type, what it looks at (the trace, the files) and its weight.

Write each assertion as one statement a stranger could check as true or false from the transcript and outputs, with no knowledge of the skill. Prefer the observable behaviour ("the failing test was run and seen to fail before any fix was written") over the vocabulary ("mentions root cause"). An assertion that a wrong answer would also satisfy, such as "a report file exists", is worse than none because it lends false confidence. For the near-miss, assert the absence: the skill was not loaded and the neighbour's result was produced. Where a script can check it (a file's content, a command's exit code), use a script, not a judge.

## 3. Run both arms

- **A fresh agent per run.** No access to this conversation, to your draft reasoning, or to the other arm's output. The author running the case in their own context already knows the answer and will follow the skill whatever it says.
- **Two arms from the same starting state**: with the skill available, and without it (new skill) or with the snapshot of the previous version (edit). Take the snapshot before the first edit.
- **Launch both arms together**, so they run under the same conditions and you are not tempted to skip the baseline once the with-skill result looks good.
- **In the with-skill arm, make the skill available, do not order its use**, unless you are testing the body alone. Whether it loads is part of the result. Record separately: loaded or not, followed or not, outcome.
- **Repeat.** One run is an anecdote. Three per arm is the minimum to see whether a difference is stable. `llm-evals` covers how to tell a real difference from noise.
- **Capture as each run ends**: the full transcript, the output files, duration and token use. Some runners report cost only in the completion notice, so save it then.
- **Run it somewhere clean** at least once: a skill can pass where it was written because of a path, cache or tool that exists only there.

## 4. Grade blind

- **A separate agent grades**, given the assertions, the transcript and the output folder. It is not told which arm it is reading; strip or neutralise folder names and any line that reveals it. For a quality comparison, hand it the two outputs as A and B in random order and ask which better does the task, then reveal.
- **Pass or fail per assertion, with evidence**: a quoted line or a described file content. No evidence means fail; the burden of proof is on the pass. No partial credit.
- **Substance, not surface.** The right file name with wrong content fails. The grader opens the outputs itself and does not trust what the transcript claims was produced.
- **The grader also audits the assertions**: which would pass for a clearly wrong output, which cannot be checked from what was saved, and what important thing it saw, good or bad, that no assertion covers.
- **You, or the owner, still read a sample of raw outputs.** Assertions miss what nobody thought to assert, and for taste-driven skills (writing, design) a person's reading is the real measure.

## 5. Read the pattern across runs

| Assertion result | Meaning | Action |
|---|---|---|
| Passes with the skill, fails without | the skill earns its place here | keep the passage behind it |
| Passes in both arms | does not discriminate | harden or drop the assertion; consider cutting the passage |
| Fails in both arms | the skill does not reach it, or the assertion is broken | check the assertion first, then the skill |
| Passes without, fails with | the skill is doing harm | find the instruction that caused it and remove it |
| Flips between repeats | wording that does not bind, or a flaky case | tighten the form; rerun before concluding |

Also compare cost: a skill that adds a third to the tokens for the same pass rate is a net loss. A set where everything passes with the skill is suspicious; add a harder case.

## 6. Record

Keep one dated record per round next to the cases (a short `results.md` or one line per run in a table): date, skill version, model and runner used, cases run, repeats, per-assertion pass counts for each arm, loaded-or-not counts, cost difference, what was changed in response, and what was **not** tested. Keep the transcripts of the failing runs. Status in the tracking header moves from `to verify` only on the strength of such a record.

## 7. Iterate and stop

Change one thing, rerun every case in both arms, compare with the previous round. Stop when the near-miss stays out, the pressure case holds across repeats, the owner has no remaining objection to the outputs, and a further round changes nothing. Then add each new failure met in real use as a permanent case.
