---
name: ideate
description: "Use when someone wants ideas before choosing one (improvements to a product or codebase, features, names, directions, ways to solve a problem, surprising angles) rather than refining an idea they already have: ground in the real context, generate widely from several deliberately different frames, then filter hard with explicit criteria and an adversarial pass, and hand over a short ranked list with the reasoning. Not for turning one chosen idea into requirements (brainstorm), building alternatives to compare (prototype) nor judging a single proposal (challenge-audit)."
---

Version 0.5 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Ideate: go wide, then cut hard

Asked for ideas, a model returns the ten most probable ones, which are the ten everyone already had. Useful ideation needs grounding (ideas that fit this product, this code, these users), deliberate divergence (frames that force different answers), and honest filtering (most ideas should die, with a reason).

## 0. Settle the subject, and only the subject

- **A request that is not for ideas.** When the person has already chosen what to build or change, do that work and say nothing about ideation: no alternatives, no ranking, and no sentence saying this method was skipped or did not apply.
- **Identifiable or not.** The test is what the words point at, not how many there are: "the export flow" names a thing, "improvements" or "quick wins" names only a quality. Being inside a repository does not settle it. If several readers would pick different subjects, ask one question, and keep "surprise me, you choose" as a real option, not a fallback.
- **Ask only for subject and substance.** Audience, constraints, tone, success criteria and solution direction belong to `brainstorm`; asking them here narrows the space before it is explored. Needing more than about three questions is a sign the person already has an idea and wants `brainstorm`.
- **Substance check when there is no code or document to read.** Would replacing one piece of the stated context with its opposite change which ideas win? If not, the context is too thin: ask for a link, a draft or a few lines on the current state. A shrug is an answer; note that context is thin and generate more broadly.
- **Improvement or invention.** If each idea changes a thing that is already defined, continue below. If each idea is a whole new thing (a product, a game, a venture, a story), the method changes: read `references/inventing-something-new.md` before grounding.
- **Read the size words.** "Polish", "quick wins", "small fixes" lower the volume and waive the ambition floor, nothing else. "Go deep" raises the effort and beats a size word in the same request. A number is a total across all frames, not per frame; "top 3", or any number too small to spread over the frames, limits the survivors and leaves generation alone.
- With several agents, say in one line what will be launched before launching it, so the cost is visible.

## 1. Ground before generating

- Read the evidence: the code, the product, user feedback, analytics, the backlog, competitors' public material, past decisions and rejected ideas. Ideas that ignore what already exists or was already tried are noise.
- **Sort what the person handed you.** A file that ideas must obey (a spec, a list of feedback to address) is a constraint. A file of gathered evidence (a survey, interview notes, a research export) is background: it may support an idea but must not veto one or drag ideation toward whatever was loudest in it. Each file takes one role. Keep the two groups visibly separate in anything passed to generators.
- Note constraints already stated: budget, time, team, platform, what must not change. Do not go fishing for more.
- If one source fails (no network, no tracker access), say so and continue with the rest. Detail on reading issue trackers, research files and web sources: `references/grounding-sources.md`.

## 2. Split the subject into axes

Frames decide how to think; they do not decide what part of the subject gets thought about. Left alone, every frame lands on the most salient reading and the rest goes unexamined. Before generating, name three to five axes of the subject:

- drawn from the grounding, not a stock template; non-overlapping, so an idea sits on one; at the same level; in the subject's own vocabulary.
- not only components. "Who acts" or "what compounds over time" cut a subject in ways a component list never shows. If the axes read like a directory listing, redo them.
- Skip this when the subject is atomic (a name, a tagline, one small fix) or when the person said "surprise me", and say that it was skipped.

## 3. Diverge with different frames

Generate from several frames, each producing its own batch, so they cannot converge. A frame is a starting bias: follow a good thread that crosses into another.
- **Pain-first**: the worst moments users report; remove each.
- **Inversion**: how would we make this worse? Then reverse each answer. Or remove or automate the painful step.
- **Assumption-breaking**: what is treated as fixed that is really a choice? Reframe one level up or sideways.
- **Constraint shifts**: 10× the users, zero budget, one week, offline only, no UI. Keep the resulting design even if the shift is unrealistic.
- **Analogy**: how does another domain solve the same shape of problem? Go past the first analogy; keep one only if the structure matches, not just the vocabulary.
- **Subtraction**: what could be removed to make it better?
- **Leverage**: what small change unlocks many others?
- **Wild card**: ideas that would be embarrassing to propose; some are the good ones.

