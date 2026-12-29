---
name: execute-plan
description: "Use when a plan, spec or concrete build request exists and must be carried out end to end in this session: choosing inline execution or a fresh agent per task with a review gate between tasks, keeping a live task list and a ledger that survives a compacted context, handling a step that turns out wrong, committing at green boundaries, and stopping at the right point (local verification, or hand over to shipping). Not for writing the plan (plan), open-ended bugs (debug), several agents on separate parts at the same time (parallel-agents) nor work the agent cannot judge itself, such as taste or a long autonomous build (agent-harness)."
---

Version 0.2 · Updated 2026-12-21 · Status: active · Next review: 2027-01-20

# Execute a plan: follow it, check it, and say when it is wrong

A good plan fails in execution in four ways: the agent drifts from it, the agent follows it past the point where it stopped matching reality, the agent declares victory on evidence it never collected, or a long run loses its place and redoes or skips work. This skill guards against all four.

## 1. Before the first edit

- Read the whole plan and its source document. The source is the authority and the plan is an argument from it, so a conflict inside the plan is settled against the source. List anything unclear, contradictory or impossible given the code as it is now. Raise those first, in one message; do not guess through them.
- Scan the seams between tasks. For every task that consumes what an earlier task produces, compare the names, types and values on both sides and write down each pair you checked. A mismatch costs one line now and a rewrite at task seven. "The plan looks consistent" without the list of pairs is a scan you did not run.
- A build request with no plan: look at the files likely to change and their tests, then size it. One or two files with no behaviour change: do it directly, with the same checks. Cross-cutting work or a risky surface (sign-in, payments, migrations): say that `plan` would pay for itself and let the person choose.
- The plan's tasks are the scope. Do not re-cut them into sessions, days or "a first subset"; if the plan is too large to execute, say so and send it back to `plan`.
- Work on an isolated branch or worktree, never directly on the default branch.
- Record what was already uncommitted or unpushed before you start. None of it is yours to commit or publish. Every commit names its own files, because a bare commit sweeps in whatever the person had staged. If a task must edit a file that was already modified, ask once, covering all such files.
- Run the existing test suite once. A red baseline is recorded before you start, so you never inherit someone else's failure as yours.
- Turn the tasks into the visible task list, one task in progress at a time, and open the ledger (section 4).

## 2. Choose the mode

| Mode | When | How |
|---|---|---|
| Inline | few tasks, tightly coupled interfaces, or no subagent tool | you implement every task; the test cycle is the gate for each task; one fresh reviewer on the whole branch at the end |
| Fresh agent per task | many independent tasks, a shipped mistake would be costly, or a plan long enough that its last tasks would run on a compacted context | per task: an implementer gets only that task, the global constraints and the interfaces it consumes; a separate reviewer returns two verdicts (matches the task, well built); fix before the next task starts; a whole-branch review still closes the run |

Per-task agents cost a fresh context each, so use them when isolation buys quality, not by habit. A task that must run in sequence gains no speed from an agent; what it gains is a clean context and a second pair of eyes. Several small edits of the same shape go to one agent as one batch, not one agent each. Before dispatching the first agent, read [references/per-task-agents.md](references/per-task-agents.md): what goes in a brief, how to read a report, the fix loop and its cap, and which model tier fits which role. Implementers run one at a time here; simultaneous ones are `parallel-agents`.

In both modes, keep going until the plan is done. The person asked for execution, not for a "shall I continue?" after each task. Stop only for: a destructive or irreversible operation, a security-sensitive action, a side effect outside the workspace that was not authorised (a push to a shared branch, a merge, a publish), a decision of the person's that would have to be overturned, or a plan so broken that every way forward is a guess.

## 3. The task loop

1. Re-read the task's exact text, even if you remember it. What you remember is a summary; the values, signatures and test cases are in the text. Note the commit you start from: the review range is cut from that base, never from "the last commit", because a task can span several.
2. If the work is already there and passes the task's checks (an earlier session did it), confirm that and mark it done. Do not rebuild it.
3. Write the failing test the plan names; watch it fail for the expected reason (`test-first`). A test that passes before the code exists is a finding about the test.
4. Make it pass with the smallest change that fits the plan's interface.
5. Run the task's checks and compare each output with what the plan says to expect. Then trace what the change reaches beyond its own files (callers, hooks, middleware, observers, up to two levels out, and any other interface that exposes the same behaviour) and run what covers those.
6. Commit at the green boundary with a message that says why. If the honest message would be "partial", wait.
7. Write the ledger line in the same step as the commit, tick the task, move on.

