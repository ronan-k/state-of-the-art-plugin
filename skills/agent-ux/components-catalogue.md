# Catalogue: the 159 parts by library

Listed from the kit in `components/` on 2026-12-19, updated 2026-12-22 (159 parts, 16 libraries). Folder under `components/` = library id; each part has a live page under `docs/` (client parts: `client/gallery.html`; the scene: `kinetic/stage.html`). Regenerate rather than edit by hand if the kit changes.

## Agent (`agent/`, 25)

| Part | What it is |
|---|---|
| `vg-approval` | One costly action waiting for a yes |
| `vg-autonomy` | How much the agent may do, set per kind of task rather than by one global switch |
| `vg-budget` | Time and cost so far against the limit the user set |
| `vg-checkpoint` | A restore point in a run |
| `vg-citation` | Numbered marker inside a sentence |
| `vg-clarify` | The agent is unsure and asks instead of guessing |
| `vg-context-meter` | How full the context window is and with what |
| `vg-evidence` | What a result rests on, laid out like a lab notebook |
| `vg-failure` | A failed run shown as a state, not an apology |
| `vg-handoff` | Passing a task to a person |
| `vg-plan` | What the agent intends to do, shown before it does anything |
| `vg-queue` | Messages the user sent while the agent was busy |
| `vg-rationale` | One short reason, tied to what the user actually said |
| `vg-receipt` | The proof an action leaves behind |
| `vg-run-controls` | Stop, pause and resume, always within reach while the agent works |
| `vg-run-track` | A run drawn as a line with stations, like a railway line diagram |
| `vg-scope` | What the agent can reach, what it cannot, and what it remembers |
| `vg-source` | One source the agent read |
| `vg-steps` | The run as a vertical list in plan order, cut into honest sections |
| `vg-subagent` | A delegated sub-agent |
| `vg-subagent-group` | Several sub-agents running in parallel under one summary line |
| `vg-taskboard` | Who is doing what, outside the transcript |
| `vg-timeline` | Every receipt in order, outside the chat |
| `vg-tool-call` | One tool call, named in the user's words |
| `vg-trust-metrics` | Is the agent earning its autonomy? Five measures as one instrument panel |

## Client (`client/`, 12)

| Part | What it is |
|---|---|
| `vg-agent-fill` | A form the assistant fills in front of the customer, every field still editable |
| `vg-app-bar` | The top of a client screen: back, the brand’s mark and name, one action |
| `vg-assistant-sheet` | The in-app assistant as a bottom sheet, typed or spoken |
| `vg-case-tracker` | An order or case the assistant keeps up to date, the current step alive |
| `vg-customer-receipt` | The confirmation the customer keeps: amount, what happened, when the money arrives |
| `vg-did-for-you` | What your assistant did on your account, by day, with Undo while it lasts |
| `vg-human-handoff` | Handing over to a person who already knows the story |
| `vg-not-sure` | The assistant is not sure: what it understood, two or three choices, a person |
| `vg-permission-ask` | A plain question before anything that costs or cannot be taken back |
| `vg-phone` | A device frame for client screens, with island, status bar and home bar |
| `vg-voice-mode` | Full-screen voice: the live transcript, key words turning into actions |
| `vg-waiting` | A friendly wait with steps the customer understands, never a bare spinner |

## Kinetic (`kinetic/`, 2)

| Part | What it is |
|---|---|
| `vg-kinetic-scene` | Your words become actions you can watch, stop and take back |
| `vg-kinetic-voice` | A spoken request on a phone: the transcript is the screen, key words become actions |

## Chat (`chat/`, 8)

| Part | What it is |
|---|---|
| `vg-attachment` | A file as a chip |
| `vg-code-block` | Code with a language label, copy, optional line numbers and a wrap toggle |
| `vg-markdown` | Markdown that can be read while it is still being written |
| `vg-message` | One turn in a thread |
| `vg-prompt-input` | The composer, with attachments and a stop button |
| `vg-reasoning` | “Thought for 12 s”, collapsible |
| `vg-suggestions` | Starter prompts or follow-ups, as a plain list of buttons |
| `vg-thread` | The message scroller |

## GenUI (`genui/`, 7)

