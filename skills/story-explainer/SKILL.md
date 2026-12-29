---
name: story-explainer
description: "Use when someone wants to explain a system's design or architecture to people (a team, developers, a sponsor, a weekly meeting) as an interactive animated site that they step through, chapter by chapter and scene by scene. Covers an isometric story engine (objects on a grid, moving dots, a camera that reframes each scene, info cards, EN/FR, light/dark), the story written as data, a layout check run in the browser, and optional private hosting on Cloud Run behind IAP for a named list of viewers. Use it even when the request only says \"architecture story\" or \"animated diagram site\". Not for an explanation given as text in the conversation (see explain), a video or motion film (see ai-motion-design) nor for designing an app's own interface (see anti-slop-ui)."
---

Version 0.2 · Updated 2026-12-29 · Status: active · Next review: 2027-03-07

# Story explainer

A static site (HTML, CSS, vanilla JS modules, no build step) that tells a project's
design as a **story**: parts, chapters, scenes. Each scene adds a few objects to an
isometric picture, moves coloured dots along the links, and shows a short text on the
right. The look, colours and motion are fixed by the template: a new project only
writes its own `story.js` and `site.json`.

Proven: used for a real internal project (ten chapters, about 85 scenes, two
languages, shown to the developers and the sponsor). The engine is our own code; only
the general technique (an SVG with a 2:1 isometric projection, scenes as data) is
common practice.

Words matter here. It is a story, not a course: say **story, part, chapter, scene**.
Never "lesson", "learn", "beginner", "minutes", "step N of M" on the page.

## What is in the skill

| Path | What |
|---|---|
| `template/` | The site: `index.html` (page and brand tokens), `engine.js` (projection, objects, dots, camera, info card, page), `i18n.js` (interface texts EN/FR), `story.js` (an invented example story to start from), `site.json` (name, tag, contact, logo), `assets/` (put the company logo here), `server/` + `Dockerfile` + `infra/terraform/` (private hosting) |
| `scripts/new_site.py` | Copies the template into a new folder and writes `site.json` |
| `scripts/check_scenes.js` | Layout check for every scene in both languages, run in the browser |
| `references/story-format.md` | The data format of `story.js`: entities, links, scenes, flows, cards, layout knobs. Read before writing a chapter |
| `references/writing.md` | How to write scenes that people understand. Read before writing texts |
| `references/checks.md` | How to check a chapter and fix what the check finds |
| `references/deploy.md` | Private hosting on Cloud Run behind IAP, and how to add viewers |

## Workflow

Work one chapter at a time and show each one before the next. The user knows the
project; a chapter they did not see is a chapter they cannot trust.

### 1. Intake

Ask only what you cannot find in the project folder:

- What is the project, and who will watch (team, developers, sponsor)?
- Which documents are the **sources** (architecture notes, reviews, decks, code)? The
  site only says what the sources say.
- Site name, the classification tag (for example "Internal"), and the
  contact email for access requests.
- Languages: English and French by default.

Classification: an explainer shows internal design, so treat it as internal and tell the
user. Never put secrets, tokens, client data, ticket rows, user questions or personal
names in the story; use roles ("the tech lead", "the agent developer").

### 2. Create the site

```bash
uv run --no-project python <skill>/scripts/new_site.py <project>/explainer \
  --name "Expense Helper" --contact team@example.com \
  --tag-en "Internal" --tag-fr "Interne"
```

Preview with any static server on the folder (no build step):

```bash
uv run --no-project python -m http.server 8765 --bind 127.0.0.1 --directory <project>/explainer
```

If the session has a preview tool driven by `.claude/launch.json`, add an entry with
that command and open it there.

### 3. Plan the story

Read the sources, then propose the outline in chat: 4 to 6 parts, 1 to 3 chapters
each, one sentence per chapter on what it shows, and which source it comes from. A
good first chapter is the end-to-end path ("How a request travels"); deeper chapters
zoom in on one part of it ("X up close"). Chapters that wait on a project decision
stay in `PARTS` without data: the nav shows them as "soon", which is honest.

Put the outline in `PARTS`, replace the example chapter, and keep the user's order.

### 4. Build one chapter

1. Read `references/story-format.md` and `references/writing.md`.
2. Sketch the picture first: which objects, where on the grid, which links. Lay the
   main path left to right along one row (same `y`), and put stores and side services
   above it (smaller `y`). Reuse the example's sizes and spacing.
3. Write 5 to 10 scenes. Each scene adds one idea and the 1 to 3 objects it needs, has
   a dot flow that shows that idea moving, and at most two short paragraphs.
4. Open it in the browser, step through every scene, and run the check
   (`references/checks.md`) at the normal size and at 800 x 500, in EN and FR. Fix
   every issue it reports. French labels are longer and break first.
5. Take a screenshot of one or two scenes and show the user. Ask what to change before
   starting the next chapter.

### 5. Share (only if asked)

Hosting is a cloud write: follow `references/deploy.md` and get an explicit go from the
user before each step (build, plan, apply). The viewer list holds people's addresses:
it stays on the user's machine and never goes into the story, a commit or a message.

## Keep the design as it is

The point of the skill is that every explainer looks the same, so people recognise it.

- Do not change the tokens, fonts, sizes, shadows or animations in `index.html`, or the
  drawing code in `engine.js`. Change content, not style.
- Colours inside the scene come from the seven tones (`brand`, `steel`, `mist`, `ink`,
  `violet`, `amber`, `green`) and the five dot kinds (`req`, `data`, `ok`, `draft`,
  `ticket`). Keep their meaning steady across chapters (see the format reference).
- Need an icon that is missing? Add one 24x24 stroke path to `ICONS` in `engine.js`,
  in the same thin-line style. That is the only engine change that is routine.
- A real engine change (new object type, new behaviour) belongs in the skill's
  template, so every team gets it. Tell the user instead of forking the engine.

## Before you say a chapter is done

- The check reports no issue in EN and FR, at normal size and at 800 x 500.
- Every scene was stepped through in the browser after the last edit (force a fresh
  load: browsers keep old modules; `fetch('story.js', {cache: 'reload'})` then reload).
- The source line names the documents the chapter comes from.
- Nothing on the page is a guess. Not decided yet = say "to confirm" or mark the
  chapter with a `status` tag such as "Proposal".

## Success criterion

Every built chapter passes `scripts/check_scenes.js` with no issue in both languages,
at normal size and at 800 x 500; every scene was stepped through after the last edit;
each chapter names its sources; and the user approved each chapter before the next.

## Out of scope

- An explanation given as text in the conversation (why this code has this shape, how a
  flow works): see `explain`. This skill is for a site an audience steps through.
- A video, launch film or motion graphics cut: see `ai-motion-design`. This skill makes
  a site people click through, not a film.
- The visual identity of an app's own interface: see `anti-slop-ui`. Here the look is
  fixed on purpose, so all explainers are recognisable.
- Animations inside an app (menus, modals, toasts): see `ui-motion`.
- General hosting of an app: only this static site's private hosting is covered.
- Teaching a subject through a lesson the learner manipulates (a solver, inputs, faults): see `interactive-lesson`. Here the story is fixed data and the viewer only steps through it.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
