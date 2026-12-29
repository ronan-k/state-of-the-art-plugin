---
name: explain
description: "Use when someone asks why or how something is the way it is (why this code has this shape, how a flow works end to end, what happened over a week of commits, what a confusing message, file, log or passage means), or says they did not follow the last answer: build the explanation from evidence (code, history, docs, runs), pitch it at the reader's level, lead with the answer, and mark what is inferred versus shown. Not for an interactive animated walkthrough of a system for an audience (story-explainer), a lesson app (interactive-lesson), rewriting prose plainly (plain-writing) nor judging whether a design is good (challenge-audit)."
---

Version 0.5 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Explain: answer the question, show the evidence, at their level

A good explanation answers the question actually asked, in words the reader already has, and lets them check it. A bad one restates the code in prose, guesses at history, or buries the answer under context.

## 1. Pin the question and the reader

- What exactly do they want: what it does, how it works, why it is this way, what happened, or what something means?
- Who is reading: the author, a newcomer, a non-developer, a manager? Match their vocabulary; define any term they may not have, once. Someone asking on behalf of others (a team, a review meeting) is not the reader: pitch it at the people who will read it, without changing the evidence.
- **Name the subject before gathering anything.** A named change (a commit, a branch, a PR, "what you just did") beats the general topic around it: explain that change and use the topic as framing. A bare time window ("since Monday", "this sprint") is a request for what happened, not a topic. A subject from outside the project (a language feature, a paper) gets no project grounding forced onto it.
- **If the named subject is empty or cannot be found** (an empty commit range, a week with no activity, a missing file), say so first, with the dates or names that show it. Do not explain the nearest neighbour as if it were the subject. If the person still needs something to say or decide, offer the nearest true account in a few lines, labelled as what it is ("nothing this week; last week's state is…"), in the words the facts support: unfinished work is not "implemented".
- Look up what can be looked up before asking. Ask only when the missing piece would change the answer; with nobody there to ask, return the open question and what depends on it.

## 2. Gather evidence

- **How it works**: trace the real path from trigger to effect, through each state change and each hand-off between components, and run it if that is cheap. Read the tests that cover it too. A file name, a function name or something said earlier in the conversation is not evidence of behaviour, and a call to a function you did not open proves nothing about what that function guarantees. Keep the conditions and failure paths that matter for what the reader will do with the answer.
- **Why it is this way**: commit messages, PR discussions, linked tickets, design docs, comments, `git blame` and `git log -S` on the key lines. Constraints often explain shapes that look odd. Report what the authors wrote, with where they wrote it. Code shows behaviour, not intent.
- **What happened**: commits, merged PRs, deployments and incidents over the window, grouped by theme rather than by date. Turn the window into real dates and state them; fall back to the last seven days only when no window was given. Collect before forming a view of the period. Fold version bumps and typo fixes into one housekeeping line. If PR data is unreachable, say so in a line instead of guessing state from branch names. Credit work to the people who did it.
- Separate **shown** (you saw it) from **inferred** (likely, from patterns). Never present an inferred motive as recorded history.
- **Three traps in "why" answers.** Finding no record does not mean there was no reason. A constraint that explains the past may no longer hold: check before presenting it as a rule for today. Explaining a past choice is not endorsing it.
- **Stay inside the sources the request allows.** Having access to team chat or a private tracker is not permission to search it.
- **When one pass cannot name the hand-offs without hand-waving**, split the question along the boundaries the answer depends on and trace each slice separately, each with file-and-line notes and an explicit list of what could not be traced. Two to four slices; needing more means the question is still too wide, so narrow it. Where slices overlap or disagree, settle it by reading the source, not by trusting a summary.
- Outside knowledge that could not be checked against a current source is labelled as unverified, in the answer itself.

## 3. Shape the answer

- **Answer first**, in one to three sentences. Then the supporting detail, ordered from what matters most.
- **Concrete before abstract**: one example walk-through beats a general description. For project behaviour use the real code you read; an invented example is for outside topics and is labelled as one.
- **A small diagram or table** when the structure is easier to see than read (a sequence, a dependency, before and after). The prose must still stand alone for a reader who skips it.
- **Point to the source**: file and line, commit, document, so they can verify and go deeper.
- **Say what you do not know** and how it could be found out.
- **Say what you left out.** When the evidence is larger than the answer, name the selection; a partial account must not read as the whole week or the whole flow.
- **Check every claim against its source before sending**, including labels in diagrams and the answers to any exercise. Remove what is unsupported, or mark the doubt where the claim appears.
- **A quick answer is a few sentences.** When the person asks for a quick answer or is about to decide something, give each answer in one or two sentences with its source named inline, then the one caveat that changes the decision; about 120 words, no sections, no closing list of sources.
- Stop when the question is answered; offer depth rather than dumping it. Say nothing about your own method: which skill or procedure you followed, or handed over to, is of no use to the reader. When the answer goes to another workflow or document owner, return the content with its caveats attached to the passages they qualify, and leave placement and next steps to them.

## 4. When the request is "I didn't follow"

Here the source is a text, often your own last message, and the job is to make it understood, not to investigate.

- **Find the target**: nothing specified means your most recent message; a file or link means read it first; "the migration part" means only that part. If still unclear, one short question.
- **Simpler and shorter, not the same thing again louder.** Open with what it says and why it matters to them, then what state things are in and what they must decide or do. No apology for the earlier wording, no preamble.
- **Explain it, do not rewrite it.** Leave out what they do not need in order to understand or act; do not walk the source section by section.
- **Keep what this reader will have to type or recognise**, and only that. For someone who will run it: exact file names, commands, values. For someone who will not (a manager, an office user), leave field names, switches and commands out and say what they stand for; keep the names, numbers and dates they will see or be asked about. The identifiers of the affected records (customer numbers, order numbers, invoice ids) always stay, word limit or not: they are what the reader will be asked about and what they will look up. Keep a technical term that matters and gloss it once in passing.
- **Never sound more positive or more certain than the source.** Failures, caveats, open questions and requests survive the simplification. Add no claim the source does not make; if the source is vague or contradicts itself, say that. If re-reading your own message shows it was wrong, say so and correct it.
- Plain is not childish: no forced analogies, no cheerleading, no talking down.
- **No apparatus, and a size.** This reply has no header, no source path, no "what I left out" or "not verified" section: the source's own caveats travel inside the sentences they qualify. Keep it clearly shorter than the source and within one screen (about 150 words for a note of a page or less).

## 5. When they want a document to keep

Most explanations are an answer in the conversation. Write a standalone document only when the reader wants to study it, keep it or pass it on. Then it must make sense without this conversation, state its own provenance, and may end with a self-test when remembering is the point. Sharing it publicly needs its own explicit yes. Details: [references/kept-explainer.md](references/kept-explainer.md).

## Success criterion

The reader can restate the answer in their own words on the first read, can say what (if anything) they now need to decide or do, and can verify each claim from the pointers given.

## Out of scope

- An animated, chaptered walkthrough for an audience: `story-explainer`. A lesson where the learner manipulates a model: `interactive-lesson`.
- Making prose plainer: `plain-writing`. Judging whether a design is good or should be kept: `challenge-audit`.
- A reported failure to diagnose or fix: `debug` (a factual account of current behaviour stays here).
- An idea the person brings is explained as given, with its mechanics and consequences. Shaping it belongs to `brainstorm`, alternatives to `ideate`, steps to `plan`.
- Recording what was learned for future sessions: `capture-learning`. An explanation does not authorise editing project memory.
- Work that turns out to belong to another skill (a rewrite, a fix) is done and reported as that work, without this skill's evidence labels.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
