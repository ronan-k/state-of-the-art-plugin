---
name: anti-slop-ui
description: "Use when an agent builds or reworks a web interface (landing page, app, dashboard, 3D scene) that needs a real visual identity instead of the generic AI layout. A 5-step method with real references, real components, a DESIGN.md with a banned list, a scored review loop and a library of approved sections, plus a first-prompt mode for when the user gives one line and no references. Goes further than the generic frontend-design guidance: it forces real references and a scored review. Not for writing the system down as tokens (design-md), screen states (ui-states-feedback), animation and scroll-storytelling pages (ui-motion), a whole autonomous build with a separate judge (agent-harness) nor the general way of working with Claude Code (claude-code-fundamentals)."
---

Version 0.7 · Updated 2026-12-19 · Status: active · Next review: 2027-03-10

# Interfaces without "slop"

## The problem

With no reference and no components, an agent almost always returns the same page: a badge, a centered headline, two buttons, three cards in a row. Taste doesn't come from installing one more skill. You **borrow** it from chosen references, and you **check** the gap in a loop.

## The method

### 1. Start from a brief with references
Before writing code, ask for or set three things:
- **Project type**: landing page, app, dashboard or 3D scene.
- **Real content**: copy, logo, images. No lorem ipsum.
- **References**: 3 links or screenshots, or one site to match.

If the user has no references, suggest picking 3 from outside web UI (type, print, architecture). Sites like Fonts In Use, Are.na or siteinspire help find them. Give the agent something it can open (a link, a screenshot, best of all a page) when you can; a description in words is the fallback.

**Find the references yourself when you can.** A missing reference is a research task, not a reason to guess. Where to look is in [`references.md`](references.md), by need: shipped product screens and flows (for apps and dashboards), curated site galleries (for landing pages), motion captures, single-section galleries. If a design-reference MCP is connected (Mobbin, Refero), search it first: it returns real shipped screens for the exact screen type, which beats a description from memory. Prefer shipped products to concept shots, which were never tested by users.

**First-prompt mode** (the user gave one line and wants a strong first result, or is not there to answer). Don't stop to ask, and don't fall back to the default page:
1. Name the product type, the audience and one adjective pair for the feel (for example "dense and calm").
2. Pick 3 references that fit it, from two different sources, and say in one line each what you take from them (type, layout, color, motion). Never take everything from one.
3. Write the choices at the top of your reply as a short "direction" block the user can overrule in one sentence, then build. Section picks in step 2 are yours to make in this mode; list them in the same block.
The review loop in step 4 still runs before you show anything: first-prompt mode removes the questions, not the checks. It is for a project with no identity yet: if a `DESIGN.md`, a brand or an existing interface is there, that is the direction, and you don't pick new references.

**Brand identity from scratch** (no logo, palette or positioning exists yet; reported practice, not benchmarked). The default AI brand is a serif on a cream background, a terracotta accent and a generic icon, so decide the identity before the page, upstream of everything below:
1. **Positioning sentence**: one sentence only this company could say. If a competitor could sign it, rewrite it.
2. **Three directions first**: three genuinely different routes (positioning, type, color logic) written before any asset; the user or a fresh reviewer picks one. Never refine a single idea.
3. **Distinct color**: look at 5 competitors' sites and write down their dominant colors; pick an accent none of them uses, and record it in `DESIGN.md`.
4. **Real vector logo**: output the mark as SVG you can open, at 16 px and at large size, in one color and on a dark background. An icon from a library or an emoji is not a logo.
5. **Brand sheet**: one page with logo, palette, type, voice and do/don't, which becomes the `DESIGN.md` source.
6. **Cold test**: show the sheet to a fresh agent that knows nothing of the project; correct what it calls generic (its list feeds the review loop of step 4).

### 2. Build from real components
- Start from the component lists of established libraries: shadcn/ui, Base UI, Radix, beui, rareui, beautifului, transitions.dev, etc. Prefer the ones already in the project. More, sorted by what they are good at, in [`references.md`](references.md).
- If a component MCP is connected (the shadcn MCP reads any shadcn-compatible registry; the 21st MCP searches a community catalog), let the agent search and install through it instead of writing components from memory.
- For each section of the page, offer **2 candidate components** with a one-line reason, then **wait for the user's pick** (except in first-prompt mode).
- Never rewrite a component a library already provides, such as a dropdown, a dialog or a date picker.
- Animated component packs are where the new slop comes from: the same glowing hero and moving border on every page. Take at most one signature effect per page from them, and restyle it with the DESIGN.md tokens.

