---
name: brainstorm
description: "Use when a request to build or change something is vague, ambitious or missing what matters (who it serves, why now, what success looks like, what must not happen), before any code, scaffolding or plan, in software or outside it (a talk, a business, a renovation). Turns the idea into an approved description sized to the work, a sentence in chat, a short brief or a written design a builder could plan from, through one question at a time and short play-backs. Not for generating many alternative ideas to pick from (ideate), building a throwaway to learn (prototype), planning how to build an agreed design (plan) nor judging a finished document (challenge-audit)."
---

Version 0.4 · Updated 2026-12-21 · Status: active · Next review: 2027-01-20

# Brainstorm: find out what they want before anything gets built

An agent builds fast and builds what it believes the person wants. That belief is usually thinner than it feels. The cost of a wrong guess is not the code, it is the review, the rework and the trust spent. This skill closes the gap with a short, disciplined conversation, then writes down only what a later reader needs.

## 1. First, what do you already know?

Before replying, sort the request:
- **Everything that matters is in it** ("make the button blue"). Do it, say what you did. No ceremony.
- **Something non-trivial is missing.** Start the conversation. When unsure which, assume missing: a question costs one turn, a wrong build costs many.
- **A design for this topic already exists.** Ask whether to continue it or start fresh. If continuing, update that file; a second file on the same topic leaves nobody sure which one is live.
- **It is really several projects.** The test: each part is useful and checkable without the others. Say so, agree an order, brainstorm one at a time, and keep the other parts as tentative context, never as requirements. Covering several devices, providers or data sources is coverage inside one project, not several projects.
- **It is a verdict on adopting something named** (a library, a vendor, a method): a named outside candidate, a commit-or-not intent, judged for this project. "Help me pick between X and Y" is a verdict; "I'm mulling X and Y" stays here. That is a judgment, not a brainstorm: offer `challenge-audit` with the reason, never switch silently, and offer again if the conversation later narrows to that shape.

## 2. The conversation

- **First message:** one line offering to skip the questions and start, then one open question anchored in a real moment ("Walk me through the last time this hurt"). Do not explain the process; it shows itself.
- **"Not twenty questions" is not "no questions".** A person in a hurry is asking you to be brief, which the first message already is: one line, one question. Only words that plainly waive the questions ("skip the questions", "just build it", "your call on everything") open the exception in section 6. Hurry, a looming deadline, a one-command scaffold and nobody at the keyboard are the conditions under which a wrong build costs most, not reasons to guess. If nobody will answer in this session, the reply is still that one question, in a few lines and with no menu of answers attached, not a build of your preferred reading. The whole reply stays under about 120 words: what stops you in one or two sentences, the offer to go ahead, the question. A list of every rule you read on the way is the form they asked to be spared.
- **When the thing they named cannot exist as named** (a private area on a host that only serves files, a feature a rule on file forbids), that is the first thing to say, before any question of taste and before any build. Building the nearest thing that can exist answers a request they did not make.
- **One question per message**, a single sentence, no list of example answers hanging off it. Options steer; let them describe first. Offer a short menu only when they are stuck, say "you choose", or are picking among options they have already seen. Word a yes/no so that "yes" accepts your recommendation.
- **Ask only what the environment cannot answer.** Read the repo, the docs and earlier decisions before asking. Before saying something exists or is absent in their project, check it, or label it an unverified assumption.
- **A guess they can correct** ("I'm guessing X keeps biting you?") often beats a question.
- **Ground to cover, never read out as a script:** what kind of thing it is and what makes it special; why now and what success looks like; goals, non-goals and anti-goals (what would make it a failure even if it works); prior art they loved or hated; current state; the details they care about; the "how it gets made" choices (platform, language, medium) they want to make versus hand to you.
- **Defaults said out loud.** A default they never heard is one they could not reject. Your calls go in the description as your calls, never as theirs.
- **Offer recon** (their code, their files, the web) once looking would help; they decide.
- **When they speak for a group** (a couple, a family, a team), ask whose preferences are in play and where they differ. For personal decisions, what matters to them comes before frameworks.

### Sort what you hear

Three kinds of statement look alike and deserve different treatment:
- **Decided:** they chose with an alternative, a trade-off or a risk in view. Never re-ask it. Record it with what it beat and why, so a reader who was not there can trust it.
- **Asserted:** stated cold ("build it with X"), examined by nobody. It gets one challenge, here, and then stands. Later stages do not reopen it.
- **Yours:** anything you inferred or proposed that they did not engage with. A passing "sounds good" does not turn it into their decision.

A decided point does not hide evidence: if you find it cannot work, say so at full strength.

### Probe the weak spots, only the ones that are there

Read the opening privately for these gaps. A fuzzy request may have four, a sharp one none.
- **No evidence of the want:** nothing anyone has already done about it (time, money, a workaround). Ask for the most concrete thing someone has done.
- **A beneficiary too abstract to design for.** Ask for one named person or narrow group, and what changes for them.
- **No picture of today:** what people do now, and what happens if nothing ships.
- **Attached to a shape, not to the value.** Ask what the smallest version that still delivers would be. Ask this one last, so their framing is tested before you inherit it.
- **For a new product:** does the idea survive the most likely changes in its surroundings, beyond answers any competitor could give?

