---
name: capture-learning
description: "Use right after a problem is solved, a mistake is corrected, or a non-obvious fact is verified, when the lesson would save time if it were remembered (a bug class, a gotcha, a convention the agent broke, a procedure that worked): put it in the cheapest durable form that will actually fire next time (a test, a lint rule or check, a written standard, a skill, a dated note) and refresh old learnings that the code has since contradicted. Not for an investigation of why a whole session went badly (session-retro), writing a full skill from scratch (write-skill) nor handing work to another session (handoff)."
---

Version 0.2 · Updated 2026-12-21 · Status: active · Next review: 2027-01-20

# Capture a learning: make the next time cheaper

Each solved problem can make the next one easier, or be solved again from zero in a month. The difference is whether the lesson lands somewhere that fires at the right moment. A note nobody reads is not capture; a failing check is.

## 1. Decide whether it is worth keeping

Capture only what is solved and verified (`verify-before-done`); a lesson drawn from an unproven fix spreads a guess.

The test is a counterfactual: without this record, would someone working from the current code, tests, checks and docs still be likely to repeat the mistake or redo a substantial investigation? What usually passes is a corrected wrong belief: an approach that failed, a real defect a review caught, an assumption or a document that turned out wrong. Work that went as first planned rarely passes. Time spent, the size of the change and the fact that the work is finished are not reasons to keep anything.

If the test fails, write nothing and say why in one line. Being asked to capture means "judge it now"; it does not lower the bar. An existing note that has become wrong always qualifies, because leaving it misleads: correct that note.

Handle one lesson per pass. Several lessons drafted together borrow each other's context and leave working labels ("the third lesson") in the text.

## 2. Choose the cheapest form that fires

From strongest to weakest; take the first that holds:

| Form | When | Why |
|---|---|---|
| One owner, one way | the mistake was possible because two ways of doing the same thing exist | removing the second way removes the mistake; it is product work, so raise it as its own change |
| Test | a behaviour that must never regress | fails automatically, no one has to remember |
| Lint rule, type, hook or check | a pattern that must never appear (a banned call, a missing guard) | blocks at write or commit time |
| Written standard | a convention a check cannot express | read by reviewers and agents in the project's instructions |
| Skill or procedure | a multi-step way of doing something that worked | loaded when the task matches |
| Dated note (fact) | a fact about a system, an org, an API, a quirk | looked up before discovery work |

A fact goes to the project's knowledge store; a procedure goes to a skill. Both carry the date they were verified and how. Prefer moving up the table: a note that keeps being needed is a candidate for a check.

**A check counts only once it is proven.** It must run where the project already runs its checks, and its failure message must tell the reader what to fix. See it pass on the current code, then see it fail on the shape of the defect in a throwaway copy, never in the working tree. If the protected property rests on several guards, break each one alone and watch the check fail each time. A check you cannot show failing is removed and reported as a recommendation (`test-first` covers writing the test itself). A check that needs a new tool, a new dependency or a product change is a proposal, not a capture.

**A standard needs evidence and stable wording.** Add one only for a defect an author can avoid while writing and a reviewer can see in a diff, that really occurred (a fixed review finding, a fix commit, a recorded solution) and that no check can hold. Word it as a condition that stays true without naming numbers or symbols that will change, in the nearest existing standards file. If the project keeps no such file, do not create one as a side effect; the note carries the rule.

**Do not say it twice.** If a check or standard already states the lesson, the counterfactual has failed after all: write nothing and name the file. After writing a stronger form, apply the test again and write a note only for what is still lost (measured facts, rejected alternatives), citing the check.

**When the lesson came back.** If a note already recorded this and the mistake happened anyway, the note is the form that failed. Move the lesson up, check first, then standard. If it holds for every project that uses the same tool or platform, it belongs in the shared rule set of whoever owns that subject; if you do not own it, hand them the rule text. Leave the old note untouched until the stronger form is in place and proven, then cut it down to what the new form does not say, or delete it once nothing else cites it.

## 3. Write it so it can be found and trusted

- **Look before writing**: search the store for the same problem, cause and fix. Same lesson: update that entry and keep its path. Same area, different angle: write a new one and link them.
- **Trigger first**: when does this apply? Name the symptom, the error text, the file or the situation someone will be in. Reuse the tags and category names the store already uses, spelled the same; a coined synonym is not found.
- **The lesson** in one or two sentences, then the evidence (the failing case, the commit, the doc) and the fix.
- **Why**, plus what the code cannot carry: the attempts that failed and the alternatives rejected. A later reader can then judge an edge case instead of following blindly.
- **Ground each claim**: before stating how code behaves, open the defining line. Cite the file and the function or key, not a line number. Cite the merge request, not a commit hash, and write "fixed" only when the fix has landed; otherwise "pending". What you cannot verify is softened or attributed to the session.
- **Date and scope**: verified on what version, which environment, until when it should be rechecked. If it holds only while something external holds (an upstream bug, a pinned version), name that condition and how to check it.
- **Findable**: the project's instructions should mention that the store exists and when it is relevant. Propose one informational line if they do not; ask before editing an instruction file.

Detail, the claim checklist, header pitfalls and glossary rules: [references/trustworthy-note.md](references/trustworthy-note.md).

## 4. Refresh

Learnings rot. When you touch an area, check its notes against the current code: still true, re-date after actually re-checking; references drifted, fix them; advice now misleading, write the successor and delete the old one; redundant or pointless, delete. Version history is the archive, so nothing stays in the store marked as superseded. A wrong learning is worse than none, because it is trusted.

Refresh is targeted, not a ritual after every capture. Run it when the new lesson contradicts or supersedes an older note, or after a rename, migration or upgrade that invalidated references, and give it the narrowest scope that covers the doubt.

The mistakes to avoid: treating age as staleness; treating "nothing in the repo confirms it" as false; deleting a note because its files are gone while the problem is still alive; deleting a note other documents rely on; editing for style; rewriting a recommendation without evidence of what is true now. When a note cannot be settled, mark it stale with the reason and date instead of guessing. When the code stopped following guidance that has its own evidence, report a possible regression; do not rewrite the guidance to match.

Outcomes, deletion checks, the worth audit and unattended runs: [references/refresh.md](references/refresh.md).

## Success criterion

The next person or agent who meets the same situation is stopped, warned or guided automatically, without having to remember this conversation. When nothing qualified, nothing was written and the reason was stated.

## Out of scope

- Why a session went badly overall and what in the environment to change, including mining earlier transcripts: `session-retro`.
- Authoring and testing a full skill: `write-skill`. Continuing work elsewhere: `handoff`.
- Finding the root cause in the first place: `debug`. Committing the captured files: `commit-and-pr`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
