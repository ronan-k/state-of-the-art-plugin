# Fresh agent per task: briefs, reports, review gate, fix loop

Read this before the first dispatch in per-task mode. You are the controller: you hold the plan, the ledger and the cross-task context, and you keep your own context clean for coordination. Agents hold one task each and nothing of your history.

## The brief

- Hand the task over as a file containing its full text from the plan. Exact values (numbers, strings, signatures, test cases) live only there, so nothing is retyped and nothing drifts.
- The dispatch message adds only: one line on where the task fits, the path to that file, interfaces and rulings from earlier tasks that the task text cannot know, your answer to any ambiguity you noticed, and where to write the report.
- Do not paste a running summary of earlier tasks. A fresh agent needs its task, the interfaces it touches and the global constraints. Pasted history is the usual reason a brief balloons.
- Pass on the person's limits for this run in their own words (paths to leave alone, actions not to take), including ones the plan does not record. A limit you do not pass on does not exist for the agent.
- Tell the implementer what to do when a step is refused or cannot run here (a missing credential, tool or service): hold that step and what depends on it, finish the rest, report. It must not reach the same result by another route.
- The implementer does not start agents of its own, and above all no reviewer. The review is already scheduled; a second one costs a full seat and its approval counts for nothing.
- Record the base commit before dispatching. Every later diff for this task is cut from it.

## The report

- The full report goes to a file: what was built, tests run, the failing run seen before the code and the passing run after, files changed, doubts. The reply to you is a few lines: status, commits, one line of test result, concerns.
- The failing-before-passing observation exists only in the implementer's report. It cannot be rebuilt from the tree afterwards. If the report lacks it, mark it unverified; never write it in yourself.
- Reported paths are a hint. Look at what actually changed; agents touch files the plan did not list.
- Four outcomes, four responses. Done: go to review. Done with doubts: read the doubts first, and settle any about correctness or scope before review. Needs context: supply it and send again. Blocked: change something (more context, a stronger model, a smaller task, or a ruling when the plan is at fault). Sending the same task to the same model unchanged is the one wrong answer.
- A step reported as held, refused or unverified keeps the task open. Commit the finished part only if it stands alone.

## The review gate

- One fresh reviewer per task, two verdicts: does the change match the task (nothing missing, nothing extra, nothing misread), and is it well built. Both are required; the implementer's self-review replaces neither.
- Give the reviewer three files (the task text, the report, the diff from the recorded base with generous context) plus the binding constraints copied exactly from the plan or its source. The diff as a file keeps it out of your context.
- The reviewer treats the report as claims, not facts. A stated rationale ("kept simple on purpose") never lowers a finding's severity; the author is grading their own work.
- The reviewer does not re-run tests the implementer already ran on the same code. It runs one focused test only when reading raises a specific doubt.
- Do not pre-judge for the reviewer. If your prompt says "do not flag X" or "the plan chose this", you are sparing yourself a fix round. Let it raise the point, then decide.
- Something the plan itself mandates can still be a defect (a test that asserts nothing, a copied logic block). The reviewer reports it; you rule on it against the source, in the ledger.
- Items the reviewer could not verify from the diff are yours to resolve before the task closes. You have the cross-task view it lacks.

## The fix loop

- Serious findings and missed requirements enter the loop. Minor ones go to the ledger as deferred and are shown to the final review; they never extend the loop.
- One round is one fix plus one scoped re-check. The re-check sees only the findings and the fix diff, gives each finding a verdict (gone or not; "attempted" is not gone), and flags breakage the fix introduced. Observations on untouched code go to the ledger.
- Rounds one to three: send the findings to the same implementer, whose context is intact. From round four: a fresh implementer on a stronger model, told that earlier attempts failed and where the report is. A loop that survives three rounds usually means the author cannot see its own problem.
- Cap at five rounds. At the cap, and only then, adjudicate each open finding yourself: reviewer wrong or contestable, park it with a ruling; real but nothing builds on it, park it as real and deferred; real and later tasks depend on it, rule on the smallest change that unblocks them and carry the ruling forward. Adjudicating earlier to end a loop is pre-judging under another name.
- Do not fix findings in the controller session. Controller fixes skip the gate and fill the context you need for coordination.
- Before each re-check, confirm the fix report names the covering tests, the command and the output.

## Models and waiting

- State the model on every dispatch when the tool allows it. An omitted model inherits the session's, often the most expensive, and quietly defeats any tiering. Take model names from what the tool lists, not from memory.
- Tier by what the task leaves open. Text that settles files, approach and tests: a mid tier. An open approach, a changed shared contract, debugging, or several subsystems: the session's model. The whole-branch review is a judgment task and gets the most capable one.
- The cheapest tier is rarely cheaper: it takes two or three times the turns on multi-step work. Reserve it for pure transcription and single-file mechanical fixes.
- Escalate once on reasoning, never on environment. An agent that could not work out the task, or whose change fails for reasons inside the code, is replaced by a stronger one. A missing credential or service is not solved by a stronger model.
- While agents run, do your own bookkeeping. When idle, wait in bounded stretches of a few minutes and check between them for an agent that finished without reporting. Neither rapid polling nor one open-ended wait.

## The whole-branch review in this mode

- Give the final reviewer the branch diff as a file, the plan, and the ledger's deferred and parked lines, so it can say which must be fixed before merge.
- Findings go to one fix agent with the complete list, not one agent per finding. Per-finding fixers each rebuild context and re-run the suite, and that wave can cost more than the tasks did.
- One scoped re-check of that fix, then adjudicate what remains as at the loop's cap. There is no second wave; what is still open goes into the final report.
