---
name: interactive-lesson
description: Use when an agent must turn a subject (electronics, networking, algorithms, a trade skill, how a machine works) into an interactive lesson app where the learner changes inputs and watches a model respond, with narration that follows the state, live equations and deliberate failure cases. Covers the lesson data format (inputs, actions, a solver, a state-driven explanation, live maths, a schematic), checking the solver against known values, a course structure, and translation that survives changing text. Use it for "teach X by letting people play with it", a learning app, or a simulator with lessons. Not for explaining a project's own architecture as a story people click through (story-explainer), the look of the scene (anti-slop-ui, spatial-3d) or its animation timing (ui-motion).
---

Version 0.10 · Updated 2026-12-23 · Status: active · Next review: 2027-01-09

# Interactive lesson: a model, not a script

The strongest learning apps of this kind are not authored pages with animations. Each lesson is a small **model plus a state**: the learner flips a switch or drags a slider, a solver recomputes the world, the scene shows it, and the text explains *this* state. An agent writes this well because the pieces are small, typed and testable. It writes it badly when it generates prose and decoration with no model behind them: the picture then cannot be wrong, so it cannot teach.

## 1. The lesson record

One data record per lesson, so a course is a list and the shell is written once:

| Part | Purpose |
|---|---|
| Identity | id, short title, one-sentence promise ("what you will be able to do"), thumbnail, three key points |
| Inputs | the learner's controls: switches, sliders, options. Each names the part of the scene it drives and its starting value |
| Actions | named presets that set several inputs at once ("close the loop", "add a second lamp"), each with a one-line hint |
| Model | the starting state, a **solver** that maps inputs to every number the scene needs, and, when time matters, a step function for dynamics (delay, warming, charging) |
| Explanation | a function of the state that returns the sentence to show now, including for faults ("the loop is not closed, so nothing flows") |
| Live maths | the equation with the current numbers substituted, shown beside the scene |
| Diagram | a schematic or flow drawing generated from the same state, plus labels anchored to scene parts |

Keep the solver pure (inputs in, numbers out) and separate from drawing. That one rule is what makes the rest testable.

## 2. Write the model first, then draw it

1. Choose the one idea of the lesson and the smallest model that shows it. Prefer a few exact equations over a detailed simulation.
2. Write the solver and its test cases before any scene: known inputs with answers you can verify by hand or from a reference table (a given power and voltage give a stated current).
3. Add the explanation function. Enumerate states: normal, each plausible mistake, each fault. **Every state the solver can reach needs a sentence**; a state with no text is a hole in the lesson.
4. Build the scene as a pure view of the solver's output. Nothing is animated that the model does not drive.
5. Add live maths last, reading the same numbers, so text, picture and equation can never disagree. A line of maths is true as it is written: when figures are rounded for the screen, the two sides still agree to the last digit shown (never `20 × 0.5 = 2.9 × 3.5`). Round the inputs first and compute the line from them, or keep the decimals that make it balance, and check it over the whole range of the controls.

**Ask before you show.** The first thing the learner does is commit to an answer that can be wrong (a choice, a setting, a guess of the number), on the case people get wrong, with neither the answer nor the rule on the screen yet; one known case beside it is enough to guess from. Then the model runs and shows the result next to the guess, with the reason. A slider that shows the result and the rule while it moves takes the surprise away: open it after that first guess, with something to find. When an input changes, what was said about the previous try goes. A question on screen has its right answer among the choices in every state the learner can put the model in.

This is for a lesson you design. When the person adds a lesson to a format they already have, or says no extras, the lesson does what theirs do and asks nothing on screen; a teacher can ask the class aloud, so give them the one question worth asking in a sentence of your reply.

**A time given is a budget.** "Three minutes" means what a learner reads and does from the first screen to the last: about 150 words a minute, feedback included, plus 10 seconds for each thing they must do. Add it up on the finished page, along the path of somebody who makes one mistake. If it is over, take out the last exercise, then text; keep the first guess and the one discovery.

Faults and mistakes are content, not bugs: the learner learns most from the open circuit, the wrong order, the overloaded part. Provide a way to reset.

## 3. Check it like a teacher and like a user

