---
name: design-md
description: "Use whenever a project needs its visual system written down so coding agents follow it consistently: colors, typography, spacing, radius, elevation, motion tokens, voice and copy rules, component states, do's and don'ts, in a DESIGN.md file (the open format coding agents read), linted for contrast and broken references, diffed for regressions before a change merges, and exported to Tailwind or W3C design-token JSON. Use it when starting a UI, when an agent keeps drifting off-brand, when someone mentions design tokens, a design system, a style guide, or \"make it consistent\". Not for choosing the look itself from references (anti-slop-ui) nor for animation rules (ui-motion)."
---

Version 0.3 · Updated 2026-12-19 · Status: active · Next review: 2027-03-08

# DESIGN.md: the design system your agents read

Agents produce generic UI when they have no system, and drift when the system lives only in someone's head or in a design tool they can't open. A **DESIGN.md** at the project root fixes both: exact values the agent can apply (tokens), plus the reasons behind them (prose), in one plain-text file reviewed like code.

## 1. The format (open spec from Google Labs, "alpha")
**Check the installed version first.** The format below is the one on the project's main branch. The package published on npm in December 2026 (0.4.0) predates three parts of it: `motion` tokens, the Voice section and `@` component references. Run `npx @google/design.md spec` to see what your version knows; until a newer release, keep those three parts in the file for the agent to read, and expect the linter to ignore or warn about them rather than check them.

- **Tokens** in YAML, either as front matter between `---` lines or as ```` ```yaml ```` blocks inside the matching section (not both for the same key).
- **Prose** in `##` sections, in this order (omit what doesn't apply): **Overview** (brand personality, audience, density) · **Colors** · **Typography** · **Layout** · **Elevation & Depth** · **Shapes** · **Motion & Micro-interaction** · **Voice & Content Strategy** · **Components** · **Do's and Don'ts**.
- Token groups: `colors` (at least `primary`), `typography` (fontFamily, fontSize, fontWeight, lineHeight as a unitless multiplier, letterSpacing), `spacing`, `rounded`, `motion` (duration, delay, timingFunction), `components` (per component and per state: `button-primary`, `button-primary-hover`…).
- References with curly braces: `"{colors.primary}"`. Light/dark go under `colors.light` / `colors.dark`; responsive values under `sm` / `md` / `lg` / `xl`.
- Name motion by **purpose** (`state-change`, `surface-enter`, `surface-exit`), not by speed.
- Prose can point to component files with `` `@components/button.html` ``; paths resolve from the DESIGN.md folder.
- Sections you deliberately skip go in `omitted:` with a reason, so the linter stays quiet.

## 2. Write it
1. **Overview** in 3–5 sentences: who uses it, how it should feel (crisp work tool or warm consumer app), how dense.
2. Tokens: a small palette with semantic roles (primary, surface, on-surface, error…), 9–15 type levels max, one spacing scale (4 or 8 px base), 3–5 radii, 2–3 motion tokens.
3. **Voice & Content**: 2–3 tone adjectives, capitalization rule, the product's canonical terms and banned synonyms, button grammar (verb + outcome, "Save changes", not "OK"), what empty, loading and error states say, date/number/unit formats.
4. **Components**: every interactive state, not just the default (hover, pressed, focus, disabled, error, loading).
5. **Do's and Don'ts**: short, checkable rules ("primary color only for the single main action per screen", "no more than two font weights per screen").
When the look comes from references, run `anti-slop-ui` first: its captured values become this file.

## 3. Check and use it
- Lint: `npx @google/design.md lint DESIGN.md` reports broken references, missing sections and **WCAG contrast** per component pair, as JSON an agent can act on. Contrast failures come out as **warnings**, not errors: read the warnings, an exit code of zero doesn't prove contrast.
- Before merging a change to the system: `npx @google/design.md diff DESIGN.md DESIGN-new.md` flags removed or modified tokens and fails on a regression.
- Export with the format that matches the project: `css-tailwind` for Tailwind 4 (an `@theme` block), `json-tailwind` for Tailwind 3, `css-vars` for plain CSS variables, `dtcg` for **W3C Design Tokens JSON** (the exchange format design tools and translation tools such as Style Dictionary read) to generate CSS variables and an Android Compose theme from one source.
- Tell the agent in `CLAUDE.md`/`AGENTS.md`: read DESIGN.md before any UI work, use only its tokens, no raw hex, px or ms values in components; add a lint or grep check that enforces it (a check runs every time, a sentence gets skipped).
- When you correct the agent's design choices, turn each correction into a Do/Don't with its reason (the "emil" plugin's `learn-taste` skill automates this).

## Success criterion
DESIGN.md lints with zero errors and zero contrast warnings, and a search of the components finds no raw color, size or duration outside the tokens.

## Out of scope
- Finding the visual direction from references and scoring it: `anti-slop-ui`.
- When and how to animate: `ui-motion`. Accessibility beyond contrast: `accessibility`.
- What the states and the error messages should be (this file only records the decisions): `ui-states-feedback`, `forms-ux`.
- A worked example of one token set carrying eight brands, with a contrast check per pack and a rule that components never branch on the brand: `agent-ux/components/` (`DESIGN.md`, `tokens/`, `themes/`).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
