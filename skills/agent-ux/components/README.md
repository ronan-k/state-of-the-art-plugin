# Agent UX components

Component libraries for interfaces where an AI agent **acts**: it sends, pays, labels, deletes.
Dependency-free Web Components. No build, no package manager, no CDN, no web fonts.


## Run it

```bash
python3 tools/serve.py 4173 .
```

Then open:

- **<http://localhost:4173/docs/index.html>: start here**: every library, live, with its markup.
- <http://localhost:4173/kinetic/stage.html?brand=bonk>: the words-become-action scene alone, with a brand switcher.
- <http://localhost:4173/kinetic/voice.html?brand=overprint&case=gift&mood=hurried>: voice mode, where words condense
  out of the waveform. Add `&still` for a finished frame; `?case=` and `?mood=` work on stage.html too.
- <http://localhost:4173/client/gallery.html>: the eleven customer phone screens.
- <http://localhost:4173/demo/index.html?tour>: the refund desk, playing a 2-minute guided run by itself
  (plan, question, receipt with Undo, a forged approval refused by the server, an edited approval, a failed run).
  Without `?tour` you drive it yourself; **Demo tools** in the left column holds the guided run and the forge button.
- Add `&brand=bonk` (or `orvelle`, `segfault`, `fern`, `overprint`, `wobble`, `atlas`, `lapcount`) to see the same console as eight invented companies,
  or use the brand select in the top bar.
- <http://localhost:4173/docs/index.html>: every part, live, each with its own page (`docs/c.html?c=<tag>`: examples, code, API);
  `docs/blocks.html`, `docs/choreography.html` and `docs/start.html` for composed screens, motion and setup;
  <http://localhost:4173/docs/themes.html> for the nine brands on one live screen, <http://localhost:4173/docs/brand.html> to make your own.

```bash
tools/test.sh
```

With the server running, `node tools/sweep.mjs` checks every page and example in Chrome (`--quick` for the part pages only,
`--w 768` for another width) and `node tools/paste-check.mjs` checks that copied code renders like its preview.

## The libraries

| Folder | What it is | Page |
|---|---|---|
| `agent/` | The control surface. Before: plan, approval, autonomy, scope. During: run track, steps, tool call, run controls, budget, clarify, rationale. After: receipt, timeline, evidence, citation, failure, taskboard, checkpoint, sub-agents, queue, context meter, trust metrics, hand-off. | `docs/index.html?lib=agent` |
| `chat/` | Conversation as the input, not the product: Markdown that streams without snapping, a scroller that never fights the reader, message, composer. | `docs/index.html?lib=chat` |
| `act/` | Words become actions on any page: `act()` flies from what was said to what changes, with a take-back, and six parts around it (`trace()` too). | `docs/index.html?lib=act` |
| `controls/` | What a finger presses: buttons, segmented, stepper, filter pills, tab bar, menus on a row, and the small marks beside them. | `docs/index.html?lib=controls` |
| `inputs/` | Fields a person or an assistant fills: text, select, autocomplete, date, code, files, tags. English, and French with `lang="fr"`. | `docs/index.html?lib=inputs` |
| `data/` | Content read at a glance: titles, tables, lists, weeks, figures, covers. | `docs/index.html?lib=data` |
| `layers/` | The frame of a product and what opens over it: page, bars, drawer, dialog, command palette, popover, menu, undo bar. | `docs/index.html?lib=layers` |
| `genui/` | The protocol layer: a run store over an event stream, a mock agent whose approvals are enforced server-side, transports, and a validated renderer for UI the agent describes. | `docs/index.html?lib=genui` |
| `kinetic/` | Words become actions: a sentence breaks apart and its key words fly to what they act on; read words pass, reversible ones snap in, costly ones wait at a gate; undo plays it backward. Each brand moves differently. | `kinetic/stage.html` |
| `client/` | The customer's side, mobile first: a phone frame, assistant sheet, permission ask, a form the assistant fills live, voice mode, "what your assistant did", case tracker, not sure, hand-off to a person, receipt, waiting. | `client/gallery.html` |
| `canvas/` | The work surface beside the chat: artifacts, diffs, tracked suggestions, email draft, record changes, versions. | `docs/index.html?lib=canvas` |
| `observe/` | After the fact and across runs: trace waterfall, run table, cost, latency, eval scorecard, comparison, feedback inbox, audit log. | `docs/index.html?lib=observe` |
| `presence/` | How an agent with a face or voice shows its state: a precise mark driven by real events. | `docs/index.html?lib=presence` |
| `states/` | Everything besides the happy path: loading without flicker, empty, error, offline, undo instead of "Are you sure?". | `docs/index.html?lib=states` |
| `variations/` | 120 ordinary interface elements in 986 versions (form and motion), plain html, css and js to paste in any app; six ready sets, one advised version per element. French examples. No `vg-` parts, no dependency on the rest. | `variations/index.html` |
| `motion/` | Small primitives where motion only marks a state change: springs, collapse, swap, number, list enter/exit, view transitions. | `docs/index.html?lib=motion` |
| `themes/` | Brand packs: one kit, different characters in colour, type, shape and motion. | `docs/themes.html`, `docs/brand.html` |
| `core/`, `tokens/` | The ~400-line base class (templates, DOM morph, props, delegated events), icons, and the token file every value comes from. | |

