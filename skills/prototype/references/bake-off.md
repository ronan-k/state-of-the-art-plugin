# Running a bake-off

A bake-off is exploration before commitment. Its value comes from real independence and an honest comparison, not from the number of options.

## The brief

- Settle before generation: goal, constraints, decisions already made, sources to read, the fidelity expected, the criteria, and the budget.
- Keep unknowns as unknowns in the shared brief. An assumption that suits one solution belongs to that candidate; writing it into the brief narrows the whole field.
- No private rubric. A correctness requirement that candidates were not told about is unfair, and changing criteria after seeing entries picks the winner by hand.
- Ask the person only for what a fair comparison cannot do without.

## Candidates

- Start three, and allow one extra launch to replace a failure or to cover a dimension nobody explored. The extra one must not see the others either.
- Each candidate gets the full brief and grounding, and returns its work to you instead of writing into shared files. See `parallel-agents` for isolation mechanics.
- Ask for: the distinguishing mechanism, the evidence and assumptions behind it, the trade-offs that matter, and the approaches it rejected. Tell candidates to stop once the mechanism is concrete enough to compare. Routine detail waits, unless it could change feasibility or the choice.
- Different models across candidates help divergence but are optional. Fresh contexts are not optional. If you cannot get them, say the bake-off is incomplete and offer an ordinary single-author comparison without calling it equivalent.
- Count candidates from what actually came back. An announced launch or a promised file is not a candidate.
- Independent attempts may converge. Compare mechanisms, not labels: two differently named entries can be the same idea. Agreement is not proof, and difference alone is no reason to restart.
- One surviving mechanism justifies a selection only when evidence shows why the alternatives cannot meet the brief.

## Judging

- Read every candidate in full before choosing.
- Give the independent reviewer the brief, the criteria and the candidates under neutral labels. Withhold your ranking. `challenge-audit` is a suitable lens for that reviewer.
- Ask the reviewer which assumptions would change the ranking if false. Candidates often inherit the same premise from the brief, so their agreement does not confirm it.
- When you and the reviewer disagree, go back to the sources. Missing evidence calls for checking, not for more opinions.
- The reviewer advises. You still own the selection and the check below.

## Verifying the synthesis

- Verify the final artifact, including anything you merged in after judging. A blend of two good candidates can be incoherent.
- Look for the concrete case that would break a required guarantee or overturn the choice, work it through, and show the check and its result. Finding no counterexample is not proof.
- For each premise the decision hinges on, name the evidence you inspected in this session. Code shows that a service is called, not what that service guarantees. Remembered documentation and a reviewer's assertion are not evidence.
- If a decisive premise stays unsupported, report "unresolved" and name the dependency. A provisional preference may accompany it but is not a winner. A caveat cannot rescue a verdict whose reasoning failed, and delivering a weaker guarantee does not meet the original brief.
- If evidence overturns a premise, correct the brief and reassess every candidate it touches.
- Claims about speed or load need measurement (`optimize-metric`). Claims about feel need a prototype someone uses.

## Reporting

State the outcome (selected, unresolved or incomplete), the brief, the chosen approach and the decisive reasons, what was borrowed and from which candidate, why the others lost, the checks performed, what evidence is still missing, and which candidates dropped out. Do not replace the substance of the comparison with a score total. When only the person's preference can decide, return that question instead of inventing a winner.
