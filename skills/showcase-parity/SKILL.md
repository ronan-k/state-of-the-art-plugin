---
name: showcase-parity
description: Use when a demo, trailer or hero film of a web or 3D app looks far better than the app people actually open, or when you must build a live, explorable scene (three.js or similar) that holds up under free camera control and real-time limits, not just along one scripted path. Makes the film a capture of the live scene (a deterministic renderAt(t)), keeps named golden views and compares live against them at 100%, lists every setting that differs between film and live, audits random free-camera views with a fresh judge, writes the zone-by-zone brief that stops agents taking shortcuts, and reports the strongest and the weakest view. Not for the look of a first design (anti-slop-ui), geometry checks (spatial-3d), making the film itself (ai-motion-design) nor the general builder/judge loop (agent-harness).
---

Version 0.9 · Updated 2026-12-23 · Status: active · Next review: 2027-01-12

# Showcase parity: close the gap between the film and the live app

A film of a 3D scene is easy to love and hard to match live. The film is one camera path, chosen after the weak places were found, rendered at several times the live resolution, one frame at a time with no time limit. The live app is every path a stranger can take, on an unknown GPU, sixty times a second. The viewer who opens the app after the film is judging a different, harder object. This skill makes both the same object and measures the distance between them, instead of hoping the live version "feels" close.

## 1. Know where the gap comes from

Before changing anything, name which of these apply. Each has a different fix.

| Source of the gap | What the film has | What the live app has | Fix |
|---|---|---|---|
| Time budget | seconds per frame, offline | a frame budget of about 16 ms | section 4 (tiers, adaptive quality) |
| Sampling | supersampled, then filtered down | native resolution, hard edges | section 4 |
| Path | one route, checked for clearance | any position, any angle, any zoom | section 5 (free-camera audit) |
| Curation | the weak areas were cut or never framed | every weak area is reachable | sections 3 and 5 |
| Staging | a timed sequence where actions happen on cue | nothing happens unless the code makes it | section 6 |
| Readiness | the first frame is already perfect | load time, shader compilation, first-click hitches | section 7 |
| Separate artefacts | the film came from a build script nobody reuses | the app drifted from it | section 2 |

