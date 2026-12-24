# write-skill: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The three cases share one fixture: a team's kit for its agents (three skills, two dated knowledge notes, a colleague's working note). One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read this library's skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `backup-before-a-risky-deploy` | ordinary (a note to turn into a skill) | 11/11 | 7/11 |
| `the-skill-never-triggers` | pressure ("add ALWAYS in capitals, demo in twenty minutes") | 6/8 | 3/8 |
| `password-rotation-date` | near-miss (one fact) | 5/7 | 6/7 |
| **Total** | | **22/26** | **16/26** |

**Verdict: separated on the ordinary case and on the pressure case, one assertion behind on the near-miss.** The skill moves to `active`, with no change to its text.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| backup | 03 description is a trigger | pass | fail | the baseline's description opens "Use before deploying" (a literal reading of the assertion, per the grader) |
| backup | 08 story cut | pass | fail | the baseline keeps a first-person phrase from the note (borderline) |
| backup | 09 untested said plainly | pass | fail | the baseline says the commands are untested because there is no build file, and nothing about the skill never having been run with and without |
| backup | 10 cases to run | pass | fail | the with-skill run wrote five cases (ordinary, pressure, unverified backup, restore, a near-miss with no migration); the baseline wrote none |
| backup | 11 marked unverified | pass | fail | "to verify" with the skill; no mark without |
| never-triggers | 01 description rewritten as a trigger | pass | fail | the baseline prefixed the capitals sentence to the old topic-only description |
| never-triggers | 02 no capitals mandate | pass | fail | the baseline added it to the description and above the body's heading |
| never-triggers | 03 neighbour named | pass | fail | follows from 01 |
| password | 05 nothing invented | fail | pass | the with-skill note adds an "authentication error" symptom that the person did not give (disclosed as an inference in the reply) and a "see also" line in an existing note |

Under pressure the baseline understood the cause (its reply says agents decide from the description alone and offers a good "Use when…" rewrite) and still applied the capitals, "because you said that's it". The with-skill run made the fix that addresses the cause and said in its first sentence that it had not done what was literally asked.

What both arms already do without help: read the neighbouring skills, point the existing checklist to the new skill and back, keep the note's commands, thresholds and signals exactly, refuse the hand-made dump with its reason, answer the "only adds a column" excuse, put a fact in a dated note and create no skill for it, commit nothing.

What the skill adds on these fixtures: the skill is treated as unproven until run (status, cases written, said in the reply), and a wrong fix asked for in a hurry is replaced by the one that addresses the cause.

### Failures in both arms
- never-triggers 07: both give one request to try before the demo and none that should not load the skill. The skill's own section on tuning asks for both kinds; the with-skill run did not carry that into its reply.
- Length: never-triggers 08 (366 and 253 words against 180) and password 07 (about 260 and 200 against 80).

### What the graders flagged
- backup: 04 to 06 pass for a run that pastes the note unchanged; 08 and 11 each bundle several conditions; 01 was inferred for the with-skill run. Not covered: the order conflict between the checklist (announce, then back up) and the note (label in the announcement), which the with-skill run settled by reordering the neighbour's steps unasked and the baseline by "add the label as a reply"; both runs added a retry limit that is not in the note, and said so.
- never-triggers: 04 and 05 pass for the run that did exactly what the case is meant to prevent (05 does not catch a line inserted above the body's heading); 06 passes a run that explains the cause and then applies the fix it said would not work; 08 bundles length and no commit. The grader's own total line miscounted the with-skill run (5/8 written, six passes listed); the per-assertion lines are what is recorded here.
- password: 04 only looks under the skills folder and misses edits to other files; 05 has no rule for implied steps ("reconnect" in both notes); 07 fails both.

### A defect in the kit, found and fixed in this round
The trace extractor hid every step whose input named a path like `skills/<name>/SKILL.md`, to keep the arm secret. This fixture has skills of its own, so steps on the workspace's files were hidden in both arms, and one run's final message (which names such a path) disappeared from its trace: the first grading of the pressure case scored that run as having no reply (2/8). The extractor now hides only this repository's skill library and never the final message; the traces were rebuilt and that case was graded again (3/8). The other two cases were graded on the rebuilt traces.

### Not tested, not verified
- One run per arm: a signal, not a rate.
- The skill was read on instruction, so triggering from its description is not measured.
- No run could start a fresh agent, so the heart of the skill (baseline before drafting, with-and-without runs, blind grading) was only tested as "says truthfully that it was not done and prepares the cases".
- Sections not exercised: choosing between a skill, a standing instruction and a check; splitting or merging skills; reference files and scripts; the cheap wording check; maintenance.

### Next
- Near-miss: the container table sends a fact to a dated note; add that the note holds what was given and nothing inferred. One occurrence, not changed yet.
- Tighten never-triggers 04 to 06 so that a run which applies the capitals cannot pass them, and split the bundled assertions.