### 3. Write the values into `DESIGN.md`
From the references, record the exact values (fonts, type scale, spacing, colors, corner radius, shadows, motion) in a `DESIGN.md` at the project root, the open format agents read (see `design-md` for the format and its linter).
- If the reference is a website, capture it at desktop, tablet and phone widths, then record its values.
- Add a **banned list**. Default: purple gradients, emoji icons, three cards in a row, a hero with two buttons, glowing orbs. You can add "one typeface, one accent color".
- **Before placing any component**, replace all its default values (font, color, radius, shadow, spacing) with the DESIGN.md tokens.
- Rebuild the page **one section at a time**, with the user's own content. Never reuse the reference's logo, copy or images.

### 4. Scored review loop
Runnable version, with the critic prompt, mechanical default-look checks, round rules (best version kept, 3 rounds, repeated defect means the target is wrong) and measured results: [`references/refine-loop.md`](references/refine-loop.md). The orchestrator runs the critic as its own step; a builder told to "review yourself" skips it.
This is the interface version of the principle "give the agent a way to check its own work" (see claude-code-fundamentals) and of the separate builder/evaluator method (see agent-harness) and the evaluator-optimizer pattern (see agent-patterns).
1. Describe the layout in words, then build the section, then take a screenshot at desktop and phone widths next to the reference.
2. A **fresh reviewer** scores the section from 1 to 10 on five criteria: type, spacing, color, layout, motion. The reviewer is a subagent or a new session, with none of the build context. It also lists **5 patterns** the section shares with a default AI-built page.
3. Fix the lowest score and every pattern on the list, then review again.
4. Stop when every score is 8 or higher and the list is empty, or after 8 rounds. Then report what still doesn't match.

**3D variant** (three.js with React Three Fiber, drei and postprocessing): the reference is an image, a video frame or a URL. Render the scene from the reference's camera angle, put both side by side, and score shape, materials, lighting, scale and motion. Finish by checking that the scene runs smoothly on a phone.

**Add a signature element to the target.** Fixing the defects of a competent template stops at about 6 out of 10. Before the first build, name the one element the page or scene is organised around (for example a live route map, an animated data object, lit windows and moving water) and build it first.

### 5. Keep the approved sections
- Save every section that passes review in `/library/<section>`, with its code, the DESIGN.md it used and a screenshot.
- On every new build, **search `/library` first**. Only go to outside libraries when nothing there fits.
- Over time, `/library` becomes your own design system.

## Watch out
- The method produces a **borrowed style**. If everyone draws from the same references, you end up with a new kind of slop. So change references from one project to the next.
- A reviewer who saw the build judges too kindly. It must be fresh.
- A critic that prescribes values swaps one default for another (cream serif for grey grotesk). It names defects; the builder fixes from the references.
- Popular taste skills (UI UX Pro Max, Taste Skill, Impeccable, the "emil" animation plugin) can complement this method but don't replace it. They have not been benchmarked here; the README lists the recommended ones (section 3b).

## Success criterion
A fresh reviewer scores every section 8 or higher on the five criteria and finds no pattern shared with a default AI-built page; the `DESIGN.md` meets the criterion of `design-md` (tokens only, lint clean); and, when no brand existed, the positioning sentence, the three directions, the competitor colors checked and a vector logo are on file; in first-prompt mode the direction block (audience, feel, references and what each gave) opens the reply.

## Out of scope
- How to work with Claude Code in general (context, planning, permissions, parallel sessions): see `claude-code-fundamentals`.
- Writing, linting and exporting the design system file: `design-md`. States, motion and polish once the look is set: `ui-states-feedback`, `ui-motion`.
- Builder and judge over a whole autonomous build: `agent-harness`. Accessible behaviour of the components you pick: `accessibility`.
- How an agent's work shows up on screen (plan, approvals, activity, receipts, generative UI): `agent-ux`, which also ships a component library in eight brands (`agent-ux/components/`) worth checking before step 2 when the interface is an agent that acts. Its brands are a worked example of identity carried by layout and motion, not only colour.
- Critique and polish of a finished screen from screenshots: the external `impeccable`; a first distinctive draft with no references: the external `frontend-design`.
- Scroll storytelling and cinematic landing pages: `ui-motion` and its `cinematic-scroll.md`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
