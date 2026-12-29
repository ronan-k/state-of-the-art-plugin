---
name: ai-motion-design
description: Use when an agent must produce motion graphics or a short animated video in code (launch film, product demo, a video of an animated dashboard, explainer) that should look professionally directed rather than generically animated. Covers studying reference videos frame by frame, a motion rules file, a storyboard approved before building, components built on one timeline, blind review and measured checks of the final cut. Not for static web interfaces (see anti-slop-ui) nor for animations inside an app's UI such as menus, modals and toasts (see ui-motion).
---

Version 0.2 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# AI motion design

## The problem

Without a reference, an agent animates only the obvious thing, like text typing into a box, and calls it done. A real launch film builds a full composition around that moment. A video can pass every technical check and still look generic. The fix: learn motion from **frames of real references**, turn that into **rules**, approve the **story** before anything moves, and judge with a **blind** critic.

Claude Opus and Codex-class agents both handle this workflow.

## The method

### 1. Study references frame by frame
- Pick references for **how they move**, not how they look.
- Before planning, pull every frame of each reference video. Make one overview contact sheet, plus a dense sheet around every transition.
- Write a timeline: what is on screen, what moves, how it arrives and how it leaves. Then explain why it works as a short list of rules.
- Study only. Never copy the footage, logos, layout or music. If a moment is too fast to read, say so and pull more frames.

### 2. Write a motion rules file
- One rule per line, each citing the reference moment it came from. Examples of rule types: "hard cuts, no fades", "one lead element moves first", "the camera pans across the dashboard", "entrances ease out, arrivals are staggered, progress eases in and out".
- Cover how things enter, how they leave, how the camera moves, and how cuts land on the sound.
- Add a **banned list** of the agent's default moves.
- If two references disagree, flag it and ask which one to follow.
- The agent reads this file before every video.

### 3. Approve the storyboard before building
- Offer a few storyboard directions, each as a table: time, what is on screen, what the moment is for, how it leaves. A classic arc: **setup** (the task), **process** (work in progress), **payoff** (the result).
- Mock one still per scene as a contact sheet and get approval before anything moves.
- Test: the story must read **with the sound off**. If not, fix the storyboard first. Most review notes end up being about story and pacing.

### 4. Build each component in code, on one timeline
- Build the approved storyboard as HTML on **one paused timeline**, where every value is a function of time. HyperFrames, Remotion or plain code all work. Use three.js only where something is physical or spatial.
- Both frameworks publish an official skill for coding agents: install the one for the framework in use instead of writing its API from memory. Check the licence before choosing: HyperFrames is Apache-2.0; Remotion is free for individuals and very small companies and paid above that (checked December 2026).
- Each component enters at its own cue (for example: the stat cards count up, then the lines draw on, then the bars grow in sequence).
- Build each component on its own test page and render a proof **before** it joins the film. If a step can't be done, say so.

### 5. Blind review of every component
This is the evaluator-optimizer pattern from `agent-patterns`, applied to motion.
1. Put your frame next to the real reference in one image, sides chosen at random.
2. Send it to a **fresh critic** and ask which side is the recreation, and what the biggest gap is.
3. Fix that gap, render again, and send it to a **new** critic.
4. A component passes when the critic **can't tell them apart**. Stop there, or when two rounds disagree, and report which.

### 6. Measure the final cut, then review it
- Before a human sees it, use scripts to measure what a critic can't see: frozen stretches, repeated frames, text contrast, text outside the safe area, on every frame.
- Land every sound on the frame of the picture event it belongs to.
- Confirm that any static holds the script finds are intentional.
- Send the cut to a **cold critic** who only gets the brief, and ask what the story is with the sound off.
- Report what was **measured** and what was only **looked at**. Never call an unmeasured thing a pass.
- Approved components go into a library the agent builds from next time.

## Success criterion
Every component passes the blind review, the measured checks are clean (or the holds are confirmed intentional), and the cold critic retells the intended story with the sound off.

## Out of scope
- Static web interfaces and their visual style: see `anti-slop-ui`. Animations inside a live app or site: see `ui-motion`.
- An interactive site that explains a system's design scene by scene, clicked through rather than watched: see `story-explainer`.
- Generative video models (prompting a text-to-video or image-to-video model): not covered yet, backlog.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
