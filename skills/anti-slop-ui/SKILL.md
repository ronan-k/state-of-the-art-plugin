---
name: anti-slop-ui
description: Use when an agent builds or reworks a web interface (landing page, app, dashboard, 3D scene) that needs a real visual identity instead of the generic AI layout. A 5-step method with real references, real components, a DESIGN.md with a banned list, a scored review loop and a library of approved sections. Goes further than the generic frontend-design guidance: it forces real references and a scored review. Not for writing the system down as tokens (design-md), screen states (ui-states-feedback), animation (ui-motion) nor the general way of working with Claude Code (claude-code-fundamentals).
---

Version 0.2 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Interfaces without "slop"

## The problem

With no reference and no components, an agent almost always returns the same page: a badge, a centered headline, two buttons, three cards in a row. Taste doesn't come from installing one more skill. You **borrow** it from chosen references, and you **check** the gap in a loop.

## The method

### 1. Start from a brief with references
Before writing code, ask for or set three things:
- **Project type**: landing page, app, dashboard or 3D scene.
- **Real content**: copy, logo, images. No lorem ipsum.
- **References**: 3 links or screenshots, or one site to match.

If the user has no references, suggest picking 3 from outside web UI (type, print, architecture). Sites like Fonts In Use, Are.na or siteinspire help find them. Describe them in words: the agent doesn't need to see them.

### 2. Build from real components
- Start from the component lists of established libraries: shadcn/ui, Base UI, Radix, beui, rareui, beautifului, transitions.dev, etc. Prefer the ones already in the project.
- For each section of the page, offer **2 candidate components** with a one-line reason, then **wait for the user's pick**.
- Never rewrite a component a library already provides, such as a dropdown, a dialog or a date picker.

### 3. Write the values into `DESIGN.md`
From the references, record the exact values (fonts, type scale, spacing, colors, corner radius, shadows, motion) in a `DESIGN.md` at the project root, the open format agents read (see `design-md` for the format and its linter).
- If the reference is a website, capture it at desktop, tablet and phone widths, then record its values.
- Add a **banned list**. Default: purple gradients, emoji icons, three cards in a row, a hero with two buttons, glowing orbs. You can add "one typeface, one accent color".
- **Before placing any component**, replace all its default values (font, color, radius, shadow, spacing) with the DESIGN.md tokens.
- Rebuild the page **one section at a time**, with the user's own content. Never reuse the reference's logo, copy or images.

### 4. Scored review loop
This is the interface version of the principle "give the agent a way to check its own work" (see claude-code-fundamentals) and of the separate builder/evaluator method (see agent-harness) and the evaluator-optimizer pattern (see agent-patterns).
1. Describe the layout in words, then build the section, then take a screenshot at desktop and phone widths next to the reference.
2. A **fresh reviewer** scores the section from 1 to 10 on five criteria: type, spacing, color, layout, motion. The reviewer is a subagent or a new session, with none of the build context. It also lists **5 patterns** the section shares with a default AI-built page.
3. Fix the lowest score and every pattern on the list, then review again.
4. Stop when every score is 8 or higher and the list is empty, or after 8 rounds. Then report what still doesn't match.

**3D variant** (three.js with React Three Fiber, drei and postprocessing): the reference is an image, a video frame or a URL. Render the scene from the reference's camera angle, put both side by side, and score shape, materials, lighting, scale and motion. Finish by checking that the scene runs smoothly on a phone.

### 5. Keep the approved sections
- Save every section that passes review in `/library/<section>`, with its code, the DESIGN.md it used and a screenshot.
- On every new build, **search `/library` first**. Only go to outside libraries when nothing there fits.
- Over time, `/library` becomes your own design system.

## Watch out
- The method produces a **borrowed style**. If everyone draws from the same references, you end up with a new kind of slop. So change references from one project to the next.
- A reviewer who saw the build judges too kindly. It must be fresh.
- Popular taste skills (UI UX Pro Max, Taste Skill, Impeccable, the "emil" animation plugin) can complement this method but don't replace it. They have not been evaluated here yet.

## Out of scope
- How to work with Claude Code in general (context, planning, permissions, parallel sessions): see `claude-code-fundamentals`.
- Writing, linting and exporting the design system file: `design-md`. States, motion and polish once the look is set: `ui-states-feedback`, `ui-motion`.
- Agent interfaces that "show" instead of tell (Generative UI): in the backlog, no skill yet.

