# Refine loop: critic prompt, rubric and stop rules

The loop of `SKILL.md` step 4, made runnable. Applies to a page, a screen or a 3D scene. The critic is a separate agent with a fresh context. A cheap model is enough for the critic when it is given this rubric and screenshots; use the strong model only for the builder's hardest fix.

## 1. Setup (before the first build)
- Write the **target** in one place: the reference images or a 3-line description of the look, the five rubric criteria below and the banned list from `DESIGN.md`. The critic gets these and nothing else (never the code, the plan or the builder's own notes).
- Define the **fixed shots**: for a page, 1440 and 390 wide, above the fold and full page; for a scene, three named camera poses (overview, close-up, worst-looking place). Same shots every round, so scores compare.
- Run the **mechanical checks** first (section 3). A failed check goes back to the builder without spending a critic call.

## 2. Critic prompt (paste, fill the brackets)
```
You are a hard-to-please art director. You have never seen the code or the plan.
Look only at the attached images. Target look: [target].
1. Score 1-10 on: type, spacing, colour, layout, depth/materials, motion-or-life (say "not visible" if a still hides it), and "would a stranger believe this is a shipped product?".
   Use the full scale: 6 is a competent template, 8 needs a detail that surprises, 10 is a reference worth copying.
2. List the 5 most visible defects, worst first, each as: where (screen region or object), what is wrong, the concrete fix (a value, a shape, a layer, not "improve").
3. Name 3 patterns shared with a default AI-built page or a default AI-built scene.
4. Say which ONE change would raise the score most.
Do not praise. Do not suggest more than 5 changes.
```
**The critic names defects and what is missing; it does not prescribe the replacement style.** A critic that writes "use a grotesk on a cool grey ground" pushes the builder from one default to the next default (measured below). The builder picks each fix from the references and `DESIGN.md`, and the critic only checks the result. In the critic prompt, change item 2 to: "each as: where, what is wrong, what a better version would show (an effect, not a value)".
For a second version, show the critic both images in random order and ask "which is better, and what does the loser still lack?" A pairwise answer is steadier than two absolute scores.

## 3. Mechanical checks (no model needed)
Run them on the built page, from a script, before any critic call:
- Palette and fonts: read the computed `font-family`, `background-color` and accent colours of the page. Fail if the page is a serif on a cream or off-white background with a terracotta or orange accent, or an indigo or purple gradient, or three equal cards in a row: those are the defaults and the agent did not choose them (reported failure: a first build that followed the skill still landed on cream, serif and terracotta).
- Overflow: no horizontal scroll at 390 wide; no console errors.
- Scene: the same `renderAt(t)` twice gives identical pixels; the slowest shot's frame time is under budget.
- Image of the final state exists: the last edit has a screenshot taken after it. A fix that was never looked at counts as not done.

## 4. Round rules
1. Builder reads the critic's list, fixes the top 3 defects only, and takes the same shots again. Fixing everything at once breaks more than it repairs.
2. Fresh critic (new agent each round) scores again.
3. **Keep the best version, not the last.** Tag each round's files; if a round scores lower, restore the previous one and change the plan.
4. Stop at: every score 8 or more and a pairwise win over the previous round, or **3 rounds**. Measured in a vision-guided refinement study: most of the gain comes in the first cycle, later ones add less, and the critic does the work (refining without one gained a fraction). A fourth round is rarely worth its tokens.
5. If the same defect is named in two rounds in a row, the cause is not a detail: the target is unreachable with these assets or the structure is wrong. Rewrite the target or the structure instead of polishing.
6. Refinement loops let code quality decay (reported: visual scores rose while code quality fell). After the last round, run one cleanup pass that must leave the screenshots unchanged (pixel diff under the agreed threshold).
7. Final report: first and last image of every shot side by side, the score table per round, what each round changed, and the defects still open.

## 5. What a first run measured (two small use cases, cheap models, one fix round)
- Stylised 3D scene: one round fixing the critic's top 3 (rock strata, soft shadows, haze on the horizon) moved a pairwise judge from 4 to 6 out of 10. Gains came from environment and grounding, not from more objects.
- Landing page: the same round **lowered** the score from 6 to 5. The critic's literal fixes swapped a cream serif page for a grey grotesk page (the next default) and added a generic drop shadow. A rule that keeps the best version caught it.
- Both first builds skipped the fresh reviewer and never opened the references when the loop was left to the builder. The critic call must be a separate step the orchestrator runs, not an instruction inside the builder's task.
- A decorative element added to fix one defect (a ripple ring on water) came out broken and visible. Look at the new element at 100% before the round counts.
- Second attempt on the landing page, restarted from the first build with the new rules (signature element = a live route map, palette and type from two stated references, critic defects fixed without changing system): 6 to 7 out of 10 against the first build, and visibly less generic. Open gaps it still had: an abstract map with unlabelled shapes, no proof near the fold, a label overlapping a marker. The builder still cited references from memory instead of opening them.
- Score ceiling: after round 1 both stayed at 6 out of 10 for "shipped, distinctive". Polish fixes cannot cross that line. The next gain needs a structural lever: one **signature element** the page or scene is built around (a live route map for a field-sales tool, a lit interior or animated water for a diorama), chosen in the target, not in the critique.

## 6. Reference duel (when a real reference image exists)
Seen in shared agent builds, not yet benchmarked here: the critic gets the reference photo or screenshot and the capture, in random order, and answers "which is the reference, which is better, what is the main gap". The loop ends when the critic can no longer tell them apart or prefers the capture, or at 3 rounds. It names one gap per round, which keeps the fixes small. A first agent draft of a rich subject is usually a toy: put the required detail count in the brief (number of parts, props per zone) and check it by counting objects in the scene, not by eye.

## 7. Cost
- Builder: the mid-tier model; critic: the cheap model; one image per shot, not whole-page captures at 4x.
- Cap images at the fixed shots. Cap rounds at 3. Cap the target scope: one place, one mechanic, one mood. A narrow target costs fewer rounds than any clever prompt.
