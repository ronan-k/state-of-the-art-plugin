# Presence

How an agent with a face or a voice shows its state. No orb: the agent is one trace in `--vg-ink`,
and each state is a different geometry of the same seven strokes, so states are told apart without
motion and without colour. Every state is also named in text.

```html
<script type="module" src="presence/index.js"></script>
<vg-presence state="listening" level="0.4" size="40"></vg-presence>
```

Files: `state-machine.js` (events to state, DOM-free), `_poses.js` (geometry, DOM-free), `_util.js`
(level smoothing, transcript tail, label throttle, DOM-free), `_icons.js` (mic-off, keyboard, hang-up),
then one file per component.

## State machine (`state-machine.js`)

| Export | What it does |
|---|---|
| `STATES` | `idle listening thinking speaking acting waiting error offline` |
| `TRANSITIONS`, `canTransition(from, to)` | Allowed moves. Offline only returns to idle; error only to idle, thinking, listening, offline |
| `MIN_DWELL` | ms a state stays once shown: listening 300, thinking 400, speaking 300, acting 400, waiting 600, error 1200 |
| `URGENT` | `waiting error offline` interrupt the dwell of the current state |
| `createPresence(now)` | `{ state, label, detail, since, level, pending, ctx }` |
| `reducePresence(presence, event, now)` | Pure reducer. Applies a due pending state, then the event |
| `tickPresence(presence, now)`, `nextDeadline(presence)` | Apply the pending state when its time has come; when that is |
| `describeEvent(event, ctx)` | The `{ state, label, detail }` an event asks for, or `null` |
| `progressive(label)` | "Search order history" to "Searching order history" (known verbs only) |
| `createPresenceStore({ now, setTimer, clearTimer })` | `dispatch(event)`, `subscribe(fn)`, `presence`, `reset()`, `destroy()`; schedules pending states |

Events handled: `run.started`, `plan.proposed`, `plan.decided`, `step.started`, `step.finished`, `text.delta`,
`text.done`, `approval.requested`, `approval.resolved`, `question.asked`, `question.answered`, `run.paused`,
`run.resumed`, `run.failed`, `run.finished`, `run.stopped`, `voice.listening`, `voice.speaking`, `voice.level`,
`voice.ended`, `connection.lost`, `connection.restored`. The last six are additions of this library to the
run stream in CONVENTIONS.md. `step.started` takes its label from `event.activity`, `event.label`, or the
step of the plan seen in `plan.proposed`.

## `<vg-presence>`

| Prop | Type | Default | |
|---|---|---|---|
| `state` | String | `idle` | One of `STATES` |
| `level` | Number 0..1 | `0` | Input level while listening, output level while speaking. Smoothed inside |
| `label` | String | state name | Plain words for the state; becomes the `aria-label` |
| `size` | Number | `24` | 16, 24, 40 or 96 px; other values snap to the nearest |
| `progress` | Number 0..1 | `-1` | Progress of the current action when known; negative = unknown (the arrow loops) |
| `still` | Boolean | `false` | Static pose only, no loop and no level following |
| `decorative` | Boolean | `false` | The label is written next to the mark: hide it from assistive tech, do not announce |

No events, no slots.
Transitions take `--vg-dur-2` (16 and 24 px) or `--vg-dur-3` (40 and 96 px) with `--vg-ease-out`, and restart
from the current geometry when interrupted. Frames are requested only while something moves, and not while
the element is off-screen or the tab is hidden. With reduced motion (or `still`) each state is a fixed pose.

Accessibility: `role="img"`, not focusable; a change to `waiting` or `error` is announced politely.

## `<vg-waveform>`

| Prop | Type | Default | |
|---|---|---|---|
| `levels` | Array of 0..1 | `[]` | A recorded clip, oldest first. Replaces the history |
| `mode` | String | `bars` | `bars` or `trace` |
| `height` | Number | `40` | px |
| `label` | String | `Audio level` | What is measured, for assistive tech |

| Method | |
|---|---|
| `push(level)` | Add one live sample. Call at a steady rate (about 20 per second) |
| `attach(mediaStream)` | Read levels from a stream the host already has, through an `AnalyserNode`. Returns `false` if Web Audio is missing. Never asks for the microphone |
| `detach()` | Stop reading. The stream stays the host's to stop |
| `clear()` | Forget the history |

| Event | Detail | |
|---|---|---|
| `vg-level` | `{ level }` | One per analyser sample after `attach()` |

