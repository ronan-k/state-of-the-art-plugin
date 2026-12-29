---
name: product-strategy
description: "Use when starting a product, writing or updating its strategy document, changing direction, or deciding what to build next and in what order over the coming months: the problem and who has it, the bet and why now, what the product will not do, the few metrics that prove it works, the roadmap as ordered bets with kill criteria, kept in a short living file the team and agents read before planning. Not for scoping one feature (brainstorm), generating options (ideate), judging a proposal (challenge-audit) nor delivering a client app on an open-source base (adapt-open-source)."
---

Version 0.5 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Product strategy: one page that says what we bet on and what we refuse

Coding agents make building cheap, so the scarce decision is what to build. Without a written strategy every feature request looks equally good, the product sprawls, and agents plan features that contradict each other. A short strategy file fixes the frame that every brainstorm and plan inherits.

The document is an anchor, not a plan. It says what the product is and why. Feature specs, schedules and task priorities live elsewhere; when they creep in, the page stops being read.

## 1. Gather, then show your reading

Read what exists: users' words (support tickets, interviews, reviews), usage data, competitors' public material, past decisions, the README and docs, and what the code is organised around. Limit the read to "what is this and who is it for"; a full repository profile is wasted effort here.

Keep two kinds of evidence apart. Stated intent and structure tell you what the product is. Recent commits tell you where attention went in the last few weeks, which is a different fact. When the two disagree, ask the owner whether the recent work is a lasting investment, a temporary push or unrelated. Do not conclude it yourself.

Before the first question, show the owner your reading in three to five lines (what the product seems to be, who it seems to serve, where attention has gone), each with its source, and invite correction. An empty repository is normal: say so and interview without grounding.

**The owner answers; evidence only sharpens the question.** A strategy inferred from the repository describes what was built, not what was chosen, and nobody feels bound by it. Use evidence to open a question ("the README suggests X, is that the problem?") or to challenge an answer that contradicts it. Never fill a section from evidence alone. When the owner's answer and the documents disagree, raise it once, then record the owner's answer.

## 2. Interview with pushback

Ask one question at a time (as in `brainstorm`), free-form for the substance. Offering a menu of possible problems or bets gets you a pick from your own guesses. Ask for a real story of the problem happening. Without pushback the interview is transcription, and the result reads like any other product's page.

- Hold each answer to a quality bar and push back when it misses. The recurring weak answers (a goal offered as the problem, a claim any competitor could make, a metric that can only rise, features presented as investments) and the sharper question for each are in `references/pushback.md`. Read it before the first question.
- Challenge with the owner's exact words quoted back. A paraphrase softens the challenge and is easy to wave away.
- Ask the sharper question without naming the flaw. Labels such as "vanity metric" start a debate about the label.
- Ask for one to three sentences per section. A paragraph usually hides a vague point; ask which sentence matters most.
- Stop after two rounds on a section. Write the answer as given, tell the owner it deserves another look, and move on. A flagged weak section is a finished run; an interview that spirals produces nothing.

### When nobody can answer

The owner forbids questions, is away, or the run is unattended. The document is still theirs, so the work changes shape instead of stopping.

- **Answers were given:** write them now, as given. Do not improve them, and add no order, date, owner name, target or criterion the person did not give. When one addition is unavoidable (a year for "June"), name it in the reply.
- **A file with an outside audience** (investors, a client, a board) holds the strategy and nothing else. Flags, weak points, questions to the owner and review notes go in the reply, never in that file. The "what we will not do" section stays, with what is on record or a line saying nothing is named yet.
- **In the reply:** where the file is, then at most three flags, the ones that matter most, each a single question that quotes the owner's words and ends with a question mark. Take each question from `references/pushback.md`: a goal given as the problem gets "what makes it hard, and whose situation changes", not a question about the target. No verdict on an answer, no replacement text, no explanation of why the answer is weak.
- **No answers were given:** write your reading as a draft, labelled as a draft on its first line, each line sorted as decided on record, read from the repository, or not decided. The reply opens with the reading itself in three lines, each naming its source and its count where there is one ("5 of 12 feedback lines", "the 6 commits since ..."), then where the draft is, then at most four questions, the disagreement between sources first.
- Keep the reply under 200 words. The file carries the detail.