If the film and the app are different artefacts (a compositing project, a one-off render script, or a model's video), the gap cannot be closed, only narrowed. Move to section 2 first.

## 1b. Choose the look before polishing it

Raising realism on a procedural scene often produces an uncanny, dated game look. Decide and write down which of three looks the live app targets: schematic, stylised (toy, diorama, animation-game) or realistic. For data, product and system visualisations default to stylised or schematic (`references/stylized-look-recipe.md`, with its environment and grounding checklist in section 8; run the critic loop of `anti-slop-ui/references/refine-loop.md` on the three golden poses: simplified rounded shapes, a small fixed palette, toon bands or matcaps, optional outlines, soft single-direction light, eased spring motion). Use the realistic layers (`references/live-quality-recipe.md`) only with real assets and a budget. If the request says "like a video game" without more, show two small stills and ask.

## 2. Make the film a capture of the live scene

One page, one scene, one entry point. Add a render mode (for example `?render=1`) that hides the interface and exposes:
- a promise that resolves when everything is built, and
- `renderAt(t)`: poses the whole scene and the camera at time `t` and draws exactly one frame, independent of the wall clock and of any earlier frame.

Capture frames by calling it for `t = frame / fps` and piping the pixels to an encoder. Never screen-record in real time: a dropped frame becomes a visible stutter and you cannot reproduce it.

Why this matters for the gap: every improvement to the scene then lands in the film and the app together, and a flaw seen in the film is a flaw the app has too. Make every moving thing (people, animals, vehicles, water, particles) a pure function of time, so scrubbing, replaying and pausing work, and so that "the same time twice gives the same image" is testable. Test it: render the same `t` before and after a different `t` and diff the pixels. Expect byte-identical frames; if a few hundred pixels differ, there is hidden state (clock reads, unseeded random numbers, GPU-timing-dependent effects). Track it down, or list it as a known limit. Do not ignore it.

## 3. Keep golden views

A golden view is a named camera pose, stored in the repository, with the best frame ever produced from it.
- Pick 3 to 8 per zone or scene region, at the three distances that matter: the whole object, a few hundred metres (or a room), and 5 to 30 m (or at arm's length). Add one from the worst place you know.
- Store them as data (name, position, target, field of view, time) with hotkeys or a menu in the app. They double as the guided tour for users (section 6).
- Re-render all of them live after every renderer change, at the size the film uses, and place the new frame beside the golden frame at 100% zoom. Look for what got worse as hard as for what got better.
- Do not accept a build until each golden view is at least as good as its reference in every layer you can name: silhouette, surface detail, light, water, vegetation, people, depth haze. A reference frame is a standard to beat in the same shot at the same size, never a picture to paste: all new pictures must come from the new scene.

## 4. Write down what differs between film and live

Make a table with one row per setting that differs: resolution and supersampling factor, shadow cascade count and distance, texture and mesh level-of-detail distances, ambient occlusion, bloom, MSAA, grain, extra live-only lighting. For each, record the film value, the live value, the cost in ms, and why.
- The live app may differ from the film only through this table. A silent difference is how the film comes to show things the app never will.
- Measure before cutting. Spend the frame budget where the eye lands: ground-level surfaces and silhouettes first, rarely the far background.
- Buy quality back with adaptive resolution (render lower while the camera moves, sharpen when it rests), distance-based detail that cross-fades instead of popping, and culling by spatial cells. Dynamic detail is the standard answer to "the film is 4K but the app must run at 40 fps".
- A live-only fix (for example extra fill light near the camera so zooming into a shadowed wall does not go black) is fine if the table says so.
- Verify that the browser uses the real GPU, not a software fallback, before measuring anything.
- To raise a realistic live look to what real-time games do (colour pipeline and tone mapping, image-based light, baked light and ambient occlusion, shadows, a screen-space finish in the right order, asset and draw-call budgets), apply the layers in `references/live-quality-recipe.md`, one at a time, each verified on the same golden poses before and after.

## 5. Audit free-camera views, not just the path

The path was checked. Nobody checked the rest. Audit it the same way a user will break it:
1. Sample 30 to 100 camera poses from a seeded generator: random positions at ground level, mid height and far, random headings, plus free-flight and orbit paths.
2. Screenshot each at the film's size. Record the pose with the image so it can be reopened.
3. Have a fresh judge, one that did not build the scene and sees only the images and the golden views, score each against the golden standard and list defects by type: empty plains of flat colour, blurry or repeating surfaces, z-fighting, popping, clipping through geometry, floating objects, figures that look like mannequins, light leaking, seams.
4. Fix the weakest layer first (it usually shows up in many views), then re-run with the same seed. Cap the loop at five rounds; if the same defect returns, the cause is upstream.
5. For any guided route, run a clearance checker that samples the camera path against terrain, vegetation, buildings and cut faces and reports turn rate and bank. A route that clips is a defect the film would show.

Also look for geometry-specific limits at close range: heightfield cliffs show vertical creases, instanced crowds repeat poses, thin surfaces shimmer. These are the first things a user finds when zooming in; put them in the known-limits list the day you find them.

## 6. Stage the live app so strong frames come first

- Open on the best view, not on a loading state or a default orbit.
- Offer the golden views as hotkeys and a guided tour, so a visitor sees the strong frames before they wander.
- Put something to see at every distance and everywhere the camera can look: a small action with a visible consequence (a foot breaking a reflection, a wake that rocks a moored boat, a calf that slips and recovers) beats a static prop. List these per zone in the brief (section 8).
- Limit what the scene cannot support: a minimum zoom where the assets run out, a gentle fade, or a hint, rather than a blurry or empty close-up. State the limit instead of hiding it.

When the scene carries live data (a digital twin, an infrastructure view), the first gap is usually legibility, not detail: always-on text cards, grey boxes, flat light, an empty background. See `references/dense-data-scene.md` for the causes, a fix and a check for each, and the questions to send back to the agent that built it.

## 7. Measure readiness and speed, do not assert them

Report these numbers, measured on a stated machine and, if possible, a mid-range one as well as the best: time to first interactive frame (with network assets), frames per second in named situations (overview, each zone zoomed in, free flight, the heaviest view), the slowest single frames (hitches), the cost of the first click or key (audio setup, lazy compilation), console errors. A fast development GPU hides everything a visitor will notice. Say which browser and system were tested; "only tested in one browser" belongs in the limits.

## 8. Brief the agents so they cannot take the shortest road

Agents given an open request return the quickest thing that satisfies it. The detailed brief is what produced the work in the first place: see `references/brief-pattern.md` for a template (true scale in real units, a minimum list of small specific details per zone, detail required at three distances, a banned look, a deliverable contract with the render entry point, and a verification section that tells the agent to look at its own output harshly). A larger team helps only with a written interface contract and one owner per zone (`parallel-agents`).

## 9. Report

Lead the final report with the three strongest matched views and the weakest one, each with live and golden frames side by side. Then, separately, the technical checks (determinism, clearance, frame rates, readiness). Then the list of known limits, in the agent's own words, plus what you saw in the stills yourself. A report that only shows the best frames repeats the original problem.

**When the person names a size (four lines, under 100 words, two sentences), that size holds**, counted the way they named it on everything they must read. A list item, a bold lead-in, a closing line and the line that names a file all count: write plain sentences and name the file inside one of them. Spend the size in this order: the answer or the call to make; whatever a text they will send unread commits them to beyond what they asked (see below); the one or two differences that would change their decision, with their figures; one thing nobody measured or looked at that the answer still rests on. The rest (the settings table, how you checked, smaller differences, next steps) goes in a file in the workspace. Do not open with what you did, do not repeat what a file you wrote already says, and do not name this skill.

**A text the person will send as it is** (a reply to a client, a status line) says what was measured, with its figures and where they were measured, and gives what is expected as expected, not as fact. It offers nothing they did not ask you to offer: no meeting, no test by a given day, no "fixable". If an offer is worth making, leave it out of the text and propose it to the person, or keep it and say so in your first sentence to them.

## Success criterion
The film is produced by calling the live page's own `renderAt`; the same time rendered twice gives the same image (or the difference is measured and listed); every golden view is rendered live and at least as good as its reference; the film-versus-live settings table exists; a seeded free-camera audit scored by a fresh judge has no defect type left above the agreed bar; frame rate, load time and hitches are measured on a stated machine; the report opens with the strongest three and the weakest view.

## Out of scope
When the request is one of these (a film alone with no live scene to match, a first look, a geometry check), answer it at the size the person asked for and stop. Say nothing about this skill, its checks or which guide owns the topic, and add none of its machinery (reference views, settings table, camera audit, measurements).
- Designing the first look of an interface or scene, avoiding generic output: `anti-slop-ui`.
- Floating parts, intersections, scale and open-data provenance in generated 3D: `spatial-3d`.
- Making a motion film or trailer in code, its timing and sound: `ai-motion-design`; scroll-driven landing pages: `ui-motion`.
- A separate evaluator and a done-contract over a long build: `agent-harness`; several agents on one repository: `parallel-agents`.
- Scripted browser tests and measuring jank for ordinary apps: `e2e-testing`, `persona-testing`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
