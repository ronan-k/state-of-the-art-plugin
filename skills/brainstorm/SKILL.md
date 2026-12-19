---
name: brainstorm
description: Use when a request to build or change something is vague, ambitious or missing what matters (who it serves, why now, what success looks like, what must not happen), before any code, scaffolding or plan, in software or outside it (a talk, a business, a renovation). Turns the idea into an approved description sized to the work, a sentence in chat, a short brief or a written design a builder could plan from, through one question at a time and short play-backs. Not for generating many alternative ideas to pick from (ideate), building a throwaway to learn (prototype), planning how to build an agreed design (plan) nor judging a finished document (challenge-audit).
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Brainstorm: find out what they want before anything gets built

An agent builds fast and builds what it believes the person wants. That belief is usually thinner than it feels. The cost of a wrong guess is not the code, it is the review, the rework and the trust spent. This skill closes the gap with a short, disciplined conversation, then writes down only what a later reader needs.

## 1. First, what do you already know?

Before replying, sort the request:
- **Everything that matters is in it** ("make the button blue"). Do it, say what you did. No ceremony.
- **Something non-trivial is missing.** Start the conversation. When unsure which, assume missing: a question costs one turn, a wrong build costs many.
- **It is really several projects.** Say so, agree an order, brainstorm one at a time.
- **It is a verdict on adopting something named** (a library, a vendor, a method). That is a judgment, not a brainstorm: route to `challenge-audit`.

## 2. The conversation

- **First message:** one line offering to skip the questions and start, then one open question anchored in a real moment ("Walk me through the last time this hurt").
- **One question per message**, a single sentence, no list of example answers hanging off it. Options steer; let them describe first. Offer a short menu only when they are stuck or say "you choose".
- **Ask only what the environment cannot answer.** Read the repo, the docs and earlier decisions before asking. Never re-ask something already settled in the conversation.
- **A guess they can correct** ("I'm guessing X keeps biting you?") often beats a question.
- **Ground to cover, never read out as a script:** what kind of thing it is and what makes it special; why now and what success looks like; goals, non-goals and anti-goals (what would make it a failure even if it works); prior art they loved or hated; current state; the details they care about; the "how it gets made" choices (platform, language, medium) they want to make versus hand to you.
- **Defaults said out loud.** A default they never heard is one they could not reject. Your calls go in the description as your calls, never as theirs.
- **Offer recon** (their code, their files, the web) once looking would help; they decide.
- **Show instead of tell** when the subject is something they will look at (a screen, a layout, a flow, options that look different): offer a mockup in its own message, once.
- **Think wide privately.** Generate several approaches, drop the weak ones and any that fight the stated why. Show the comparison only when it helps them decide.

## 3. Play it back as you go

As soon as one part is clear (who it serves, how one piece behaves), describe it back in 150 to 300 words, mark your guesses as guesses, and end by asking what is wrong or missing. Alternate play-back and questions until everything is covered.

## 4. Size the result

| Size | What you produce | Then |
|---|---|---|
| Quick, clear task | nothing, the request is the description | do it |
| Small change | a paragraph in chat | build through the normal workflow |
| Project | a written design | `plan` |

A file is earned only when it records a decision a later reader (the planner, a reviewer, you next month) needs under a stable name, or when the person asks for one. If the work grows mid-way, stop, say so, step up a size.

## 5. The written design

Plain language a competent builder in the domain could plan from without going back to the person:
- intent and the why; the user and the moment of use
- goals, non-goals, anti-goals
- constraints (hard limits with exact values, deadlines, budgets, compliance)
- the parts of the how they decided, as they decided them
- success criteria someone can check
- open questions left to the builder, each marked as such

Store it where the project keeps such documents (ask if unclear) with a dated name.

**Builder check before handing over.** Have a fresh reader (a subagent, or yourself re-reading cold) try to plan from the design and list what they would have to ask. Sort each question: already answered (put the answer in), minor (settle it, mark as your call), theirs (only the person can answer and it changes what gets built). Bring only the "theirs" pile, in one message, most important first.

## 6. The gate

Nothing gets built (code, scaffolding, installs, project creation, calling an implementation skill) until the person approves the description: in chat for a small change, the document for a project. Reading and exploring are fine. Approval covers what they saw: "sounds good" to an idea is not approval of a document you have not written. Two exceptions: they asked to skip the questions, or they said yes to a throwaway spike (`prototype`); keeping the spike is a new request that comes back through this gate.

## Success criterion

The builder could start without inventing product behaviour, scope boundaries or success criteria, and the person recognises the description as what they meant.

## Out of scope

- Generating and ranking many ideas before choosing one: `ideate`. A throwaway build to learn: `prototype`.
- Turning an approved design into implementation steps: `plan`. Product direction and roadmap over months: `product-strategy` (backlog).
- Stress-testing a finished design or plan: `challenge-audit`.