| Part | What it is |
|---|---|
| `vg-choice` | Pick one option (radio) or several (checkbox) from a short list an agent offered |
| `vg-data-table` | A compact table for what an agent found |
| `vg-form` | A short form an agent asked for, built from a list of fields |
| `vg-host-card` | The frame for a card shown inside someone else’s assistant |
| `vg-run-debug` | A plain, complete view of a run state, for docs pages and debugging |
| `vg-run-inspector` | A developer view of a run store |
| `vg-surface` | Draws UI an agent describes, with this kit’s own parts |

## Canvas (`canvas/`, 9)

| Part | What it is |
|---|---|
| `vg-artifact` | The frame around one thing the agent produced, beside the conversation |
| `vg-canvas-layout` | The two-pane shell |
| `vg-checklist-artifact` | A task list the agent keeps up to date and the person can correct |
| `vg-diff` | Two texts, what changed between them, and a decision per change |
| `vg-email-draft` | An email to approve before it goes: the classic costly artifact |
| `vg-inline-ask` | Select text inside the slotted content and ask the agent about exactly that |
| `vg-record-diff` | Before and after of a structured record (a CRM contact, an order, a ticket) |
| `vg-suggest-doc` | A document with the agent's proposed edits shown in place, like tracked changes |
| `vg-version-history` | The versions of one artifact as a line with stations |

## Observe (`observe/`, 10)

| Part | What it is |
|---|---|
| `vg-audit-log` | The append-only record of consequential actions |
| `vg-autonomy-ledger` | The audit trail of trust |
| `vg-compare` | Two outputs for the same case, side by side, differences marked |
| `vg-cost-chart` | Spend over time as stacked bars, against a budget |
| `vg-eval-scorecard` | The result of an eval suite for one agent version |
| `vg-feedback-inbox` | What people said about the agent's work, as a triage list |
| `vg-latency-chart` | How long things take |
| `vg-run-table` | The past runs of an agent as a dense, sortable list |
| `vg-tool-health` | One row per tool |
| `vg-trace` | One run, dissected |

## Presence (`presence/`, 6)

| Part | What it is |
|---|---|
| `vg-activity` | What the agent is doing right now, in the user's words, instead of "Thinking…" |
| `vg-agent-badge` | The agent's identity wherever it works |
| `vg-presence` | The agent's mark |
| `vg-status` | A small status indicator for an agent or a connection |
| `vg-voice-bar` | The control strip of a voice session |
| `vg-waveform` | The recent history of a voice level, as bars or as a trace |

## States (`states/`, 10)

| Part | What it is |
|---|---|
| `vg-async` | One region, every state it can be in |
| `vg-banner` | A condition that affects the whole page |
| `vg-confirm` | For the few actions that cannot be undone |
| `vg-empty` | An empty state that says why it is empty and what to do next |
| `vg-error` | An error state |
| `vg-inline-edit` | Edit one field in place with honest save feedback |
| `vg-progress` | How far along a process is, in words and numbers, never a lone spinner |
| `vg-skeleton` | A placeholder shaped like the content it replaces |
| `vg-state-switcher` | A development aid |
| `vg-toaster` | Feedback that does not block: “Deleted. Undo” instead of “Are you sure?” |

## Motion (`motion/`, 7)

| Part | What it is |
|---|---|
| `vg-collapse` | Animated disclosure of content whose height is not known |
| `vg-motion-lab` | A review tool for docs and development |
| `vg-number` | A number that changes in front of the user |
| `vg-presence-list` | Enter, exit and reorder for any list of elements (receipts, toasts, steps) |
| `vg-reveal` | A one-time enter for content that scrolls into view |
| `vg-stream-text` | Text that arrives in pieces |
| `vg-swap` | One small piece of UI that changes state in place |

## Themes (`themes/`, 1)

| Part | What it is |
|---|---|
| `vg-brand-switcher` | Choose the brand the page wears |

## Act (`act/`, 6)

| Part | What it is |
|---|---|
| `vg-act-layer` | Your words fly to what they change, on any page, and can be taken back |
| `vg-assistant-panel` | The assistant beside the page, docked or as a column, with its voice and history |
| `vg-proposals` | Numbered ideas from the assistant: pick one, the others leave |
| `vg-recognised-chips` | What was understood in a sentence, sorted into lists |
| `vg-spoken-line` | A sentence, typed or spoken, whose words light up and become actions |
| `vg-touched` | Shows which field the assistant filled, what was there before, and puts it back |