Rules that make the batches worth filtering:
- **Every idea states what it rests on**: a line you read and can cite, named prior art with its source, or an argument written out in full. No basis, no idea. Cite only what you opened yourself in this session; a summary of the evidence orients but is not a source.
- **The first ideas in a frame are warm-up.** Keep them only if they still earn a place once the less obvious ones exist. An idea that would fit a generic article on the topic gets sharpened with evidence or dropped.
- **Ambition floor**: would a team stop to discuss this? If not, drop it, unless the request was for small fixes.
- **Stay inside the subject and the asked scope.** Bold extensions are fine; replacing the subject is not. If the person named one flow or section, be ambitious within it; widening to the whole product is a miss even when the idea is good.
- Spread each frame's ideas across the axes and tag each idea with its axis.
- **Generate everything before judging anything.** Criticism during generation kills the unusual ideas first.

With several agents (`parallel-agents`): one frame per agent, the same grounding text for all, the frame and task last. Do not pack frames into fewer agents to save cost; each agent's checking effort then spreads over more ideas. With "surprise me", each frame picks its own subject from the grounding, and the combinations across frames are the main product.

After the batches: merge duplicates, then look for ideas from different frames that combine into something stronger. Count ideas per axis; for an empty axis run one small extra batch aimed at it (two axes at most), and report any axis still empty. Save the raw list before filtering on a long run, so a lost context does not lose the expensive part.

## 4. Converge with explicit criteria

- **Give the refuting to a reader who did not write the ideas.** Whoever generated or merged the list is anchored on it. When a second agent is available, hand it only the grounding and the candidates, none of the generation history, and ask it to refute: does the basis support the claim, does the quoted line exist, is the prior art real and truly analogous, does the argument hold. It knows nothing you do not tell it, so pass on any waiver (for example the ambition floor on a small-fixes request). You make the final cut and may overrule it, with the reason written down. Alone, do this pass yourself and say the check was not independent.
- Reject with a one-line reason: too vague, not actionable, duplicate of a stronger idea, basis missing or refuted, cost out of proportion, already covered, replaces the subject, overruns the asked scope.
- Score survivors on criteria stated up front: fit with the evidence, strength of basis (cited evidence above prior art above argument, all else equal), expected value, novelty, effort, leverage on later work, reversibility. Then look at the set: when candidates are close, prefer the one on an under-represented axis.
- Do not invent replacements while filtering. If fewer ideas survive than asked for, report the smaller number; do not lower the bar. If too many survive, run a stricter second pass.
- **When the person waives the cut** ("don't filter", "give me fifteen"), the waiver covers the cut, not the basis. Keep weak ideas in, each marked weak with its reason. Never split one change into two entries or relabel a duplicate to reach the number. Open with how many distinct ideas stand on the evidence; if the number asked is higher, fill the rest in a separate group headed as weaker or without evidence, each entry saying what would have to be checked.

## 5. Hand over

- A short ranked list (three to seven, or the number asked for), each with: the idea in one sentence, what it rests on, the main risk including any weakness the check found, rough complexity, the cheapest next step to test it. Then the rejects in one line each, and any axis left empty, so the person sees the space was explored.
- **Short of time** ("in ten minutes", "before the call"): the reply is the list. At most one line before it (the count), one line per idea with its pointer, then one line offering the rejects and the details. Nothing addressed to anyone but the person, no top-pick essay, no record file unless asked. Count the words before sending: a ten-minute read is under about 400.
- For a substantial run, write the full record to a file (grounding, axes, ranked ideas, rejects) and show only the ranked titles, the top pick and the path in chat. Put it with the project's documents, or in a temporary location for a subject unrelated to the repository, and say which. No status field: the file is a snapshot, not a tracked item. A recent record on the same subject is a reason to offer continuing it, adding to its ideas and rejects.
- With five or more survivors, one small two-axis map of the set helps the choice more than any single card; say the positions are a judgment. Illustrate an idea only when two readers would picture it differently from the prose.
- Expect "let's discuss these first": comparing and merging are normal outcomes. A merged idea replaces its sources with one entry and a combined basis.
- To take one forward, pass `brainstorm` the idea's own substance (description, basis, why it matters, known trade-offs) plus a pointer to the record, not the whole list. Do not jump from an idea to `plan`. Outside software, a ranked list can be the end.
- Called by another skill with nobody present: ask nothing, return blocked if no subject was given, and never pick a surprise on the caller's behalf.

## Success criterion

The person sees at least one idea they would not have had alone, and can tell from the evidence why each top idea beat the others. Every survivor has a basis that was checked, every reject has a reason, and gaps in coverage are stated.

## Out of scope

- Refining a chosen idea into requirements: `brainstorm`. Building alternatives to compare: `prototype`.
- Judging one proposal or adoption question: `challenge-audit`. Product direction over months: `product-strategy`.
- Running the agents themselves (isolation, briefs, collecting results): `parallel-agents`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
