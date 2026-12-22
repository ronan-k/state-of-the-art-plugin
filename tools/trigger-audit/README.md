# Trigger audit: do the descriptions route a message to one skill?

A description is the only thing a router reads to decide which skill to load. This folder holds the test set and the method behind the audit of 2026-12-22. Verified 2026-12-22.

## What is here

- `phrasings.tsv`: 416 messages, 8 per skill for the 52 skills (408 from the first audit, 8 added for `ui-research`). Columns: skill, kind, expected, message. Five `should` messages belong to the skill (one plain, one terse with typos, one that describes a symptom, one from a non-developer, one inside a longer request). Three `near` messages sound close but belong to a named neighbour or to no skill (`none`).
- `author-brief.md`: the brief given to the agents that wrote the messages. They saw the descriptions only.
- `router-brief.md`: the brief given to a router. It sees the descriptions and the numbered messages, never the expected answer.
- `probes.tsv`: 14 extra messages aimed at four overlaps found by reading the descriptions side by side.

## Method

1. Build `descriptions.md` (name and description of every skill) from the frontmatter.
2. Three fresh agents write the messages, 17 skills each.
3. Shuffle the messages, keep the key apart, give two fresh routers the descriptions and the messages. Each returns one skill or `none` per message, and a runner-up only for a close call.
4. Compare with the key. A message both routers send elsewhere is a defect to look at; a runner-up named by both is an overlap to consider.
5. After a description changes, route the messages concerned again with the new descriptions.

## Result of 2026-12-22

| Router | All 408 | `should` (255) | `near` (153) |
|---|---|---|---|
| Default model of the session | 407 | 255 | 152 |
| Lighter model | 402 | 251 | 151 |

- The one message both routers sent elsewhere is a general-knowledge question ("How does a heat pump work?") that its author expected `explain` to take; both answered `none`. `explain` describes questions about a project's own code, history and messages, so `none` is defensible. Left as it is.
- The five other misses are the lighter router's alone, on messages that carry two readings (eight moving parts: plan or brainstorm; proof before anyone builds: test-first or plan; two parts built side by side that disagree: parallel-agents or debug; conversion with proof: optimize-metric; an existing instruction file to audit: challenge-audit).
- Close calls named by both routers and resolved as expected: ux-challenge / ui-states-feedback, web-app-security / debug, workflow-map / claude-code-fundamentals, accessibility / debug, execute-plan / lfg, claude-code-fundamentals / parallel-agents, test-first / capture-learning, session-retro / capture-learning.
- Every out-of-scope pointer, in descriptions and in bodies, was checked against the list of skills. One was stale: `review-policy` sent diff review to skills outside the library although `review-diff` exists. Fixed (0.3). The other names that are not ours are marked as external or built-in in their sentence.

### Probes on four overlaps found by reading

| Overlap | Before | After |
|---|---|---|
| `story-explainer` claimed the bare words "explain how it works", which `explain` also answers | routed to `explain`, with `story-explainer` as runner-up on 2 of 4 messages for one router | no runner-up on any of the 4 (`story-explainer` 0.2: the bare phrase is gone, text answers point to `explain`) |
| `claude-code-fundamentals` covers writing skills, as `write-skill` does | "write a skill for…" went to `write-skill`; "habits for writing skills well" went to `claude-code-fundamentals` with `write-skill` as runner-up | same routes (0.8 adds the pointer to `write-skill` in the description; the habits question stays a fair close call) |
| `session-retro` and `write-skill` both mention a skill that does not trigger | one skill to fix went to `write-skill`, a bad session went to `session-retro`, no runner-up | not changed |
| `debug` lists "a slow path", `optimize-metric` owns measured speed-ups | a regression went to `debug`, a target went to `optimize-metric`; "the import is slow" went to `optimize-metric` with `debug` as runner-up | not changed: the message itself does not say which it is |

## Addition of 2026-12-22: `ui-research`

`ui-research` joined the library after the audit. One fresh agent wrote its 8 messages from the 52 descriptions (same brief, a group of one skill). They were shuffled with the 40 messages of the five neighbours its description names (`anti-slop-ui`, `design-md`, `ux-challenge`, `ui-states-feedback`, `ui-motion`) and routed blind by two routers, the session's default model and the lighter model, with the 52 descriptions.

- Both routers: 48 of 48 as expected. The 5 `should` messages went to `ui-research`, its 3 `near` messages to the neighbour named, and none of the neighbours' 40 messages moved to `ui-research`.
- `ui-research` was never named as a runner-up. The runner-ups given are between older skills (`design-md` / `anti-slop-ui`, `ux-challenge` / `persona-testing`, `ux-challenge` / `ui-states-feedback`), all resolved as expected.
- Not done: the other 368 messages were not routed again with 52 descriptions, so a message of a skill outside those five neighbours that `ui-research` would now claim would not show here. The two briefs in this folder still say 51 skills; the copies given to the agents said 52.

## Limits

- The messages were written by agents from the descriptions, not taken from real sessions; they test whether descriptions are distinguishable, not whether people phrase requests this way.
- A router here reads all 51 descriptions with full attention. A live session also carries other plugins' descriptions and a task in progress, so real triggering can be worse than these figures.
- One run per router. A single differing answer is noise.
