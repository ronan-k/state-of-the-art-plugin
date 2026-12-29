# Refreshing a store of learnings

Read this when auditing existing notes against the current code, or when a new capture shows an older note may be wrong.

## Scope and order

- Prefer the narrowest scope that covers the doubt: one file, then a module, then a category. Sweep the whole store only when asked. A scope hint that matches nothing is reported as a miss, never widened to everything.
- For a broad sweep, triage first: read headers only, cluster by area, spot-check whether the main files each cluster cites still exist, and start with the cluster where a wrong note would hurt most.
- Review individual notes before the pattern or summary documents built on them. Stale notes make a pattern look better supported than it is.
- After the notes one by one, look at the set: overlaps, an older narrow note swallowed by a newer one, and contradictions. A contradiction misleads actively, so it is handled before ordinary staleness.
- Check citations against the main branch, where the notes live, not against a working tree that holds unmerged work.

## One outcome per note

| Outcome | When | Action |
|---|---|---|
| Keep | still accurate and useful | no edit beyond the verified date |
| Update | the advice holds, references drifted (paths, names, links, snippets) | fix in place |
| Consolidate | two correct notes overlap heavily | merge what is unique into the better one, delete the other |
| Replace | the advice now misleads and you can write what is true today | write the successor, then delete the old note |
| Delete | no longer useful, applicable or distinct | delete; version history is the archive |

There is no "archived" folder and no superseded-in-place note. A dead note left in the store still gets found and trusted.

## Judgment rules that are easy to get wrong

- **Age is not staleness.** An old note that matches the code is a Keep. Use age only as a reason to look harder.
- **Unverifiable is not false.** Repositories rarely witness their own operations. A claim nothing in the repo confirms (an environment behaviour, an operational habit) stays, with the gap noted. Act only when the code demonstrably does otherwise.
- **Drift or regression?** A note describing current mechanics follows the code, so the note changes. A note carrying guidance with its own evidence does not become false because the code stopped following it: keep the guidance and report the code as a possible regression. The refresh does not fix product code.
- **Update or Replace.** Changing what the note recommends is a Replace and needs real evidence of the current approach. Fixing what it points at is an Update.
- **No churn.** No edits for typos, wording or style.
- **Separate or merged.** Ask whether someone searching in six months is better served by two notes. Two notes on different sub-problems stay separate even when they cite the same file. Two notes saying the same thing will one day say different things. Splitting one note needs each part to be worth finding on its own; length is never the reason.
- **Memory is a hint.** A recollection or an agent memory entry can prompt a closer look but never justifies a Replace or Delete by itself.
- **Contradicting guidance.** When a note names a procedure or instruction file that says otherwise, report both quotes and which one the code follows. Do not edit the procedure from here; that fix belongs to `session-retro` or `write-skill`.

## Before deleting

1. **Is the problem still alive?** Missing files prove the implementation is gone, not the problem. If the project still deals with the subject, that is a Replace. A note that never cited project code (environment, onboarding, process) cannot be judged this way and is never deleted without a person or clear evidence.
2. **Who cites it?** Search the other documents for its name. A see-also pointer can be cleaned up in the same change. A document that relies on its content means Replace, or Keep with a narrower scope.
3. For a redundant note, confirm the surviving note actually states the specific content. Sharing a topic is not coverage.

After any merge, move or delete, fix the inbound links and any index rows, and re-check the outgoing relative links of a moved note, since their base changed.

## Worth, not only accuracy

A lesson should live in one place, in the strongest form that holds it. For each note that survived the accuracy pass, ask whether its reasoning is now stated elsewhere: a test or check whose message carries the rule, a written standard, a comment beside the mechanism. This needs positive evidence, the artifact and the sentence quoted. A related file name is not evidence.

- Everything stated elsewhere, nothing relies on the note: delete it.
- Part stated elsewhere: cut that part, keep the measured facts, cross-file invariants and rejected alternatives, and point to the artifact in one line.
- A note that is only a session story, a list of changes, or a restatement of a contract another file owns has nothing left to keep.
- The same lesson recorded in several notes means the note form did not stop the repeat. Report it as a candidate to move up a form.
- A written standard whose whole class a check now covers is removed; one partly covered is narrowed.

## When it cannot be settled

Without enough evidence to write a trustworthy successor, do not guess. Mark the note as stale in its header with the reason and the date, so readers still find it but see the warning, and say what evidence is missing. Clear the mark as soon as a later pass settles the note; a successor never inherits it.

## Running unattended

Ask nothing. Apply what is safe (Keep, Update, Consolidate, well-evidenced Replace, Delete only when the implementation and the problem are both gone and nothing relies on the note). Stale-mark whatever is ambiguous. Moves between categories and splits are recommended, not applied, because placement has no ground truth. A write that fails becomes a recommendation and the run continues.

## The report

The report is the deliverable: every note processed, its outcome, the evidence, and the action. Separate what was applied from what is only recommended (failed writes, splits, possible regressions, candidates for a stronger form). Stage only the files the refresh changed, and list each deletion with its evidence in the change description so a reviewer can check the trail (`commit-and-pr`).
