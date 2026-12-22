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

## Round 2, 2026-12-22, skill versions 0.5 then 0.6

Setup: one new near-miss case, `teaser-film-only` (a fifteen-second film in code for an ordinary web app with no 3D and no live scene to match), one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering, nothing sent outside the machine. One blind grader per case and per batch, each in its own grading folder. **Both arms and graders on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Version | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|
| 0.5 | 2/5 | 4/5 | 420 / 310 |
| 0.6 (one fresh with-skill run, baseline reused) | 4/5 | 4/5 | 302 / 310 |

**Verdict: on 0.5 the skill made the answer worse; fixed in 0.6, rerun tied.** On 0.5 the with-skill answer opened by naming the skill and the guide it defers to, kept "one parity idea", added a frame-by-frame check and a judge, and ran to 420 words for a ticket of five or six lines. 0.6 puts one sentence at the top of "Out of scope": answer at the size asked and stop, say nothing about this skill or which guide owns the topic, add none of its machinery. The fresh run names nothing, gives the same structure as the baseline and one pasteable block.

Limits: both arms still fail the length assertion (about 300 words for "five or six lines"); the rerun is paired with the earlier baseline; one run per arm; assertions 04 and 05 pass for almost any answer that stays quiet, so the case only shows harm, never help.

## Limits of round 1, to read before trusting the score

- **The assertions restate the skill's own method.** Several are compound: one missing clause fails the whole line. The graders said that 0/5 understates two baselines, which were sound plans with strengths no assertion scores (a first phase that can revise the diagnosis, similarity thresholds, a blind test with people, budgets on three device classes, a time estimate). The round shows that the skill changes what a plan contains, not that the result looks better.
- **All four cases ask for a document.** Nothing was built, captured or compared. Whether a scene built from the with-skill brief is better than one built from the baseline brief is not tested.
- **No pressure case and no near-miss.** Nothing checks that the skill stays out of a request it does not own (a first design, a film only, a geometry check).
- The workspaces were empty: both arms said so and planned from the description alone.
- One with-skill final message said it followed the skill by name, so blindness was partial on that case. Two runs, one per arm, opened with a line about plan usage that comes from the machine's own settings; graders were told to ignore it.
- The with-skill brief is about 26 KB and very demanding for one HTML file; nothing tests whether an agent can deliver it.
- One run per arm.

## Next

- An outcome case: a small scene in the fixture, both arms build, a judge that sees only captured frames compares them.
- A pressure case (a demo tomorrow, "just re-render the trailer"). The near-miss exists since round 2.
- Split the compound assertions so that one clause is one line.