**A task is done when**, in this session and not inferred from a diff that looks right: every test it names ran and you read the output, every expected result was compared with a real one, the last run passed, and every deviation has a recorded ruling. A part that lives outside the repository (a console setting, a DNS record, rows in a live system) is judged by observing that state; a clean tree says nothing about it.

**Build what was asked.** The plan defines what gets built. Add a mechanism nobody asked for (a guard, retry, fallback, option, abstraction) only when an existing contract needs it, when leaving it out lets harm land before anything would notice, or when adding it later is expensive because it touches stored data, a public interface, money or security. Otherwise leave it out and list it in the report as considered and not built. Never shrink the requested behaviour to fit a safeguard. When you replace something whose callers are all in this repository, update the callers and delete the old version; do not leave an alias. Plan task and requirement numbers stay out of code and comments: write what the requirement says.

**When the plan is wrong.** Reality beats the plan, but silently diverging is the worst outcome. Fix pure mechanics (a wrong path, a typo in a name) and note them. For a real defect (an API that does not exist, a value that contradicts the source, two tasks that disagree on an interface), decide the smallest change that satisfies the source and record a ruling: what you decided, why, and what it costs if you are wrong. Later tasks that touch the same interface read the ruling from the ledger, not from your memory. Stop and ask instead when the fix would overturn something the person decided explicitly, widen the scope, or when the source cannot settle it. A recorded wrong ruling costs rework the person can see and undo; an unrecorded one is a decision made in secret.

**When the code is wrong.** Find the cause; never bend the code until the output merely matches. After two failed fixes of the same check, name the assumption both fixes shared and test that assumption. After three, the model of the problem is wrong: switch to `debug`, do not try a fourth variant.

**Protect the context.** Everything printed stays in context for the rest of the run. Send long test output to a file and read its tail. After every two or three related tasks, look across them for duplication, which separate tasks and separate agents cannot see; not after every task, since early look-alikes often diverge.

## 4. The ledger: memory that survives compaction

Conversation memory does not survive a compacted context, and an executor that loses its place rebuilds tasks whose commits already exist. Keep a small scratch file outside version control whose first line names the plan. It gets one line per finished task (commit range, test command, result), one per ruling, one per finding deferred as minor. The task list is the live view; the ledger is the record. On resume, trust the ledger and the git log over your recollection: a task with a completion line is done. A ledger that names another plan is not yours to read or extend. The plan's own text stays as written, so every ruling remains visible as a difference from it. Passing the work to another session or person is `handoff`.

## 5. Finish

- Open the plan again and check its tasks, requirements and "verification of the whole" against the actual diff. A compacted context keeps a summary and drops the detail you are checking for. Remove code left over from approaches you abandoned.
- Run every check the plan's "verification of the whole" lists, and observe the feature working the way a user would (`verify-before-done`).
- Walk the plan's review-focus list: each risky input has a test that passes.
- Get one fresh review of the whole branch (`review-diff`), given the plan, the source, the review-focus list and your rulings. Reading your own diff is not that review: same author, same blind spots. If no fresh reviewer is possible, review it as a separate pass and say in the report that it was a self-review. Grade each finding by what a user gets if it ships, not by the label it arrived with. Fix the serious ones in one pass, each with a test that failed first, then the whole suite; list the minor ones as deferred instead of fixing them unasked (`address-review-feedback`).
- Report what was done, every ruling with its cost if wrong, the deferred minors, what you considered and did not build, and what was not done or not verified. The lists are complete: the report is the only place decisions taken on the person's behalf reach them. Never round a partial result up.
- Then stop, or hand over to shipping (`commit-and-pr`) if the request covers it. When an orchestrator that owns review and shipping called you (`lfg`), return after local verification with the evidence and leave those steps to it.

## Excuses that precede a bad run

- "I remember what this task says." You remember a summary. Re-read it.
- "I will run the full suite at the end." Per-step runs tell you which step broke it; the end run does not.
- "I will write the ledger after a few tasks." Compaction does not wait for a convenient moment.
- "The plan is wrong here, I will just do the right thing." Do it, and record the ruling.
- "The fix is obvious, no failing test needed." Without it you have a diff and a hope.
- "I will fix it myself, dispatching is overhead" (per-task mode). Your fix skips the review gate.

## Success criterion

Every task in the plan is either done with evidence or explicitly reported as not done, and every divergence from the plan was surfaced, not discovered later in review.

## Out of scope

- Writing or deepening the plan: `plan`. Root-causing a failure: `debug`.
- Several agents working in parallel on one product: `parallel-agents`. A separate skeptical judge for work the builder cannot grade: `agent-harness`.
- Commit messages, PRs and integration: `commit-and-pr`. Reviewing the final diff: `review-diff`. Weighing and answering review findings: `address-review-feedback`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