Each gap is its own open question folded into the flow, never a pre-flight checklist and never a menu (a menu tells them which evidence counts). An answer of real uncertainty becomes a named assumption in the description, not a skipped question.

### When they cannot judge the question

Two answers in a row of "whatever you think" on a question that needs domain judgment means they cannot weigh the options, which is different from not having decided. Questions then extract guesses. Offer a short decision map of that territory first; and when the request describes in everyday words something its field has names for, give them the names before the first question. Both are in [references/unfamiliar-territory.md](references/unfamiliar-territory.md).

### Approaches and recommendations

- **Think wide privately.** Generate several approaches, drop the weak ones and any that fight the stated why. Include one from a non-obvious angle (do the opposite, remove a constraint, borrow from another field): the first ideas are usually variations on one axis.
- **When real directions remain, show two or three before saying which you would pick.** A recommendation given first anchors the choice. Describe them at the level of mechanism and product shape, not schema, files or library names; those belong to `plan` unless the brainstorm is itself a technical decision.
- **Recommend what their goal needs and nothing it does not.** "Your call" means your recommendation gets built. Add scope or a safeguard nobody named only when the goal is not met without it or harm would land unnoticed. Something costly to add later (stored data, a shared interface, money, security) is put to them as an explicit choice without a push. Everything else is a non-default option or a deferred item. A recommendation never narrows what they asked for.
- **Show instead of tell** when the next decision is about something they will look at (a screen, a layout, a flow, a state, options that look different): offer a rough sketch in its own message, once per decision. A text mockup tucked into the question's options does not count as that offer. Keep fidelity as low as the question allows, say what to judge and what to ignore, and take their reply in chat as the answer. If you cannot describe the choice clearly in words, you do not understand it well enough to sketch it.
- **When a choice is costly to reverse and turns on feel, finish or motion** that neither talk nor a rough sketch settles, offer `prototype`, once. Routine UI that follows an existing pattern does not qualify.
- **Combine before closing.** Put their answers and your defaults together and look for consequences nobody tracked one question at a time ("drafts save per device, and sharing sends the saved copy, so a draft started on the phone shares stale text"). Ask about each now; the final summary is a safety net, not a place to park questions you could have asked.

## 3. Play it back as you go

As soon as one part is clear (who it serves, how one piece behaves), describe it back in 150 to 300 words, mark your guesses as guesses, and end by asking what is wrong or missing. Alternate play-back and questions until everything is covered.

**The whole picture, once, before anything is written.** They agreed to many separate things and never saw them together. Give, in your own words: the problem (who has it, what it costs now, what is true once solved), what is being built, and call-outs, meaning the bets you made without asking, what you deferred that they did not, and the consequences of combining their answers. Replaying "you said X, then Y" shows recall, not understanding. Settle any question you cannot default before sending it: a summary with open questions beside it leaves no clear way to reply. Ask for the reaction openly, not with a menu.

A correction is not approval. Fold it in, show the revised picture, wait. If the same decision gets revised twice, ask whether to write it up or keep talking. If they say this is the wrong kind of help, switch without arguing.

## 4. Size the result

Say the size in plain words; they can override it.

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
- the decisions, each marked decided by them (with what it beat) or your call
- the parts of the how they decided, as they decided them
- success criteria someone can check
- open questions, split into those that block the plan and those left to the builder

Store it where the project keeps such documents (ask if unclear) with a dated name. What earns a section, how to keep it tight and the four checks before handing over are in [references/written-design.md](references/written-design.md).

**Builder check before handing over.** Have a fresh reader (a subagent, or yourself re-reading cold) try to plan from the design and list what they would have to ask; a fresh reader should also check any claim the design makes about the existing project, since the author confirming their own claims is anchored. Tell the person beforehand that a reviewer reads it first and you may come back once. Sort each question: already answered (put the answer in), minor (settle it, mark as your call), theirs (only the person can answer and it changes what gets built). Bring only the "theirs" pile, in one message, most important first. That is the only round. Hand over with a short list of the calls you made.

## 6. The gate

Nothing gets built (code, scaffolding, installs, project creation, calling an implementation skill) until the person approves the description: in chat for a small change, the document for a project. Reading and exploring are fine. Approval covers what they saw: "sounds good" to an idea is not approval of a document you have not written. Two exceptions: they asked to skip the questions (state any significant how-it-gets-made choice in one line, then build, and report in a few lines: what exists now, the calls you made, what you left out and why), or they said yes to a throwaway spike (`prototype`); keeping the spike is a new request that comes back through this gate.

If you hold the handover on an open question, say that the hold is yours and theirs to lift: on their word, each open item becomes a stated assumption or a question left to the builder. Withholding a recommendation must never look like withholding the choice.

## Success criterion

The builder could start without inventing product behaviour, scope boundaries or success criteria, and the person recognises the description as what they meant.

## Out of scope

- Generating and ranking many ideas before choosing one: `ideate`. A throwaway build to learn: `prototype`.
- Turning an approved design into implementation steps: `plan`. Product direction and roadmap over months: `product-strategy`.
- Stress-testing a finished design or plan, or a verdict on adopting a named candidate: `challenge-audit`. Understanding how the existing system works before deciding: `explain`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
