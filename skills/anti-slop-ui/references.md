# Where to find references and components

Companion to `anti-slop-ui`. Read it when you need a reference or a component and have none. It lists **where to look**, not what to copy: pick per project, mix sources, and change them from one project to the next.

Checked 2026-12-07. "Checked" means the page or its official docs were opened that day; "listed" means it comes from directories and was not opened. Counts are the vendors' own. Prices and free tiers change: look before promising one to the user.

## 1. Tools an agent can query directly (start here)

| Tool | What the agent gets | Notes |
|---|---|---|
| Mobbin MCP | Search of real shipped screens, multi-step flows and website sections (heroes, pricing, footers), in natural language | Hosted server, sign-in with a Mobbin account; paid plans only. Checked |
| Refero MCP | Search of real product screens and user flows, strong on web apps | Works in Claude Code, Codex and others; needs a paid plan, with a monthly call limit. Checked |
| shadcn MCP | Browse, search and install items from shadcn/ui and any shadcn-compatible registry, including private ones | Part of the shadcn CLI (`npx shadcn@latest mcp`). Checked |
| 21st MCP (formerly Magic MCP) | Search a community catalog of React components and install them through the shadcn CLI | Needs an API key; the install changed in 2026 (now through the 21st CLI, old keys reset): follow its current README. Checked |

Why first: an agent that can pull thirty real paywalls or onboarding flows before it draws one stops designing from memory. Without one of these, use the galleries below through web search and screenshots.

## 2. Shipped product screens and flows (apps, dashboards, onboarding)

| Source | Use it for |
|---|---|
| Mobbin | Screens and flows of shipped mobile and web apps. Checked |
| Refero | Web app screens, search by text inside screenshots. Checked |
| Page Flows | Recorded journeys (onboarding, checkout, upgrade): raw material for user stories and flow order. Listed |
| NicelyDone, SaaS Interface | SaaS screens and flows by pattern. Listed |
| ScreensDesign, UI Sources | Mobile apps with flow videos. Listed |
| Design Systems Surf, Component Gallery | How mature design systems solve one component, side by side. Listed |
| Growth.design case studies | Annotated journeys that explain why a flow works. Listed |
| Laws of UX, NN/g articles | The reasoning to cite when you choose between two flows. Listed |

## 3. Site galleries (landing pages, marketing, identity)

| Source | Use it for |
|---|---|
| Godly | Sites shown as video, so motion is visible. Listed |
| SiteInspire, Awwwards, Httpster, Minimal Gallery | Curated or awarded sites, by style. Listed |
| Land-book, Lapa Ninja, One Page Love, Saaspo, SaaS Landing Page | Landing pages by industry and section. Listed |
| Footer.design, Navbar Gallery, CTA Gallery | One section at a time, when a single section is weak. Listed |
| Fonts In Use, Are.na | References from outside web UI (type, print, architecture). Listed |
| Dribbble, Behance | Ideas only: much of it is concept work that never shipped |

## 4. Component libraries

Prefer what the project already uses. All of the animated packs build on Tailwind and Motion, and most install through the shadcn CLI.

| Kind | Libraries | Watch out |
|---|---|---|
| Base and primitives | shadcn/ui, Base UI, Radix | The default look is itself recognisable: retoken before use |
| Complex app blocks | Kibo UI (kanban, Gantt, editor), Origin UI, shadcnblocks | Check accessibility of each block |
| Animated components | Aceternity UI, Magic UI, React Bits, Animate UI, Motion Primitives, Cult UI, Eldora UI, Animata, Skiper UI, Syntax UI, ObsidianUI | One signature effect per page at most; check reduced motion and phone performance |
| Community catalog | 21st.dev, Uiverse, CodePen | Quality varies: read the code before installing |
| Full design systems | HeroUI, Park UI, Mantine | A whole system: don't mix two |
| Paid | Tailwind Plus, Hover.dev | Licence terms apply |

All listed, not opened, except shadcn/ui and 21st.dev (checked).

## 5. How to use a reference without copying it

- Take **one property per reference** (the type scale from one, the density from another, the color logic from a third). Three references merged this way give a result that belongs to none of them.
- Record values, not pixels: what you keep goes into `DESIGN.md` as tokens (see `design-md`).
- Never reuse a reference's logo, copy, images or exact layout.
- Note in the direction block which reference gave what, so the user can swap one.