## 3. The document

Keep it to one or two pages, readable in five minutes, in a file at the repository root (for example `STRATEGY.md`) so agents read it before planning. Write it in the owner's words; rephrasing into generic product language removes the specifics that let it decide anything. When the owner asks for more sections, push back before adding one.

1. **Problem**: who has it, the moment it hurts, what they do today instead, what that costs them, and what makes it hard to solve. No solution language.
2. **Target user**: one primary user, named by situation and the job they want done, not by demographic. Others may benefit, but one drives the decisions.
3. **The bet**: what you believe that others do not, and why now (a new capability, cost, regulation, behaviour). It must answer the problem as stated; if no line connects them, one of the two is wrong.
4. **What we will not do**: the things the team keeps being tempted by and has decided against, one line each, plus one sentence completing "resist a change when ..." that a reader can apply to a new proposal. Always present, even if it only says nothing is named yet, so readers know where to look.
5. **Principles**: three to five tie-breakers for product decisions ("offline beats features", "one screen per job").
6. **Metrics**: one north-star metric tied to user value, plus two or three guardrails, five at most. Each names where it is measured. Record which metrics matter and where they live, not today's values, which go stale within weeks.
7. **Roadmap as bets**: two to four ordered bets, each an area of investment wide enough to hold several features, with the hypothesis, the smallest version that tests it, the signal that means continue, the kill criterion, and one line on how it serves the main bet. Near bets concrete, far bets coarse. Dates only for events visible outside the team (a launch, a renewal, a conference); the internal schedule belongs in the tracker.
8. **Open questions** and the cheapest way to answer each.
9. **Date and owner**; a changelog line per revision.

## 4. Test it before writing

A strategy is useful only if it decides things. Once the sections are captured, put three to five concrete proposals to the owner, one at a time, aimed at the fault lines: a tempting feature just outside the bet, a second user pulling another way, a bet that would starve another, a metric that would look good while the bet failed. Take them from real requests where you can. Choose proposals the owner could plausibly answer either way; an obviously in or out proposal tests nothing.

- The document already gives the owner's answer: confirmed, move on.
- The document cannot decide, or decides against the owner: a section is too vague. Sharpen that section.
- The owner refuses the proposal: it becomes a line in "what we will not do" and feeds the resist sentence.

Do not add a section or a metric to absorb a proposal. Either the page already handles it, an existing section gets sharper, or it becomes a refusal.

Then show the full draft in the conversation, offer one round of edits, and only then write the file. For an important document, have it challenged as well (`challenge-audit`, adoption and skeptic lenses).

## 5. Keep it alive

Revisit at each bet's signal date or when evidence contradicts it. Changing direction is fine; doing it silently is not. Update the document first, then the plans.

A request for a small edit (a typo, a broken link, a date) is not an update: make that edit, report it in two lines, and stop. No offer of a review, no remark that the document looks old.

On an update, summarise what is on file in a few lines, then compare every section with current evidence, not only the part someone asked about: a targeted edit refreshes the date while the rest quietly goes stale. Name stale-looking sections as candidates with their evidence and let the owner choose what to revisit. Apply the same pushback as a first run; text that is already written has not earned a pass.

**Never reshape a strategy document you did not create.** If it was written by hand or by another tool, read it by meaning (a section exists if the idea is expressed anywhere, under any heading), make the smallest edit in its own style, and leave everything else exactly as found. Do not reorder it, rename headings, add a duplicate section for an idea it already carries, or delete an older vision or product file; offer to fold that file in or link to it. Do not edit a section its author marked as approved or a document the owner does not control: report the conflict instead. Other people and tools read that file by its current shape, and a tidy rewrite breaks them without warning.

## Success criterion

The team and its agents can say yes or no to a new feature request by pointing at a line of the document, each roadmap bet has a signal that would make you stop, and every section was confirmed by the owner rather than inferred from the repository.

## Out of scope

- Scoping one feature: `brainstorm`. Options to choose from: `ideate`. Challenging the document: `challenge-audit`.
- Turning a bet into sequenced work: `plan`. Improving one of the metrics: `optimize-metric`.
- Client apps on an open-source platform, licence and offer: `adapt-open-source`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