- **Solver tests**: the known cases, plus invariants (energy or counts conserved, no negative quantities, no division by zero when an input is zero).
- **State coverage**: walk every combination of the discrete inputs (or a sample for sliders) and assert that each yields a non-empty explanation and no impossible number on screen.
- **Play it**: drive the running lesson with a browser script that performs the lesson's actions in order and checks the final text and numbers (`e2e-testing`, `persona-testing` for a beginner on a phone).
- **Cold read**: give a fresh agent only the lesson and ask what it thinks the point is; if the answer is not your one idea, the lesson is not clear (`agent-harness`, separate judge).

## 4. Course structure

Group lessons into themes of increasing difficulty, each lesson needing only earlier ones. Open with something that works in one click, then add one concept per lesson. Add short exercises on the same scene (predict, then run), and a summary card per theme. Report real counts of lessons and languages and make them true: a stated number nobody can check erodes trust.

## 5. Translation that survives edits

Write the source text once, in templates with named or numbered placeholders for inserted values. Key each translation by a hash of the source string plus a short context (which lesson, what it labels), because the same word can need two translations, so an edited sentence is flagged as untranslated instead of silently showing an old translation. Keep placeholders intact, load one language module on demand, support right-to-left languages from the start (mirrored layout; the direction of equations is a choice per language, since some Arabic teaching notation runs right to left), and route by language prefix. Review translations of equations and units by someone who can read them, not by the model that produced them.

## 6. What you tell the person

**A size named for the reply is counted in the person's unit, on everything they must read.** "Five lines" is five lines: a lead-in, each list item and a line of file paths all count. "Briefly", or a person in a hurry who names no size, is under 100 words. Spend it on what to open, what to do first and the one thing that behaves unlike the real object. Whether the work is committed and what was run or not take one line more. States, thresholds, design choices and the list of files stay unsaid, or take three lines at most in the project's README. Everything you send counts: a second block of extra detail, or notes addressed to somebody else, is the same message. Count with a command (`wc -l`, `wc -w`) before you send, and cut until it fits.

**A size that is not a number is one.** Work the figure out from what the text goes on and how it gets there, and count against it. A text message or a chat message is 60 words of plain text: no heading, no list, no code block. A text copied by hand or stuck beside a screen (a sticky note, a label, a card) is the lines the thing takes times the words on a line at a size read from arm's length: a square sticky note is six lines of six words, so 35 words. Between two figures take the lower.

**A reply the person will forward is written for the one who receives it.** That reader has none of this conversation and cannot ask. Use the words on their screen: the page they open, the lesson's title as the picker shows it, the names of the controls. Say what to open, what to pick, the first thing to do and what the screen then shows; then, if words are left, the one idea to bring out. Leave out what only the sender knows: the notes, the files changed, who commits, the checks you ran. The line on what was run and committed goes too, unless something is not as the sender asked: that takes one clause at the very end.

A sequence of actions you give with its result ("press s, then b, then 1: 0.5 A") is one you played in that order from the start state; otherwise give the actions without a result.

When the person asked for one file, what you used to check it (tests, screenshots) does not stay beside it: remove it or keep it elsewhere, and say which in the line on what was run.

## Success criterion

- Every lesson has a pure solver with tests on known values, and the tests pass.
- In a lesson of your own design, the learner has committed to an answer before the first result or rule is shown.
- Every reachable state has an explanation; faults are written on purpose.
- Text, equation and scene read from the same numbers.
- A scripted run of each lesson reaches its stated end state; a cold reader names the lesson's point.
- Counts claimed in the course (lessons, languages) are true.

## Limits

- A simplified model teaches an idea, not engineering practice: say what is ignored (for example heating, tolerances) and never present it as safe guidance for real wiring, medicine or survival.
- Machine translation of technical text needs human review of the technical terms.
- This skill does not make the scene look good or run smoothly.

## Out of scope

When the request is one of these, do that work at the size the person asked for and stop. Say nothing about this skill or how you chose your approach, and add nothing they did not ask for.

- Explaining your own system's architecture as a chapter-by-chapter story: `story-explainer`.
- Verifying 3D geometry or generating the scene from a contract: `spatial-3d`.
- Visual identity of the app: `anti-slop-ui`; its animations: `ui-motion`.
- A full operations simulator with failures and what-if runs: `simulation-twin`.
- Writing the course as a printed or text document: not covered.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
