# state-of-the-art-plugin

![skills](https://img.shields.io/badge/skills-23-blue) ![license](https://img.shields.io/badge/license-CC%20BY%204.0-green) ![markdown first](https://img.shields.io/badge/code-markdown%20first%2C%20one%20template-lightgrey)

**A small, curated library of Claude Code skills for building applications with AI coding agents, kept at the state of the art**: architecture of AI features, LLM evals, interfaces (visual identity, design systems in DESIGN.md, loading/empty/error states, forms, UI motion, accessibility, agent experiences, usability audits), challenging documents and plans before they ship, agents that judge each other's work, parallel agents on one repo, testing as real users, safe database migrations, offline-first Android, end-to-end testing, web security, motion design. Skills already well covered by common plugins are linked, not rewritten. Every skill is a concrete method with steps and a success criterion. The library follows strict **MECE and hygiene rules**: no overlapping skills, dated reviews, outdated techniques deprecated, and only a few new skills at a time.

## Install

In Claude Code:

```
/plugin marketplace add <owner>/state-of-the-art-plugin
/plugin install state-of-the-art-plugin@state-of-the-art-plugin
```

Then call any skill as `state-of-the-art-plugin:<skill-name>`. If a skill saves you time, a ⭐ helps others find it.

## Skills

| Skill | When to use it |
|---|---|
| [`accessibility`](skills/accessibility/SKILL.md) | Use when a web interface must be usable by people with disabilities and meet WCAG 2.2 level AA (the level most laws, public tenders and B2B contracts point to), while building it or when fixing it for an audit: contrast, keyboard, focus, target size, labels, reflow, motion, authentication, status messages, and the native elements to use instead of hand-built dialogs and menus. |
| [`agent-harness`](skills/agent-harness/SKILL.md) | Use when an agent build must reach a quality the agent cannot judge in its own work: a whole app or feature built autonomously over hours, a UI that must look and feel good rather than merely work, or any job where "the tests pass" is not the same as "it's done": planner, builder, a separate skeptical judge, a done-contract before code, state kept in files. |
| [`agent-ux`](skills/agent-ux/SKILL.md) | Use whenever you design or build the screen of a product where an AI agent acts for the user (copilot panel, agent console, chat with tool calls, background agent, a card inside another assistant): what to show before it acts (plan, autonomy level, approvals), while it works (steps, tool calls, stop, stable streaming) and after (receipts, undo, evidence, escalation), which trust signals to measure, plus the ready-made components and generative-UI protocols to build it from. |
| [`agent-patterns`](skills/agent-patterns/SKILL.md) | Use when designing an LLM feature or agent system and choosing its architecture: single call, workflow (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer, plan-and-execute) or autonomous agent, when a feature needs several agents and when one agent with skills does better, tool design, and the design rule for an agent that reads untrusted content and holds tools. |
| [`ai-motion-design`](skills/ai-motion-design/SKILL.md) | Use when an agent must produce motion graphics or a short animated video in code (launch film, product demo, animated dashboard, explainer) that should look professionally directed rather than generically animated. |
| [`android-offline-first`](skills/android-offline-first/SKILL.md) | Use when building or reviewing a native Android app (Kotlin, Jetpack Compose) that must keep working with poor or no network, such as a field, delivery or driver app: local database as the single source of truth, read and write strategies, sync with a backend, conflict resolution, WorkManager queues, the current library and tooling choices (Room 3, the Android CLI), and the Google Play release requirements. |
| [`anti-slop-ui`](skills/anti-slop-ui/SKILL.md) | Use when an agent builds or reworks a web interface (landing page, app, dashboard, 3D scene) that needs a real visual identity instead of the generic AI layout. |
| [`challenge-audit`](skills/challenge-audit/SKILL.md) | Use when reviewing, auditing, or challenging any written artifact, plan, decision, or reasoning (spec, proposal, strategy, RFC, email, PR description, a skill or agent instruction file): four layers of lenses (structure, narrative, argumentation, delivery), three intensities (quick-check, full-audit, red-team), findings with evidence and a recommendation. |
| [`claude-code-fundamentals`](skills/claude-code-fundamentals/SKILL.md) | Use to start with Claude Code or improve how you work with it day to day: plan before code, the verification loop, context (CLAUDE.md, skills, MCP), permission modes and rewind, effort levels, token use. |
| [`database-migrations`](skills/database-migrations/SKILL.md) | Use when changing a relational database schema (PostgreSQL first) in an app that is live or developed by several agents in parallel: adding, renaming or removing columns and tables, adding indexes or constraints, backfilling data, ordering migrations with code deploys, the lock-safe form of each change by PostgreSQL version, transaction and timeout rules, and a linter gate for migrations written by agents. |
| [`design-md`](skills/design-md/SKILL.md) | Use whenever a project needs its visual system written down so coding agents follow it consistently: colors, typography, spacing, radius, elevation, motion tokens, voice and copy rules, component states, do's and don'ts, in a DESIGN.md file (the open format coding agents read), linted for contrast and broken references and exported to Tailwind or W3C design-token JSON. |
| [`e2e-testing`](skills/e2e-testing/SKILL.md) | Use when writing, fixing or setting up end-to-end browser tests for a web app (Playwright), including what to test, resilient locators, web-first assertions, isolation, mocking third parties, debugging flaky tests, running them in CI, and the rules for tests that a coding agent writes and repairs. |
| [`forms-ux`](skills/forms-ux/SKILL.md) | Use whenever you build or fix a form or multi-step input flow (sign-up, login, checkout, onboarding, settings, CRM or field-app data entry): what to ask, one question per page, labels and hints, input types and autofill, submit behaviour, validation timing, error summary and inline messages, preserving input, back links and progress. |
| [`llm-evals`](skills/llm-evals/SKILL.md) | Use when an app has an LLM feature (chatbot, classifier, summarizer, extraction, agent) and you need to define what "good" means and measure it before and after every prompt or model change: reading real outputs first, success criteria, a test set built from observed failures, graders (code, then binary LLM judges validated against human labels), agents graded on end state over several trials, and telling a real change from noise. |
| [`parallel-agents`](skills/parallel-agents/SKILL.md) | Use when several coding agents work at the same time on one product or repository (for example console, mobile app, server and demo moving in parallel), or when deciding whether to: picking subagents vs separate sessions vs a scripted fan-out vs agent teams vs one machine per agent, isolating files, ports and databases, splitting ownership so agents never edit the same files, writing the shared interface contract (API, types, events) before they start, merge order, steering, and the cost of a multi-agent run. |
| [`persona-testing`](skills/persona-testing/SKILL.md) | Use when you need to find what real users will hit that your own tests never imagined: agents that play realistic personas (low vision at 200% font, right-to-left language, flaky network, one hand on a train, impatient first-timer, small old phone, tablet) and use the running app or site like a newcomer, screenshot after every action, and report blockers with steps to reproduce; plus measuring what an agent can't feel (latency, jank, animation timing) with instruments instead of guessing, and turning each bug into a scripted test. |
| [`review-policy`](skills/review-policy/SKILL.md) | Use when coding agents produce more pull requests than people can review and you must decide which changes need a human, how many and who: a risk classifier, two reviewers for payments, user data, security, sign-in, credentials and compliance, per-folder overrides, a rule for redoing approvals, and validating the policy on a year of past incidents and reverts before relaxing anything. |
| [`spatial-3d`](skills/spatial-3d/SKILL.md) | Use when an agent must build or generate 3D or spatial content it can check itself: a model or assembly from code, a floor plan turned into a 3D building, or a map or address turned into a 3D neighbourhood from open data. Drives a headless tool by command line or MCP, loops on the tool's own geometry checks (floating parts, parts passing through each other, thin walls), writes a trace-overlap contract before building from a plan, and keeps a count of what is measured, inferred and guessed in open data. |
| [`story-explainer`](skills/story-explainer/SKILL.md) | Use when someone wants to explain a system's design or architecture to people (a team, developers, a sponsor) as an interactive animated site they step through, chapter by chapter and scene by scene, with optional private hosting for named viewers. |
| [`ui-motion`](skills/ui-motion/SKILL.md) | Use whenever you add, tune or review animations and transitions inside an app or website (button press, hover, dropdown, popover, tooltip, modal, drawer, toast, list enter/exit, page transition, scroll or gesture motion), on web or Android. |
| [`ui-states-feedback`](skills/ui-states-feedback/SKILL.md) | Use whenever you build or polish a screen or component and need it to feel solid in every situation, not just the happy path: loading (spinner, skeleton, progress, show-delay), empty states, errors, offline, optimistic updates, undo, worst-case real data (long names, zero items, huge counts). |
| [`ux-challenge`](skills/ux-challenge/SKILL.md) | Use when auditing, reviewing, or challenging the usability of any existing interface, experience, or design (screenshot, URL, wireframe, component, flow, CLI): seven frameworks (Nielsen, Gestalt, Fitts, Hick, Miller, Zeigarnik, Rams) routed by surface, findings ranked by severity with evidence, predicted effect and a fix, tensions between principles made explicit. |
| [`web-app-security`](skills/web-app-security/SKILL.md) | Use when designing, building or hardening a web app or API so it meets a current security baseline before release: access control, configuration, supply chain, crypto, injection, secure design, authentication, integrity, logging and alerting, error handling (OWASP Top 10:2025), plus the mistakes apps written by coding agents make most. |

## Security

- The plugin is **Markdown first**: no hooks, no MCP server, nothing runs at install. One skill, `story-explainer`, ships a site template (HTML and vanilla JS, a small Python server, a Dockerfile and Terraform) and two helper scripts. They run only when you run them, and the Terraform only creates cloud resources after your own plan and apply.
- All content is rewritten in our own words. No third-party text is copied.
- Before installing an update, you can read the diff: everything is plain text.

## License

Content under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Methods synthesised from practices shared publicly by the community.

---

# How the library is maintained

## 1. MECE rules

Skills must not overlap (mutually exclusive), and together they must cover the topics of the watch (collectively exhaustive).

**1.1. A fixed domain map.** Every skill belongs to **exactly one** domain on the map (§3). A new domain means changing the map, and the owner must approve it.

**1.2. One problem, one skill.** A skill answers one precise question, such as "how do I stop an agent from producing a generic interface?". It does not cover a vague topic like "design". If two skills answer the same question, merge them.

**1.3. A written boundary.** Every SKILL.md has an "Out of scope" section that points to the neighbouring skill. The `description` starts with the trigger ("Use when…") and names the closest excluded case.

**1.4. A general principle lives in the most general skill.** Example: "give the agent a way to check its own work" belongs to `claude-code-fundamentals`. `anti-slop-ui` does not repeat it. It applies it to interfaces and links back.

**1.5. Overlap test before creating anything.** For each existing skill in the same domain, ask whether the new technique would fit there without changing that skill's question.
- If yes, **extend** the existing skill: add the source and bump the minor version.
- If no, create a new skill and adjust the neighbour's boundary.

**1.6. Gaps stay visible.** A domain with no skill yet is marked "empty". Leads that are spotted but not yet well sourced go to the **backlog** (§5). They do not become speculative skills.

**1.7. External coverage counts.** A domain or question already covered by a skill installed alongside this library (built-in Claude Code skills, vendor plugins, workflow plugins) is **covered**: the map names that skill and we link to it instead of rewriting it. We only write a skill where nothing installed answers the question, or where ours adds a cross-vendor standard the installed one lacks. Each of our skills names the external skill next to it in "Out of scope".

## 2. Hygiene rules

**2.1. Sources are mandatory.** Every skill is grounded in at least one primary source read in full. A summary of a summary does not count. Sources are kept in the working copy and are not published.

**2.2. Paraphrase only.** All content is rewritten. No quote longer than 15 words, and no copying of authors' prompts. We write our own versions.

**2.3. A tracking header** at the top of every SKILL.md, under the frontmatter:
`Version · Updated · Status · Next review`
- Status is one of `active`, `to verify` (old or untested source) or `deprecated`.
- The next review is **90 days** after the update, or **30 days** if the status is `to verify`.

**2.4. Versioning.** A minor version (0.x → 0.x+1) means a source or technique was added. A major version means the skill's question or boundary changed.

**2.5. Merging.** When two skills overlap, the one with more sources absorbs the other. The other is deprecated and points to the winner.

**2.6. Deprecation and removal.** An outdated technique (an abandoned tool, or a method contradicted by a newer and stronger source) gets the `deprecated` status, with the reason and the replacement. Its folder moves to `_deprecated/`, which Claude Code does not load. It is deleted after 90 days without use.

**2.7. Red flags.** Some posts are never used as sources: engagement bait ("comment X and I'll send you…"), numbers without proof, undisclosed promotion.

**2.8. Size limit.** A SKILL.md stays under 200 lines. Beyond that, split it without breaking rule 1.2, or move the detail into extra files in the same folder.

**2.9. Automatic install, public release on approval.** Since 2026-12-05, the owner allows skills to be added, changed and installed without case-by-case approval, as long as the rules in this file are followed. Every **public release** still needs the owner's explicit approval.

**2.10. Changelog.** Every change gets one dated line in the changelog (§7).

**2.11. Write for judgment.** Skills state intent and reasons rather than absolute rules, keep hard rules for costly mistakes only, avoid examples that narrow exploration, and split into extra files when long (progressive disclosure). Each skill carries what the base model doesn't already know.

## 3. Domain map

Scope since v0.5.0: **building applications with AI agents**, from idea to production, plus the AI-practice domains the watch started with. Columns: our skill, and the installed external skill that already covers the question (rule 1.7). Priority applies to empty cells only.

| # | Domain | Question covered | Our skill | External coverage | Gap priority |
|---|---|---|---|---|---|
| 1 | Product and scope | What to build, for whom, and in what order | *empty* | `ce-strategy`, `ce-brainstorm`, `ce-ideate` | low |
| 2a | Agent dev method: basics | How to work with a coding agent day to day (context, planning, verification, token use) | `claude-code-fundamentals` | `ce-plan`, `ce-work`, `ce-debug` | — |
| 2b | Agent dev method: builder and judge | How to get work the agent can't judge itself to a real "done" (separate evaluator, contracts, gradable taste) | `agent-harness` | — | — |
| 2c | Agent dev method: parallel agents | How several agents work on one product without collisions or runaway cost | `parallel-agents` | — | — |
| 3 | Prompting | How to phrase a request for a better result, independent of tooling | *empty* for prompts inside a product's LLM features; for coding agents the question is answered in `claude-code-fundamentals` (writing context) and `agent-harness` (fuzzy words into checks) | `claude-api` (vendor-specific) | medium |
| 4 | Architecture and data | How to change the data model safely while the app is live | `database-migrations` | `neon-postgres`, `neon-postgres-branches` (vendor-specific) | Not covered: the initial architecture and data model of a new app (medium) |
| 5a | Interfaces: visual identity | How to get interfaces (2D and 3D web) that don't look like AI "slop" | `anti-slop-ui` | `frontend-design`; the `impeccable` plugin (if installed: design critique, polish, anti-AI rules) | — |
| 5b | Interfaces: visual system | How to write the visual system down so agents follow it (DESIGN.md, tokens) | `design-md` | — | — |
| 5c | Interfaces: states and feedback | How a screen behaves beyond the happy path (loading, empty, error, optimistic, undo, real data) | `ui-states-feedback` | — | — |
| 5d | Interfaces: forms | How to design forms and input flows people finish | `forms-ux` | — | — |
| 5e | Interfaces: motion | How UI animations should feel (whether, purpose, easing, duration, details) | `ui-motion` | the practitioner plugin `emil` (if installed, deeper on motion and polish) | — |
| 5f | Interfaces: accessibility | How to meet WCAG 2.2 AA while building | `accessibility` | — | — |
| 5g | Interfaces: agent experiences | How an agent's work appears and is controlled on screen (plan, approvals, activity, receipts, generative UI) | `agent-ux` | component sets and protocols listed in the skill's `resources.md` | — |
| 5h | Interfaces: usability audit | How to audit an existing interface against established usability principles | `ux-challenge` | `web-design-guidelines` (rules audit, if installed) | — |
| 6 | Motion, video and images | How to produce controlled AI videos, images or motion graphics | `ai-motion-design` (motion graphics in code only) | — | low (generative video models, images) |
| 7 | AI features: architecture | How to choose the architecture of an LLM or agent feature | `agent-patterns` | `claude-api`, `cloudflare:agents-sdk` (vendor-specific) | — |
| 8 | AI features: quality | How to define and measure "good" for an LLM feature | `llm-evals` | — | — |
| 9 | Backend, infra and deploy | How to host, deploy and configure the app, managed or self-hosted | *empty* | `cloudflare:*`, `neon-functions`, `neon-object-storage`, `wrangler` | medium (self-hosting not covered) |
| 10a | Testing: scripted | How to prove the app works end to end | `e2e-testing` (web end-to-end only) | `ce-test-browser` (per-PR runs) | Not covered: unit, integration, API and native mobile tests written by agents (medium) |
| 10b | Testing: as real users | How to find what real users hit that scripts never imagined, and measure what agents can't feel | `persona-testing` | the open-source `mobile-agent-testers` project (mobile) | — |
| 11 | Security | How to meet a current security baseline before release | `web-app-security`; the design rule for agents that read untrusted content is in `agent-patterns` | `security-review` (per-diff review) | — |
| 12 | Performance and observability | How to make the app fast and know when it breaks | *empty*; front-end responsiveness is measured in `persona-testing`, production traces of LLM features sampled in `llm-evals` | `cloudflare:web-perf`, `ce-optimize` | medium (error tracking, uptime, alerting, backend performance) |
| 13 | Code review and shipping | How to review, commit, open and land changes, and which changes need which reviewers | `review-policy` (who must review which change); reviewing the diff itself is external | `ce-code-review`, `ce-commit-push-pr`, `ce-simplify-code`, `code-review` | covered |
| 14 | Skills and MCP | How to write, share and distribute skills and tools | *empty* | `skill-creator`, `mcp-builder`, `cloudflare:build-mcp` | low |
| 15 | Mobile apps | How to build a native mobile app that works in the field | `android-offline-first` (Android only) | — | Not covered: iOS and cross-platform, native screen design, Android UI test authoring (low) |
| 16 | Business systems | How to connect apps and agents to sales tools (CRM, pipelines, outreach) | *empty* | — | medium |
| 17 | Review of written work | How to stress-test a document, plan, decision or skill before it ships | `challenge-audit` | — | — |
| 18 | Explaining a system | How to show a system's design to people so they understand it in a few minutes (story, scenes, animated diagram) | `story-explainer` | — | — |
| 19 | Spatial: 3D, plans and maps | How an agent builds 3D or spatial output (parts, buildings, neighbourhoods) it can verify itself | `spatial-3d` | headless 3D modelling engines with a command line or MCP server; MCP bridges to Blender, CAD and BIM (vendor-specific, not installed) | — |

### 3b. Recommended external packs (not installed unless the owner approves)

Packs published by others (not benchmarked here) that cover what our skills deliberately leave out (rule 1.7). One pack per need: several taste packs overlap each other, so install one, not all.

| Need (agents' difficulty) | Recommended | Why this one | Alternatives, not to stack with it |
|---|---|---|---|
| Design critique from screenshots, AI tells, polish (visual judgment, average design, no taste, fine detail) | `impeccable` (Apache-2.0) | Critique runs as two isolated subagents (design review, deterministic detector in the browser) with scored heuristics and P0-P3 findings; commands such as polish, bolder, quieter, typeset | `taste-skill`, `ui-ux-pro-max-skill`, `hallmark`, `gemini-frontend-design` (Apache-2.0, from the Gemini team: beyond-beige palettes, at most three body font sizes, a pre-delivery visual critique; read, not benchmarked) |
| Motion and interaction craft (fine detail, feel) | the `emil` plugin (MIT) | A design engineer's own skills: animate, review animations, fix layout shift, learn taste from corrections | — |
| A rules audit of the UI (100+ rules: accessibility, performance, UX) | `web-design-guidelines` from `vercel-labs/agent-skills` | Short, checkable rules; complements `accessibility` and `forms-ux` | — |
| Instruments: traces, Lighthouse, console, network (no sense of time) | Chrome DevTools MCP (Apache-2.0) | The agent measures instead of guessing | Playwright MCP for driving the page |
| Real-user testing on phones (tests miss real use) | `mobile-agent-testers` (MIT) | Persona agents on simulators and emulators, bug reports with screenshots, bugs replayed as tests | — |
| Real components instead of hand-drawn UI | shadcn MCP or Storybook MCP | The agent installs or reuses existing components | 21st MCP (community catalog, API key) |
| Real product references instead of design from memory (average design, no taste) | Mobbin MCP (paid plans) or Refero MCP | The agent searches shipped screens and flows for the exact screen type before it draws one; used by `anti-slop-ui` first-prompt mode | one of the two, not both |
| Legacy web patterns from outdated training data (layout, loading, platform APIs) | `modern-web-guidance` from the Chrome team (Apache-2.0 code, CC-BY guides) | Browser-compat-aware guides backed by an eval harness; its published numbers are the project's own, so test it on your task | Chrome DevTools MCP `a11y-debugging` skill for accessibility audits (needs the DevTools MCP) |
| Current animation APIs (outdated training data) | Motion AI Kit (skill is MIT) and the official GSAP skills, for the library the project uses | Vendor-maintained docs and rules at the moment of writing; `ui-motion` keeps the decisions | Chrome's `modern-web-guidance` for platform-only motion |

## 4. Index

| Skill | Domain | Version | Status | Updated | Next review |
|---|---|---|---|---|---|
| `claude-code-fundamentals` | 2a. Agent dev method: basics | 0.6 | active | 2026-12-10 | 2027-03-10 |
| `anti-slop-ui` | 5a. Interfaces: visual identity | 0.5 | active | 2026-12-10 | 2027-03-10 |
| `ai-motion-design` | 6. Motion, video and images | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `agent-patterns` | 7. AI features: architecture | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `llm-evals` | 8. AI features: quality | 0.3 | active | 2026-12-10 | 2027-03-10 |
| `e2e-testing` | 10a. Testing: scripted | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `web-app-security` | 11. Security | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `database-migrations` | 4. Architecture and data | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `android-offline-first` | 15. Mobile apps | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `design-md` | 5b. Interfaces: visual system | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `ui-states-feedback` | 5c. Interfaces: states and feedback | 0.4 | active | 2026-12-08 | 2027-03-08 |
| `forms-ux` | 5d. Interfaces: forms | 0.3 | active | 2026-12-08 | 2027-03-08 |
| `ui-motion` | 5e. Interfaces: motion | 0.4 | active | 2026-12-08 | 2027-03-08 |
| `accessibility` | 5f. Interfaces: accessibility | 0.3 | active | 2026-12-08 | 2027-03-08 |
| `agent-harness` | 2b. Agent dev method: builder and judge | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `parallel-agents` | 2c. Agent dev method: parallel agents | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `persona-testing` | 10b. Testing: as real users | 0.3 | active | 2026-12-10 | 2027-03-10 |
| `agent-ux` | 5g. Interfaces: agent experiences | 0.2 | to verify | 2026-12-08 | 2027-01-07 |
| `ux-challenge` | 5h. Interfaces: usability audit | 0.2 | active | 2026-12-08 | 2027-03-08 |
| `challenge-audit` | 17. Review of written work | 0.3 | active | 2026-12-10 | 2027-03-10 |
| `story-explainer` | 18. Explaining a system | 0.1 | active | 2026-12-07 | 2027-03-07 |
| `review-policy` | 13. Code review and shipping | 0.1 | active | 2026-12-10 | 2027-03-10 |
| `spatial-3d` | 19. Spatial: 3D, plans and maps | 0.3 | to verify | 2026-12-10 | 2027-01-09 |

## 5. Backlog

Kept in the working copy.

## 6. Continuous improvement rules (applied by Claude)

**6.1. Routine for every watch session**, in this order:
1. Review the skills whose review date has passed.
2. Work through the backlog.
3. Add new sources.
4. Run the audit (6.4).
5. Update the changelog.

**6.2. From backlog to skill.** A lead becomes a skill when both conditions hold:
- it has **one primary source read in full** (post, carousel, transcript, docs), **or two independent sources** that agree;
- it answers a question no existing skill covers (test 1.5).

Otherwise it stays in the backlog, with a note on what is missing.

**6.3. Every skill must be actionable.** It has concrete steps and a checkable success criterion, such as "every score at 8 or higher". A list of tips with no method is not a skill. It goes into the notes of an existing skill.

**6.4. Library audit at the end of every session.**
- Do two `description` fields trigger on the same request? If so, fix the boundaries or merge (rule 2.5).
- Has a domain been "empty" for more than 60 days? If so, flag it to the owner, or propose removing the domain from the map.
- Is a skill's general principle copied into another skill? If so, replace the copy with a link (rule 1.4).
- Does a newer source contradict a step in a skill? If so, update the step and remove the old mention.
- Are sizes and tracking headers complete?
- Do the skills pass their own tests? Run `challenge-audit` (quick-check) on every new or changed SKILL.md: one governing question, a boundary that is MECE with its neighbours, a reason behind each rule, stated limits, a checkable success criterion. The audit skills are audited the same way.

**6.5. No inflation.** In a normal watch session, at most **2 new skills**. In a **build-out session** asked for by the owner, at most **5 new skills**, and only from primary sources read in full: standards bodies and vendor docs, or **practitioners' published work** (open skill packs, design guidelines of recognized design engineers), preferring the latter for craft domains such as UI. Extending an existing skill beats creating a new one. The library aims for **at most one skill per domain row** of the map, so fewer than 20 active skills. Past that, consolidate.

**6.6. Evidence before volume.** Every new or rewritten skill is first tested with `skill-creator`: realistic eval cases in its `evals/` folder, runs with and without the skill, graded assertions. A skill that adds nothing over the base model is reworked or dropped. A technique Claude has tested in one of the owner's real projects is marked "proven". An untested technique is marked "reported".

**6.7. These rules evolve too.** If a rule does more harm than good, Claude changes it, logs it in the changelog and tells the owner in its report.

## 7. Changelog

- 2026-12-05: library created, with MECE and hygiene rules and the domain map. Added `anti-slop-ui` 0.1 and `claude-code-fundamentals` 0.1.
- 2026-12-05: packaged as an installable Claude Code plugin, with its own local marketplace.
- 2026-12-05: automatic install allowed by the owner (rule 2.9). Added continuous improvement rules (§6). Version 0.2.0.
- 2026-12-05: everything renamed to `state-of-the-art-plugin` and translated to English. Version 0.3.0.
- 2026-12-05: public history reset to one English commit. Installed plugin now synced from GitHub with auto-update.
- 2026-12-05 (evening watch): added `ai-motion-design` 0.1 (fills AI video) and `agent-patterns` 0.1 (fills Agents). Audit: the evaluator-optimizer loop now lives in `agent-patterns` as the general pattern; `anti-slop-ui` and `ai-motion-design` link to it instead of restating it (rule 1.4). No overlapping triggers found. Backlog refreshed. Version 0.4.0.
- 2026-12-05 (build-out session): scope widened to building applications with AI agents, at the owner's request. Domain map rewritten into 14 rows with an "External coverage" column (new rule 1.7). Rule 6.5 revised: build-out sessions allow 5 new skills from official sources; target is one skill per domain row. Added `web-app-security` 0.1, `e2e-testing` 0.1 and `llm-evals` 0.1 (to verify). Audit: no overlapping triggers; each new skill names its external neighbour (`security-review`, `ce-test-browser`) and its internal ones. Backlog: architecture, LLM security, performance and prompting leads added. Version 0.5.0.
- 2026-12-05 (build-out, continued, from the owner's real projects): added `database-migrations` 0.1 (fills domain 4) and `android-offline-first` 0.1 (new domain 15, Mobile apps). New domain 16 (Business systems, empty). Domain 9 now includes self-hosting. Interfaces flagged high priority for UX polish. Build-out cap reached (5 new skills). Audit: no overlapping triggers; `database-migrations` and `android-offline-first` point at each other. Version 0.6.0.
- 2026-12-05 (UX wave, owner's top priority): domain 5 split into six rows (5a to 5f). Added `design-md` 0.1, `ui-states-feedback` 0.2, `forms-ux` 0.2, `ui-motion` 0.2 and `accessibility` 0.2, rebuilt from practitioners' published work (design-engineer skill packs and interface guidelines, the open DESIGN.md format) on top of the standards; the earlier `design-tokens` draft was replaced by `design-md`. Each of the five ships `evals/` cases; first benchmark: 100% of assertions with the skills vs 81% without. Rule 6.5 now accepts practitioners' work as a primary source; rule 6.6 requires a `skill-creator` eval. Audit: descriptions name their five siblings; no overlapping triggers. Version 0.7.0.
- 2026-12-05 (agents' difficulties wave): the owner's agents listed ten difficulties (judging visuals from screenshots, many agents on one repo, token cost, average design, no taste, tests that miss real use, no sense of time, overestimating "done", intent lost between agents, fine visual detail). Answers: `agent-harness` 0.1 (separate skeptical evaluator, done-contract before code that turns fuzzy intent into checks, gradable taste with thresholds), `parallel-agents` 0.1 (isolation of files, ports and databases, ownership, contract first, merge order, cost), `persona-testing` 0.1 (constrained personas, instruments for latency and animation, bugs become tests), `claude-code-fundamentals` 0.2 (token use). Taste and fine visual detail are left to proven external packs, mapped as external coverage. Domains 2 and 10 split into sub-rows. Benchmark of the three new skills: 100% of assertions with the skills vs 69% without. From a Claude Code team member's articles: `claude-code-fundamentals` 0.3 (effort levels, writing context for current models), `agent-harness` HTML-mockup references and effort split, new hygiene rule 2.11 (write for judgment). Version 0.8.0.
- 2026-12-07 (first-prompt wave): goal is a state-of-the-art result from the first prompt instead of many rounds. `anti-slop-ui` 0.3: the agent finds references itself (design-reference and component MCPs first), a first-prompt mode that states a direction and builds without waiting, a limit on animated-pack effects, and a `references.md` catalog. `ui-motion` 0.3: a lightest-tool ladder (CSS, view transitions, scroll-driven animations now in every major browser, Motion, GSAP, Rive), `linear()` springs, Material 3 Expressive spring tokens, plus two companion files, `cinematic-scroll.md` (scroll-storytelling method, reported) and `resources.md`. New `agent-ux` 0.1 (new row 5g, to verify): the control surface for products where an agent acts, replacing the backlog lead on generative UI; ships one eval case, benchmark not run yet. `agent-patterns` points to it for the on-screen side of human checkpoints. Three rows added to recommended external packs. Audit: `agent-ux` excludes architecture (`agent-patterns`), states (`ui-states-feedback`) and timing (`ui-motion`); no overlapping triggers found. Still open: sources for this wave were read through fetched summaries, not all in full (rule 2.1), and the `agent-ux` benchmark has not been run (rule 6.6), hence `to verify` and a 30-day review. Version 0.9.0.
- 2026-12-07 (same wave, at the owner's request): added `ux-challenge` 0.1 (new row 5h) and `challenge-audit` 0.1 (new row 17, the first domain outside interface and agent work), brought in from the owner's own skill pack where they are in use, and fitted to this library: tracking header, limits, success criterion, out of scope, one eval case each (benchmarks not run). Principle statements in `ux-challenge/heuristics.md` restated in our own words (rule 2.2) and its checks aligned with `forms-ux` (validation timing, submit button), `ui-states-feedback` (undo before confirmation) and `accessibility` (target size). Overlap removed: the heuristic list in `ui-states-feedback` 0.3 is replaced by a link to `ux-challenge` (rule 1.4), and `ux-challenge` moves from external coverage to our skill. New audit step in rule 6.4: skills must pass their own tests, with `challenge-audit` run on every new or changed SKILL.md. Applied here, it led to five fixes: `anti-slop-ui` given the explicit success criterion it lacked, `agent-ux` risk table made MECE (run length is a separate axis) and given its limit (a read-only agent needs only a good chat), `anti-slop-ui` first-prompt mode limited to projects with no identity yet, `challenge-audit` and `ux-challenge` given a "sound work gets told so" limit. Three new skills in one session uses the build-out allowance of rule 6.5; the library now holds 20 skills, 17 of them active, so the next additions should come with a merge. Left open: `claude-code-fundamentals` still has no success criterion section.
- 2026-12-07 (contribution, for the owner's review): added `story-explainer` 0.1 on new row 18 (Explaining a system; a new domain, so it needs the owner's approval under rule 1.1). It turns a project's design into an animated site told as a story (parts, chapters, scenes): own isometric SVG engine, story as data in EN and FR, a browser layout check, and optional private hosting on Cloud Run behind IAP. Proven on one real internal project. It is the first skill with code: the template is needed so every explainer looks the same (agreed by the owner); the Security section says what runs and when. Boundary: `ai-motion-design` makes films, this skill makes a site people click through. One eval case (benchmark not run). The library now holds 21 skills.
- 2026-12-08 (research watch, at the owner's request, followed by a MECE audit): every skill checked against primary sources by ten parallel research passes on 2026-12-07 (official docs, specs, release notes, vendor engineering posts), then two fresh-context audits of all 20 skills, one for overlaps and one for coverage. No new skill. **Rewritten:** `llm-evals` 0.2 (now starts from reading real outputs; pass/fail judges validated against human labels instead of 1 to 5 scales; agents graded on end state over several trials; real change vs noise; similarity metrics dropped), moved to active. **Extended from new sources:** `e2e-testing` 0.2 (rules for tests an agent writes and repairs, the maintainers' command-line tooling, flaky-test flags); `web-app-security` 0.2 (where agent-written apps fail, package-manager settings after the 2025 npm worms, NIST 800-63B revision 4, tenth gate line); `database-migrations` 0.2 (NOT NULL by PostgreSQL version, the earlier row gave a statement that fails before 18; foreign keys lock both tables; framework transaction traps; linter gate; PostgreSQL 19 `REPACK`); `agent-patterns` 0.2 (one agent or several, newer tool-design guidance, the rule of two for untrusted content, which closes the LLM-security backlog lead); `agent-harness` 0.2 (lighter harness with stronger models, three evaluator failure modes, state in files); `claude-code-fundamentals` 0.4 (stale commands corrected: permission modes, rewind, memory, skills replacing custom commands, effort levels; success criterion added), moved to active; `parallel-agents` 0.2 (scripted fan-out, agent teams still experimental); `android-offline-first` 0.2 (Room 3, Play requirements corrected, 16 KB pages, Android CLI); `accessibility` 0.3 (legal framing, native dialog and popover instead of hand-built plumbing); `forms-ux` 0.3 (sign-in and passkey autofill, one error-summary rule); `ui-motion` 0.4 (`sibling-index()` stagger, cross-document transitions not universal, GSAP licence wording, Material motion tokens named, companion files corrected); `ai-motion-design` 0.2 (official skills and licences of the two frameworks); `persona-testing` 0.2 (which DevTools tool measures what); `design-md` 0.2 (the published linter is older than the format described; export format names; contrast is a warning); `agent-ux` 0.2 (plan-level approvals, server-enforced approval, turn anchoring, cards inside a host assistant, resources refreshed; stays `to verify` because its benchmark has not been run). **MECE fixes:** 8 trigger collisions settled in the descriptions (for example usability review goes to `ux-challenge`, judge calibration splits between `llm-evals` and `agent-harness`, "contract" is now a done-contract in `agent-harness` and an interface contract in `parallel-agents`); 13 duplicated rules given one owner with a link from the others (rule 1.4); 8 contradictions resolved (dialogs: native element or a maintained library, never hand-written plumbing; generic errors reworded as no internals; progress indicators and input constraints in `ux-challenge/heuristics.md` aligned with `forms-ux`); 10 boundary errors fixed (pointers to skills that did not cover the thing now say "not covered"). `anti-slop-ui` 0.4 (references must be something the agent can open, not a description in words; success criterion follows), `ui-states-feedback` 0.4 (one new offline rule), `ux-challenge` 0.2 and `challenge-audit` 0.2 otherwise changed for boundaries only. These are counted as minor versions because no skill's question changed; rule 2.4 as written makes a boundary change a major version, so the owner should either accept the deviation or amend the rule. Status: `llm-evals` moves to active on the strength of the eval below; `claude-code-fundamentals` moves to active without a benchmark, because its changes are corrections of commands against the official docs, not a rewrite. **Map:** no domain added or removed. Rows 3, 4, 6, 10a, 12 and 15 now say what is not covered instead of implying it is (rule 1.6). **Evals:** one new case each for `llm-evals`, `e2e-testing`, `web-app-security` and `database-migrations`, run once with and once without the skill on a mid-tier model and graded blind by a separate agent: `llm-evals` 8/8 vs 3/8, `e2e-testing` 7/7 vs 6/7, `web-app-security` 6/7 vs 6/7, `database-migrations` 8/8 vs 8/8. One run per arm, so this is a signal, not proof: only `llm-evals` shows a clear gain; the security and migration cases do not separate the skill from the model's own knowledge and need harder cases. One security grader asked for a sentence instead of the fix and was reworded after the run. This was not run through `skill-creator` (rule 6.6 asks for it). **Left open, for the owner:** no benchmark for the other changed skills, so their new content is "reported", not "proven"; several sources were read through a fetch tool's extraction rather than as raw text, and the research notes say which; `ux-challenge` routes CLI, API and physical surfaces but its heuristics file only has GUI checks; hidden gaps worth a decision: backend building blocks and deployment (row 9), tests other than web end-to-end, initial architecture, grounding an LLM feature in your own data, internationalisation, privacy. The external-coverage column names skills that are not installed everywhere; it was left as is. `story-explainer` was merged while this work was in review: it was not part of the research or the two audits (which covered the 20 skills present then); only its boundary with `ui-motion` and `ai-motion-design` was checked, and `ui-motion` now points to it. Version 0.10.0.
- 2026-12-10 (owner request, from the watch): added `spatial-3d` 0.1 on new row 19 (Spatial: 3D, plans and maps; a new domain, requested by the owner, so approved under rule 1.1). One question: how an agent builds 3D or spatial output it can verify itself. Four patterns: a tool the agent can drive and read (headless, structured text, rollback), a build loop that feeds the tool's geometry checks into the next edit, a trace-overlap contract written before building from a plan, and a ledger of measured, inferred and guessed values for open map data. Status `to verify`: the tool claims were read in a project's own documentation and not reproduced, and the plan and map methods come from short public posts, not from a primary source read in full (rule 2.1); two eval cases written, benchmark not run (rule 6.6). Audit: boundaries written against `anti-slop-ui` (look of a 3D scene), `ui-motion` and `ai-motion-design` (animation) and `agent-harness` (builder and judge); no overlapping triggers found. Not added, with reasons: a listing-wording reviewer for discriminatory phrasing (no primary source read, legal accuracy needs a real source; stays a lead), and a fresh-context brand review (already `anti-slop-ui` step 4, a fresh reviewer scoring five criteria and five default-AI patterns). `anti-slop-ui` 0.5: a brand-from-scratch routine upstream of the page (positioning sentence, three directions, an accent no competitor uses, a real vector logo, a brand sheet, a cold test), from one public post summarised second-hand, so marked reported. Version 0.11.0.
- 2026-12-10 (owner request): `spatial-3d` 0.2 adds a protocol for choosing an agent tool by measuring it: same tasks and models, an independent verifier, four numbers per tool (pass rate at first and third try, completion tokens, cold start plus export, footprint), read as a trade-off. Kept inside `spatial-3d` (not a new skill, rule 1.5): the method is one paragraph and was only seen for 3D tools; if a second domain needs it, lift it into `agent-patterns` (tool design). Source: a project's self-published benchmark, read in its documentation, not reproduced.
- 2026-12-10 (owner request, from the watch): `claude-code-fundamentals` 0.5 gains an "auto mode in practice" entry in section 6, written from the vendor documentation read on that date (classifier decision order, default blocks and allows, the 3-in-a-row and 20-total pause, dropped broad allow rules, deny rules for must-never boundaries and ask rules for checkpoints, declared trusted infrastructure, not a safety guarantee). Extension, not a new skill (rule 1.5): the question is still how to work with the agent day to day; `agent-patterns` keeps the untrusted-content design rule and `web-app-security` the app side. The post that prompted it was not read, only the documentation.
- 2026-12-10 (owner request, from the watch): added `review-policy` 0.1 on row 13 (the first skill of ours there; reviewing the diff stays external under rule 1.7). Source: one vendor article on risk-tiered human review of agent PRs, read in full; its figures are self-assessed, said so in Limits; one eval case, benchmark not run. `challenge-audit` 0.3: re-audit skills after each new model to cut what the model no longer needs (reported practice, one practitioner; the audit prompt itself was not read). Section 3b: three Google-published design and web skills checked at their repositories (they exist; `gemini-frontend-design` read in part, `modern-web-guidance` README read, eval results are the project's own); one design-extraction skill of the same family needs a vendor MCP and an API key and its skill file was not found, so it is not recommended. A skill called "Unslop" could not be traced to a repository and was dropped. Version 0.12.0.
- 2026-12-10 (evening watch, enrichment only, no new skill): `llm-evals` 0.3 (new section 8, evaluating a library of skills: per-use logging and cost, replay with and without the skill against a noise band, case mix, ablation, a 70 to 90 percent pass rate; source: one company's engineering article, read in full; plus a judge-drift bullet from one post's reasoning, reported). `persona-testing` 0.3 (a protocol for performance claims: production build, median of runs, one change per commit, the command behind every number; one source, reported). `spatial-3d` 0.3 (code-CAD libraries in the tool table, name or intent instead of index, assert after a selection; library documentation read: their selectors are geometric and index picks depend on order). `claude-code-fundamentals` 0.6 (split work by cost of thinking: small-model worker subagents, scripts for deterministic steps, strongest model at gates; the first two from the same article, the third from one demo post). The per-model judge routing candidate stays in the backlog as a method: only a promotional demo supports it. Version 0.13.0.