No samples for 600 ms: the display freezes, turns grey and shows "Paused". No samples at all: a flat
baseline and "No audio yet". Reduced motion: one still 12-segment meter of the latest level.

## `<vg-voice-bar>`

| Prop | Type | Default | |
|---|---|---|---|
| `state` | String | `listening` | Presence state of the agent |
| `label` | String | state name | What is happening, in plain words |
| `level` | Number 0..1 | `0` | Level of whoever is talking |
| `transcript` | String | | Live partial transcript; one line, the start is dropped so the newest words stay |
| `speaker` | String | | Whose words they are: "You", "Refund agent" |
| `hint` | String | | Shown while there is no transcript |
| `started-at` | Number (ms) | | Start of the session; empty hides the timer |
| `muted` | Boolean | `false` | Microphone muted |
| `ended` | Boolean | `false` | Session over: timer stops, controls disabled |
| `problem` | String | | `denied`, `no-microphone` or `unsupported`: shows the explanation and what to do |
| `agent` | String | | Agent name for the group label |

| Event | Detail | |
|---|---|---|
| `vg-voice-mute` | `{ muted }` | Cancelable. Applied only if not prevented |
| `vg-voice-end` | `{ elapsedMs }` | Cancelable. Sets `ended` if not prevented |
| `vg-voice-type` | `{ transcript }` | "Type instead" was chosen |
| `vg-voice-retry` | `{ problem }` | "Try again" in a problem state |

Keyboard: Tab reaches Mute (a toggle with `aria-pressed`), End, Type instead; Enter or Space activates.
The transcript is not a live region. The bar never calls `getUserMedia`.

## `<vg-status>`

| Prop | Type | Default | |
|---|---|---|---|
| `state` | String | `online` | `online`, `working`, `needs-you`, `paused`, `failed`, `offline` |
| `label` | String | state name | Replaces the default label |
| `detail` | String | | Quieter second part; truncates with a title |
| `pulse` | Boolean | `false` | Pulse the mark while working; off under reduced motion |

Marks (14px, the kit icon style): solid disc, ring with core, the hand in `--vg-costly`, pause bars, circled X in `--vg-fail`, empty ring. They are the same marks `agent/` uses for running, waiting and failed. No events.

Accessibility: not focusable; a change to `needs-you` or `failed` is announced politely.

## `<vg-activity>`

| Prop | Type | Default | |
|---|---|---|---|
| `label` | String | | Current activity in the user's words. Each new value joins the queue |
| `labels` | Array | | Several at once |
| `state` | String | `acting` | Pose of the small mark |
| `started-at` | Number (ms) | when it appeared | Start of the work |
| `stuck-after` | Number (s) | `20` | When "Still working. Stop?" appears; `0` never |
| `done` | Boolean | `false` | Work over: no sweep, timer stops |

| Method | |
|---|---|
| `push(label)` | Queue a label. Text never changes faster than every 600 ms; at most 3 wait, older ones are dropped |

| Event | Detail | |
|---|---|---|
| `vg-stop` | `{ label, elapsedMs }` | Cancelable. The host stops the run, then sets `done` |

Elapsed seconds show after 2 s.

Keyboard: the Stop button is a normal button.

Accessibility: the label is a polite `role="status"`; the seconds are not announced.

## `<vg-agent-badge>`

| Prop | Type | Default | |
|---|---|---|---|
| `name` | String | `Agent` | |
| `role` | String | | What it is for |
| `model`, `version` | String | | Shown in small monospace type |
| `autonomy` | String | | `observe`, `suggest`, `ask`, `auto`, or your own sentence |
| `state` | String | `idle` | Presence state of the mark |
| `state-label` | String | state name | What the state means now |
| `variant` | String | `full` | `full` or `compact` |
| `reach` | Array | `[]` | `["Order history"]` or `[{ label, detail, tier }]` |
| `cannot` | Array | `[]` | What it cannot reach |
| `operator`, `contact` | String | | Who runs it and how to reach them |
| `open` | Boolean | `false` | Details popover open |

| Method | |
|---|---|
| `show()`, `close()`, `toggle()` | Open or close the details |

| Event | Detail |
|---|---|
| `vg-badge-toggle` | `{ open }` |

Keyboard: Enter or Space on the badge button opens the details (`role="dialog"`, labelled, focus trapped);
Escape or a click outside closes; focus returns to the button after Escape or Close.