## Controls (`controls/`, 17)

| Part | What it is |
|---|---|
| `vg-button` | Every weight of labelled button, with busy and soon as real states |
| `vg-count` | A number on a badge that rolls, grows and leaves |
| `vg-danger-button` | The whole flow in one place: button, confirmation, done |
| `vg-dot` | The smallest marks: a day, an ear, a thought |
| `vg-filter-pills` | Small pills that narrow a list, several at once or one at a time |
| `vg-icon-button` | An icon alone in 44 px, with a badge that rolls and a bell that answers |
| `vg-initials` | An account as two letters |
| `vg-list` | Numbered steps or points in the shape of the brand |
| `vg-mic-button` | The wide button that listens, with a halo and five bars |
| `vg-more-menu` | The … button and the secondary actions behind it |
| `vg-radio-group` | One of several, with a point that travels to the new choice |
| `vg-rating` | Five numbered steps, the chosen one solid |
| `vg-row-actions` | Move up, move down, remove, and the row really moves |
| `vg-segmented` | Joined choices with one marker that glides between them |
| `vg-stepper` | How many: minus, a number that rolls, plus |
| `vg-tab-bar` | The places of an app, with icons drawn as you enter |
| `vg-toggle-button` | A button that stays down: follow, remind, favourite |

## Inputs (`inputs/`, 9)

| Part | What it is |
|---|---|
| `vg-autocomplete` | A few letters, then the arrows; new words can be suggested |
| `vg-checkbox` | Swept in, ticked, settled the way the brand settles |
| `vg-code-field` | Six cells, one paste, and a new code when it runs out |
| `vg-date-field` | Type a day the way you say it, or pick it in the month |
| `vg-file-field` | Drop files, watch each one arrive, see why one is refused |
| `vg-search-field` | A magnifier, and a key that brings you here from anywhere |
| `vg-select` | One out of many, in a list the brand draws |
| `vg-tag-input` | Words become chips; heard ones fly in, removed ones shrink |
| `vg-text-field` | A text, an email, a number or a note, checked on leaving |

## Data (`data/`, 14)

| Part | What it is |
|---|---|
| `vg-check-list` | A list by sections where every tick is drawn, struck and counted |
| `vg-chevron-steps` | Where a thing stands: done, now, to come |
| `vg-content-card` | A picture, a name, two facts and a heart |
| `vg-cover` | A pile that fans out a little under the pointer |
| `vg-disclosure` | A line with a triangle that opens on more |
| `vg-figure` | A small label over a large value, alone or in a row |
| `vg-mark-text` | A marker, a strike or a halo drawn along the words |
| `vg-nav-list` | Rows that lead somewhere, with a chevron that steps forward |
| `vg-page-title` | A very large title whose key words rise into place |
| `vg-rule` | A line that means something: a total, a pause, a remark |
| `vg-table` | Figures lined up on the right, blocks on a phone |
| `vg-tag` | Six kinds of label, told apart by shape as well as colour |
| `vg-terms` | Names and values: an order, a parcel, a data sheet |
| `vg-week` | Seven days as dots that fill, or day by day with what is planned |

## Layers (`layers/`, 16)

| Part | What it is |
|---|---|
| `vg-busy-region` | What was there stays readable while it is being updated |
| `vg-command-palette` | Press slash, type two letters, press Enter |
| `vg-dialog` | A window over the page, for work that needs it to wait |
| `vg-drawer` | A panel from any edge, that can be thrown back with a finger |
| `vg-edit-panel` | Change one thing right under its row |
| `vg-footer` | The end of a page: name, links, legal line |
| `vg-level-meter` | Five bars that say I hear you |
| `vg-menu` | A button and the short list of things it can do |
| `vg-notice` | A sentence beside the thing it is about: saved, refused, careful |
| `vg-page` | How a page comes in and leaves: band, title, then its blocks one after the other |
| `vg-popover` | A small panel hung from a button, for a detail on demand |
| `vg-side-rail` | The sections of a product, folding away to their icons |
| `vg-timer` | Minutes going by, and a bell only if you asked for one |
| `vg-top-bar` | Product, section, search, new, alerts and account, at the top of every page |
| `vg-undo-bar` | Ten seconds to take it back, with a line that waits for you |
| `vg-verdict` | One big figure and what to think of it |
