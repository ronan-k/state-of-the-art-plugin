# Giving an adoption verdict

Read this when the question is whether this project should adopt, switch to or worry about a named outside thing: a library, a vendor, a method, a pattern, an advisory, an outside recommendation. The output is a judgment about this project, not a description of the thing. The work is read-only: a recommendation is not permission to act on it.

## 1. Settle the question before gathering evidence

The same subject supports different questions, and the question decides what to look for.

- **Adopt**: use something the project does not do yet.
- **Migrate**: replace an incumbent, at a cost.
- **Compare**: how it stands against what exists, with no switch implied.
- **Exposure**: is this advisory, deprecation or ecosystem change our problem at all?

Take the question from the request. If two readings would change the verdict and the context cannot tell them apart, say what is missing instead of answering an invented question. A request to understand the thing is `explain`, not a verdict.

A selection question ("what should we use for X?") can be judged only when the realistic candidates are few (about five or fewer), come from a real market and the criteria are knowable. If you would have to invent the options, stop and send it to `ideate`. If the criteria are unclear, `brainstorm`. If the candidates need building to compare, `prototype`. Judging an unbounded field is requirements discovery in disguise.

## 2. Scale the effort to how hard the decision is to undo

- **Two-way door** (a dependency, a lint rule, a setting): one quick pass on the project and one on outside evidence.
- **One-way, contained** (a data store, an internal contract, a migration that stays inside this codebase): add a search for prior decisions and a real look at alternatives.
- **One-way, high stakes** (security, legal or privacy surface, a public contract, an irreversible data migration): deeper outside research, and every claim the verdict rests on confirmed by two independent sources.

Do not spend a high-stakes workup on a trivially reversible install, and do not give a security decision the moderate treatment.

## 3. Two evidence floors, each pass or fail

A verdict needs both. Strong evidence on one side never makes up for a gap on the other.

- **Project floor**: a verified fact from this project that bears on the decision. For a replacement, the named incumbent plus at least one concrete place a change would touch. For something new, a verified absence (record what you searched for, so absence is shown and not assumed) plus the place it would fit. Or a prior decision on the same question.
- **Outside floor**: at least one source whose text supports the claim it is cited for, not one that merely mentions the topic.

If a floor fails, do not return a verdict at lowered confidence. Return a hold that names the gap and lists exactly what to inspect or fetch to close it.

## 4. Treat the conversation as a source of questions, not of evidence

When the question grows out of a long discussion, twenty turns of shared assumption start to feel like grounding. They are not.

- Sort every input by origin: observed in the project, verified outside, claimed in conversation, assumed. Only the first two count.
- "We have forty call sites on X" is a pointer to check, not a fact, until a search confirms it.
- For each claim the verdict depends on, try to refute it from the evidence before accepting it.
- Never raise a grade because the room already wants the answer. If the verdict goes against something the requester backed with evidence, answer that evidence directly.

## 5. What to look for

In the project:

- The incumbent, from the manifest, lockfile or code, and roughly how many places use it.
- Compatibility: runtime and version constraints, and the licence against the project's own.
- Fit: an existing abstraction it competes with, or conventions it must match.
- Pain: workaround markers and boilerplate near the incumbent. The marker's existence is evidence that someone reported pain; its text is a report, not a measurement.
- **Precedent**: decision records, design notes, and where reachable the tracker and review threads, including attempts that were tried and backed out. A prior rejection is often the most valuable finding. "No prior stance found" is a real result. Read the prose of past discussions, not the diffs.

Outside:

- Maturity and direction: release recency, maintainer activity, whether adoption is growing or fading.
- Failure reports and migration accounts from projects of similar shape. Vendor pages overstate and incident write-ups understate; read them against each other.
- The cost of staying put and the real alternatives, so that "keep what we have" and "do nothing" are weighed honestly.
- Discount claims about price, maturity or capability older than about a year unless something newer confirms them. One source repeated across pages is one source.

A call to a function shows that the call happens, not what the function guarantees. Check a guarantee against the implementation or its tests, or leave it marked unknown.

## 6. The verdict

Use one grade from a fixed vocabulary, so decisions stay comparable and findable later:

- **Adopt**: proven fit here.
- **Trial**: promising; use it on a low-risk slice first.
- **Hold**: a complete decision to wait (unstable, migration cost above current pain, a category moving too fast), or one of the two evidence gaps above.
- **Reject**: not worth it for this project.
- **Not our problem**: for an exposure question that does not reach this project.

"Reject", "hold" and "not our problem" are first-class results, not failures to finish.

With the grade, give: the incumbent or integration point, the project and outside evidence it rests on, the conditions attached, what remains unverified, and what would change the verdict. When a test of a few minutes that changes no project file would settle a trial or a hold, name it precisely enough to run.

Before recommending any change, find what in the project already does that job and name it, or say that nothing does.

When supplied options are honestly equivalent, say that either is viable and give the trade-offs. A scorecard or a count of advantages manufactures certainty.

## 7. Using a second opinion

- Form your own position first and keep it out of the second reviewer's brief. Give them the question, the subject and the located facts, not your interpretation or your ranking of risks. Tell them that rejecting every option, or the framing, is a valid answer.
- Asking someone to attack your position is a different task from asking for an independent view; do not count the critique as a second vote.
- If independent views differ on the grade, share the disputed facts, verified, and let each side respond once or twice before deciding. Deciding over a dissenter who never saw the counter-evidence is not convergence.
- Agreement raises confidence but shares blind spots. The decision is your reasoned judgment, not a tally. If you decide against a dissent, name it and say why.
- Say who was consulted, and who could not be.

## 8. Afterwards

A verdict that should outlive the conversation is recorded with its date and conditions through `capture-learning`. Scoping an adopted idea is `brainstorm`, sequencing it is `plan`, and a bounded trial is `prototype`.
