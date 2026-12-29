# Deepening a plan

A second pass that strengthens the weak parts of a plan that already exists. It is targeted: the goal is a plan that is stronger in named ways, not a longer one and not a rewrite.

## When to run it

- Asked for by name ("deepen the plan"). Words like "strengthen" or "gaps" aimed at one section are an ordinary edit; do that edit instead.
- On your own draft before hand-off, when the work is risky or cross-cutting, or when the plan was built on thin local evidence (few direct examples in the code) or on outside research the code cannot confirm. Those are the cases where a claim about how the system behaves is most likely an assumption.
- A small, low-risk plan usually needs none. Say the check passed and move on.

## Find the weak sections

Go section by section and count the problems that apply. Weigh decisions, tasks, cross-cutting impact, risks and open questions more heavily. Pick the two to five worst sections (one or two for a small plan) and leave the rest alone.

- **Requirements**: vague, or not traceable to tasks; success criteria that nothing downstream reflects.
- **Research and sources**: a pattern or lesson is cited but shapes no decision, task or check; risky work with no grounding; generic advice not tied to this repository.
- **Decisions**: no reason given; no rejected alternative; an obvious fork the plan never mentions.
- **Open questions**: a product question hidden as an assumption; a planning question pushed to implementation; a deferred item too vague to act on later.
- **Tasks**: order unclear; file or test paths missing; too large, too vague, or split into micro-steps; scenarios that do not name input and result, or skip a failure path the task builds; verification that is not an observable outcome.
- **Cross-cutting impact**: affected entry points, callbacks or parallel surfaces missing; weak integration coverage for work that crosses layers.
- **Risks**: a named risk with no decision. Mitigated, or accepted with a reason, both count as decided; only "mentioned and left" is a gap.

## Strengthen them

Say which sections you are strengthening and why before starting. Read the source document again before reaching for outside research; prefer evidence from the repository over general advice, and official documentation over summaries when the question is how a library behaves. If several agents investigate, use the fewest that cover the gap, give each one section and one specific question, and ask for findings that change the plan, with no code (`parallel-agents`).

When the person already owns the plan and asked for the pass, show each set of findings and let them accept or reject it before you change anything. If they accept none, leave the plan untouched.

Rules while editing:

- Each finding is a claim. One that would add a mechanism must pass the test for unrequested additions in the main file; one that fails goes on the *considered, not built* list.
- Strengthen a rule where it is stated in full; elsewhere cite it. Copying it into another section is how contradictions start.
- Cutting counts. Collapsing a sentence that carries three ideas, dropping a hedge, deleting superseded text: a shorter section with no contradiction is a stronger one.
- Never renumber task identifiers. This pass is where it most often happens by accident.
- A settled decision may gain a reason or a conflict note; it is never removed or reversed here.
- Do not add code, command recipes or a "research insights" block under every section.
- A finding that would change product behaviour or scope is not yours to decide: record it as an open question and point to `brainstorm` if it defines the product.

Finish by confirming three things: the plan is stronger in ways you can name, it still stops at planning, and the decisions from the source survived.
