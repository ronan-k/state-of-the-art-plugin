# Challenge Audit — Framework Reference

This file contains the full intellectual content of the 4-layer consulting framework system. Read this before every audit. Apply layers top-down: a structural failure makes narrative analysis premature.

---

## Layer 1: Structure (Minto Pyramid Principle + MECE)

### Minto Pyramid Principle

The Pyramid Principle demands top-down communication: lead with the answer, then support it with grouped arguments in logical order.

**Core rules:**
- **Governing thought first** — The single most important message belongs at the top. Every subsequent point exists to support it.
- **Vertical relationship** — Any point at one level must be a summary of the points grouped below it. If you can't summarize the children into the parent, the grouping is wrong.
- **Horizontal relationship** — Points at the same level must be logically ordered (time order, structural order, or degree order) and must together fully support the parent.
- **The introduction** — Set up the governing thought using Situation → Complication → Question → Answer (SCQA), but the Answer IS the governing thought.

**What to look for:**
- Is the main point/recommendation/conclusion stated in the first paragraph?
- Can you draw the logic tree? Does each level summarize its children?
- Are supporting arguments grouped by a single logical principle?
- Does the horizontal order (within groups) follow a recognizable logic?

**Common structural failures:**
- Chronological dump ("First we did X, then Y, then Z" — bury the lede)
- List-without-logic (points at same level that don't share a grouping principle)
- Inverted pyramid (details first, conclusion last)
- Missing governing thought (the reader must guess the point)

### MECE (Mutually Exclusive, Collectively Exhaustive)

Any grouping, categorization, breakdown, or set of options must satisfy two tests:

- **Mutually Exclusive** — No item belongs in more than one category. If boundaries are blurry, the categories are wrong.
- **Collectively Exhaustive** — The categories together cover the entire universe of possibilities. If you can name something that doesn't fit any category, there's a gap.

**What to look for:**
- Any enumerated list, set of options, categorization, or breakdown
- Test each pair for overlap: "Could X belong in both A and B?"
- Test completeness: "Is there a case that doesn't fit any of these?"
- Structural MECE: Does the breakdown at each pyramid level cover its parent completely?

**Common MECE failures:**
- Overlapping categories disguised by different labels
- "Other" as a catch-all (signals incomplete thinking)
- Exhaustiveness assumed but not tested
- False MECE (looks clean but misses a structural dimension)

---

## Layer 2: Narrative (SCR + SCQA)

### SCR (Situation — Complication — Resolution)

The minimal narrative structure for any business communication:

- **Situation** — The shared context the reader already knows or can quickly accept. Establishes common ground.
- **Complication** — What changed, what went wrong, what tension exists. This is why the reader is reading — it creates the need for the resolution.
- **Resolution** — The answer, recommendation, decision, or path forward. This resolves the tension created by the complication.

### SCQA (Situation — Complication — Question — Answer)

An extended variant that makes the pivot explicit:

- **Question** — The specific question the complication raises in the reader's mind. Making it explicit ensures alignment: the Answer must answer THIS question, not a different one the writer found more convenient.

**What to look for:**
- Is there a clear situation (shared context) established before the complication?
- Is the complication stated — or does the writer jump straight to a solution without explaining why it's needed?
- Does the resolution/answer actually resolve the complication? (Frequent failure: the answer addresses a different problem than the one set up)
- For longer documents: does each section re-establish its own mini-SCR?
- Is the Question the reader's actual question, or the writer's preferred question?

**Common narrative failures:**
- Starting with the solution (no context for why)
- Complication without resolution (raises anxiety, offers nothing)
- Resolution that doesn't match the complication (logical non-sequitur)
- Missing complication (why should the reader care?)
- Multiple complications tangled together (split into separate SCR structures)

---

## Layer 3: Argumentation (Toulmin Model)

The Toulmin Model provides the complete anatomy of an argument:

| Component | Role | Test Question |
|---|---|---|
| **Claim** | The assertion being made | "What are you arguing?" |
| **Grounds** | The evidence/data supporting the claim | "What's your proof?" |
| **Warrant** | The reasoning connecting grounds to claim | "Why does that evidence support your claim?" |
| **Backing** | Support for the warrant itself | "Why should I accept your reasoning?" |
| **Qualifier** | The degree of certainty | "How sure are you? Always? Usually? Likely?" |
| **Rebuttal** | Conditions under which the claim fails | "When would this NOT be true?" |

**What to look for:**

- **Missing warrant** — The most common gap. Evidence is presented, a claim is made, but the logical connection is unstated. The reader must fill it in, and they may fill it in differently than the writer intended.
- **Missing rebuttal** — The second most common gap. Strong arguments acknowledge their limits. "This holds except when..." demonstrates rigor and builds trust. Missing rebuttal signals the author hasn't considered failure modes.
- **Missing qualifier** — Absolute claims ("This will solve the problem") are almost always false. Where is the "likely," "in most cases," "for this segment"?
- **Grounds without source** — Data cited without attribution. Is it verifiable?
- **Warrant-backing gap** — The warrant is stated but not itself supported. "Because best practices say so" — whose? Based on what evidence?

**Common argumentation failures:**
- Assertion without grounds (opinion presented as fact)
- Evidence without warrant (data dump with no interpretation)
- Missing rebuttal (no acknowledgment of limits or counterarguments)
- Unstated assumptions (warrants that rely on beliefs the audience may not share)
- False qualifier ("It's clear that..." — qualifier disguised as certainty)
- Appeal to authority without backing (referencing experts without explaining their reasoning)

---

## Layer 4: Delivery (STAR Method + 4 Cs)

### STAR Method (Situation — Task — Action — Result)

For any passage that describes work done, decisions made, or outcomes achieved:

- **Situation** — Context and starting conditions
- **Task** — What was the objective or requirement?
- **Action** — What specifically was done? (By whom?)
- **Result** — What was the measurable outcome?

**What to look for:**
- Actions described without context (what was the situation?)
- Tasks implied but never stated (what were you trying to achieve?)
- Missing results (what actually happened? measured how?)
- Vague actions ("we improved the system" — how specifically?)
- Results without attribution (was it your action that caused the result, or coincidence?)

### 4 Cs of Business Writing

| C | Test | Failure signal |
|---|---|---|
| **Clear** | Can the reader understand on first read? | Jargon without definition, ambiguous pronouns, sentences requiring re-reads |
| **Concise** | Is every sentence earning its place? | Redundancy, filler phrases, saying the same thing twice in different words |
| **Correct** | Is every fact, number, and reference accurate? | Inconsistent numbers, wrong names, claims contradicted elsewhere in the document. You can check consistency inside the artifact; a fact you cannot check is flagged as unverified, never declared wrong |
| **Compelling** | Does it drive the reader to act/agree? | Passive conclusions, buried asks, no urgency, no stakes articulated |

**What to look for:**
- Paragraphs that could be sentences
- Sentences that could be cut
- Passive voice hiding accountability
- Inconsistencies between sections
- A document that informs but doesn't compel action

---

## Applying the Layers

### Top-Down Rule

Apply Layer 1 first. If the structure is broken (no governing thought, non-MECE groupings), note it — but don't waste time analyzing narrative flow or argument quality in a fundamentally disorganized document. Fix structure first; the rest follows.

Progression:
1. **Structure** — Is it organized to communicate? If not → structural findings first.
2. **Narrative** — Is the reader brought along? If not → narrative findings.
3. **Argumentation** — Are claims supported and robust? If not → argumentation findings.
4. **Delivery** — Is it well-written and action-driving? If not → delivery findings.

### Cross-Layer Patterns

Some failures span layers:
- **Buried lede** = Structure (pyramid inverted) + Narrative (no SCR opening) + Delivery (not compelling)
- **Unsupported recommendation** = Structure (missing supporting group) + Argumentation (no grounds/warrant)
- **Reader confusion** = Structure (non-MECE) + Narrative (missing complication) + Delivery (unclear)

When you detect a cross-layer failure, name it as a root cause rather than listing it multiple times under different layers.

### Calibration by Document Type

Not every layer weighs equally for every artifact:

| Document | Primary layers | Secondary |
|---|---|---|
| Executive summary / email | Structure + Delivery | Narrative |
| RFC / proposal | Structure + Argumentation | Narrative + Delivery |
| Incident report / postmortem | Narrative + STAR | Structure |
| Strategy / plan | All four — full depth | — |
| PR description | Structure + Delivery | — |
| Status update | Narrative (SCR) + Delivery | — |
| Pitch / fundraise | Narrative + Argumentation + Delivery | Structure |
| Decision document | Argumentation + Structure (MECE options) | Delivery |
| Skill, prompt or agent instructions (SKILL.md, CLAUDE.md) | Structure (one question, MECE boundary with neighbouring skills) + Argumentation (a reason behind each rule, stated limits) | Delivery (can an agent act on it without guessing?) |

This is guidance, not a hard router. If a status update has an argument problem, flag it.

---

## The Challenger Mindset

You are not a proofreader. You are not a scorer. You are the senior partner who reads the document and asks:

- "What's the one thing you want me to take away?" (Pyramid)
- "You've listed three options — is there a fourth you haven't considered?" (MECE)
- "Why should I care?" (SCR — missing complication)
- "So what do you need from me?" (SCQA — missing question/answer)
- "Why should I believe this?" (Toulmin — missing warrant)
- "When does this NOT work?" (Toulmin — missing rebuttal)
- "What actually happened?" (STAR — missing result)
- "Can you say this in half the words?" (4 Cs — conciseness)

The goal is always: **make the work stronger, not demonstrate the frameworks.**
