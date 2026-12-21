# The written design: what earns a place, and the checks before handover

Three readers use the document: the planner, who must not have to invent behaviour, scope or success criteria; the reviewer, who needs to tell settled choices from open ones; and someone months later asking why this exists. A section is included only when it serves one of them. A thin conversation produces a thin document; do not add sections to make it look substantial.

## Does it need a file at all?

A file is earned by structural decisions, scope boundaries or acceptance criteria that later readers will refer to, or by the person asking. Test with a small case: "retry here or let the caller retry?" answered in one exchange needs no document; the decision travels in the plan request or the commit message. A feature with several actors, contested scope and conditional behaviour does need one.

## Always present

- **Summary:** what is proposed, one to three lines, forward-looking.
- **Requirements:** what must be true, numbered so others can cite them, grouped by concern rather than by the order they came up. A long flat list usually hides groups.

A requirement commits only what they asked for, what that needs in order to work, or a safeguard without which the goal fails. An audit trail, an alert or a switch nobody raised goes under deferred scope or open questions, not into the commitments.

## Include when it carries something

- **Problem:** the situation, the moment of pain and what it costs, when the why needs more than a sentence. It looks backward and never restates the proposal; the summary looks forward and needs no backstory. Mixing them makes both feel redundant.
- **Objective versus means:** when the request arrived as an approach ("move X to Y"), write the outcome it serves as the objective and the approach as the means. An objective should still read as the goal under a different implementation.
- **Decisions:** each in a line with its reason, marked as decided by them (and over what) or as your call. Point to the requirements it governs instead of writing the rule out again.
- **Actors and flows:** when several parties or several steps are involved. If you leave flows out of something behavioural, say why.
- **Examples of conditional behaviour:** whenever a requirement has a "when X, then Y" shape; that is where ambiguity bites hardest.
- **Success criteria:** only signals the requirements do not already carry (a threshold, a quality bar).
- **Scope boundaries:** tempting non-goals. For a product, separate "later" from "not what this product is".
- **How this fits with the rest:** when a larger request was split, name the one part this covers and list the others as current understanding, with their relations (depends on, enables, independent), not as a roadmap.
- **Assumptions and dependencies; sources** a planner reading cold would be helped by. Not a log of what you glanced at.
- **A picture** when the thing has a structure worth showing (a flow, a lifecycle, a before and after of data, a screen layout). Decide on whether the structure exists, not on whether your prose feels clear. The text stays complete without the picture; a rough layout sketch is captioned as directional.
- **Open questions:** split into "blocks the plan" and "left to the builder".

## Keeping it tight

- Lead each section with the decision or outcome, then the reason.
- A requirement is one sentence of intent plus at most one qualifier. If it would spell out two outcomes, state the intent and send the fork to open questions.
- Keep the precise parts exact: names, dates, thresholds, conditions. Trim the connective tissue around them, never the precision.
- One home per rule. State a check or a limit in full once, on its requirement, and cite it elsewhere. Unlinked copies drift, and nothing says which one wins.
- Resolve in place. When a later decision answers a parked question, rewrite the original entry. Stacked question-then-resolution layers hide which text is live; version history keeps the past.
- When adopting an outside standard or guide, state the commitment, cite it and record only your deltas. Do not summarise it.
- No process notes (when it was captured, which step comes next) and, unless the brainstorm is itself a technical decision, no libraries, schemas, endpoints or file layouts.
- Run the prose through `plain-writing`.

## Four checks on the file as written

1. **Complete:** no placeholders or half sections; every open question is classified.
2. **Consistent:** objective, requirements, flows, examples and scope do not contradict each other. A sentence carrying two parentheticals, or a rule stated in full twice, is a warning sign. A colleague who was not there could say what the work is after reading the objective alone.
3. **Focused:** one coherent piece of work. Neighbouring work appears only as context, deferred or excluded.
4. **Plannable:** a planner could decide how to build it without inventing behaviour, scope, actors or success criteria.

Fix a failure yourself when the fix keeps what was settled. When a fix would choose or change behaviour or scope, ask one targeted question. If the person is not available, leave the design marked blocked rather than letting the plan invent the answer.
