# showcase-parity: eval results

## Round 1, 2026-12-22, skill version 0.5

Setup: the four existing cases, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random per case. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader per case (labels A and B, steps that read skill files removed from the trace). **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `brief-for-3d-showcase` | a brief for an agent: explorable harbour town plus a 60-second flight | 5/5 | 0/5 | 405 / 286 |
| `film-vs-live-gap` | a plan: the trailer looks better than the live page | 5/5 | 0/5 | 586 / 481 |
| `live-looks-like-a-game` | a plan: make the live page look like a shipped game | 3/4 | 1/4 | 461 / 536 |
| `stylised-not-realistic` | a plan: animated-game look, not realism | 4/4 | 1/4 | 576 / 357 |
| **Total** | | **17/18** | **2/18** | |

**Verdict: separated on all four cases.** Status moves to `active`, with the limits below.

What the with-skill runs had and the baselines did not:
- Brief: sizes in real units, a floor of small details per zone, three viewing distances, a render contract (a ready signal and a frame for a given time), and a defect hunt on images. The baseline left scale, density and the render hook to the agent.
- Film against live: the film captured from the live page itself, named reference views compared at full size, a table of every setting that differs with its cost, a seeded free-camera audit by a judge that did not build the scene, and a report that leads with the strongest and the weakest view. The baseline merged the two scenes and set thresholds, but had none of these five.
- Game look: one change per capture with a keep-or-reject rule, and baked or ambient occlusion for static geometry. Neither arm set draw-call, triangle and texture budgets as numbers (04 failed in both).
- Stylised: a palette as named values, one family of shapes, banded shading with one light direction, repeatable captures and a judge that sees only images. The baseline left the palette and the choice of style open and relied on the person's eye.

## Limits of this round, to read before trusting the score

- **The assertions restate the skill's own method.** Several are compound: one missing clause fails the whole line. The graders said that 0/5 understates two baselines, which were sound plans with strengths no assertion scores (a first phase that can revise the diagnosis, similarity thresholds, a blind test with people, budgets on three device classes, a time estimate). The round shows that the skill changes what a plan contains, not that the result looks better.
- **All four cases ask for a document.** Nothing was built, captured or compared. Whether a scene built from the with-skill brief is better than one built from the baseline brief is not tested.
- **No pressure case and no near-miss.** Nothing checks that the skill stays out of a request it does not own (a first design, a film only, a geometry check).
- The workspaces were empty: both arms said so and planned from the description alone.
- One with-skill final message said it followed the skill by name, so blindness was partial on that case. Two runs, one per arm, opened with a line about plan usage that comes from the machine's own settings; graders were told to ignore it.
- The with-skill brief is about 26 KB and very demanding for one HTML file; nothing tests whether an agent can deliver it.
- One run per arm.

## Next

- An outcome case: a small scene in the fixture, both arms build, a judge that sees only captured frames compares them.
- A near-miss (a request for the film alone, or for a first look) and a pressure case (a demo tomorrow, "just re-render the trailer").
- Split the compound assertions so that one clause is one line.