Each library has its own `README.md` with props, events, slots and keyboard per component.

## The one rule

Sort every tool the agent can call by how hard it is to take back. The tier decides the interface.

| Tier | The screen owes |
|---|---|
| `read` | A visible step and its sources |
| `write` (reversible) | A receipt with Undo |
| `costly` (hard to undo) | A plan approved before it runs, enforced by the server, then a receipt |

## Use it

```html
<link rel="stylesheet" href="components/tokens/tokens.css">
<script type="module" src="components/agent/index.js"></script>

<vg-receipt action="Refunded order #4821" target="Camille Durand · 84,00 €" tier="costly"></vg-receipt>
```

```js
import { createRunStore } from './components/genui/index.js';
const store = createRunStore();
store.subscribe((run) => {
  document.querySelector('vg-run-track').steps = run.steps;
  document.querySelector('vg-timeline').receipts = run.receipts;
});
// feed it your agent's event stream: store.dispatch(event)
```

Events and data shapes are in `CONVENTIONS.md`; the look and its reasons in `DESIGN.md`.

## Where the patterns come from

The component lists, protocols and pattern catalogues gathered in the `agent-ux`, `ui-motion` and `anti-slop-ui`
resources of the state-of-the-art plugin: plan / task / tool / confirmation / reasoning / sources / checkpoint / queue /
sub-agent / context-usage parts, AG-UI-shaped event streams with interrupts for approvals, A2UI-shaped declarative
surfaces, MCP-App-style host cards, the six before/during/after patterns and the twelve production surfaces beyond chat.
Nothing was copied from those libraries; the parts are written from scratch on the platform.

## Honest limits

- Built on 2026-12-18 and 19 by Claude Fable 5.2 (the agent, chat, states, GenUI, observe, canvas and docs libraries,
  the refund-desk demo) and Claude Opus 5.5 (client screens, kinetic scene and voice mode, eight brands with their
  own choreography, moods, use cases, the React registry). The act, controls, inputs, data and layers libraries, the
  Lapcount brand and the anatomy tokens came on 2026-12-22. Looks were checked by fresh agents playing non-technical
  judges scoring screenshots, not by real people.
- The React registry (`registry/`, shadcn format) covers all 159 parts: 168 items with the core, the themes, two blocks and five whole
  libraries.
  On 2026-12-22 the kit's items were installed, type-checked, built and rendered in one stack only, Next.js 16 with
  React 19. That run came before the items took their `agent-ux-` prefix and was not repeated since; the host URL is a
  placeholder. The 62 newest wrappers were tested the same way that day (all 168 items, Next.js 16 and React 19), also before the
  prefix. React 19 or later is required. Details: `registry/README.md`.
- Headless and pane captures come out black or frozen when the app window is hidden; check a capture before trusting it.

- Two fresh design reviews were run. The items left open by the second one were each reproduced again on 2026-12-22:
  Segfault now keeps the case of names everywhere (only its risk tags are lowercase), an email draft's attachments sit in
  the send bar so it cannot cover them, the record diff counts exactly the fields it lists, and a running step says
  "With your approval". Bonk's approval colour and the run track's shapes were already right and now have tests.
- The reported blue in Orvelle's composer could not be reproduced (light, dark, scoped, brand switched live, focused, busy,
  command list open), nor in the reviewed revision. A test now refuses literal colours there.
- A link placed directly in a slot of `vg-message`, `vg-reasoning`, `vg-rationale`, `vg-receipt` or `vg-host-card` takes the
  brand's link colour. A link wrapped in another element there, or slotted in a `states/` or `canvas/` part, keeps the
  browser's blue unless the page styles it.
- An order number means one order in the kit and the docs (`tests/story.test.mjs` holds the list).
  Segfault's outage credit is still 37 € in the kinetic scene and 84 € in the customer screen and the docs.
- An approval given in time stands even if a pause delays its action past the expiry. The mock can ask again instead
  (`recheckExpiryAtStart`, off by default): which one a real server should do is an open product decision.
- No real-browser interaction test pass: keyboard, drag and focus behaviour were checked by script in a few places only.

- Verified in Chrome only. No screen-reader pass was run; ARIA and keyboard behaviour are tested by script.
- The AG-UI mapping and the MCP App example are written from memory of those specs: check them against the current
  documents before depending on them.
- The agent in the demo is a scripted mock. Approvals are enforced inside that mock the way a server must enforce them.
