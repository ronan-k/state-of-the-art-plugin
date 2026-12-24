# Chat

The conversation library. `import '../chat/index.js'` registers every element and re-exports the classes
and the pure logic. Demo and states: `docs/index.html?lib=chat` (one page per part, `docs/c.html?c=<tag>`). Tests: `node --test tests/chat.test.mjs`.

```html
<vg-thread id="thread">
  <vg-message role="user" at="…" editable>Refund order #4821</vg-message>
  <vg-message role="agent" author="Refund agent" status="streaming">
    <vg-reasoning streaming></vg-reasoning>
    <vg-markdown streaming></vg-markdown>
  </vg-message>
</vg-thread>
<vg-prompt-input id="composer"></vg-prompt-input>
```

```js
composer.addEventListener('vg-submit', async (e) => {
  const user = addUserMessage(e.detail.text);      // append a <vg-message role="user">
  thread.startTurn(user);                          // place it near the top, reserve space below
  const { message, md } = addAgentMessage();       // status="streaming", <vg-markdown streaming>
  composer.busy = true;
  for await (const delta of stream) md.append(delta);   // text.delta
  md.streaming = false; message.status = 'done'; composer.busy = false;   // text.done
});
composer.addEventListener('vg-stop', () => abort());   // then md.streaming = false; message.status = 'stopped'
```

## `<vg-markdown>` (`markdown.js`)

Streaming-tolerant Markdown, written from scratch. Finished blocks are rendered once and never touched
again; only the last block is patched; updates are batched per animation frame.

| Prop (attribute) | Type | Default | |
|---|---|---|---|
| `text` | String | `''` | Markdown source. If empty, the element's own text content is used. |
| `streaming` | Boolean | false | Text is still arriving: open syntax at the tail is completed, partial markers are held back. Set false when the stream ends. |
| `citations` | Source[] | `[]` | Turns `[^1]` into a button. Without it the marker stays as written. |
| `headingBase` (`heading-base`) | Number | 3 | Tag given to `#`: 3 renders `#` as `h3`. |
| `caret` | Boolean | true | Caret at the end of the text while streaming. `caret="false"` hides it. |

| Method | |
|---|---|
| `append(delta)` | Add text to the end. Many calls in a frame cost one render. |
| `flush()` | Render now instead of on the next frame. |

| Event | Detail | |
|---|---|---|
| `vg-cite-open` | `{ index, source }` | A `[^n]` marker was activated. |
| `vg-copy` | `{ text, language }` | From a nested code block (cancelable). |

Supported: headings, paragraphs, bold, italic, strike, inline code, fenced code with language, blockquote,
ordered, unordered, nested and task lists, tables with alignment, rules, links, autolinks, hard breaks,
`[^n]` markers. Not supported on purpose: raw HTML (shown as text), images (rendered as a link, nothing is
fetched), setext headings, indented code, reference links. Links: `http`, `https`, `mailto` only, with
`target="_blank" rel="noopener noreferrer"`.

CSS custom properties: `--vg-md-measure` (default `68ch`), `--vg-md-size` (default `--vg-text-md`).

Keyboard: tables are focusable scroll regions; citation markers and links are in the tab order.

## `<vg-code-block>` (`code-block.js`)

| Prop (attribute) | Type | Default | |
|---|---|---|---|
| `code` | String | `''` | The source. If empty, the element's own text content is used (dedented). |
| `language` | String | `''` | `js ts json bash python sql html` and aliases are tinted; anything else is plain. |
| `label` | String | `''` | Header text instead of the language name, e.g. a file name. |
| `streaming` | Boolean | false | Shows "Writing". |
| `lineNumbers` (`line-numbers`) | Boolean | false | |
| `wrap` | Boolean | false | Wrap long lines instead of scrolling sideways. |

| Event | Detail | |
|---|---|---|
| `vg-copy` | `{ text, language }` | Cancelable: `preventDefault()` to copy it yourself. |

Keyboard: the code area is focusable and scrolls with the arrow keys; Wrap and Line numbers are toggle
buttons (`aria-pressed`); Copy announces "Code copied".

## `<vg-thread>` (`thread.js`, rules in `scroll-logic.js`)

Give it a height (it fills its container: `height: 100%`). Children go in the default slot.

| Prop | Type | Default | |
|---|---|---|---|
| `label` | String | `Conversation` | Accessible name of the log. |

| Method / getter | |
|---|---|
| `startTurn(messageEl)` | Call after appending the user's message: it is placed near the top with a glimpse of the previous one, space is reserved below, and the view holds still while the answer grows. |
| `scrollToLatest()` | Scroll to the end and follow again. |
| `following` | Boolean: is the view pinned to the latest message. |
| `unread` | Number of messages that arrived out of view. |

| Event | Detail | |
|---|---|---|
| `vg-follow-change` | `{ following }` | The reader left the bottom, or came back. |

Behaviour: follows the bottom only while the reader is there; stops on wheel up, touch drag, PageUp,
ArrowUp, Home, Shift+Space, scrollbar press, text selection, Ctrl/Cmd+F; resumes when they scroll back to
the bottom or press "Jump to latest" (which shows the count of messages that arrived out of view).
CSS custom properties: `--vg-thread-measure` (760px), `--vg-thread-pad`, `--vg-thread-margin` (`0 auto`).

Accessibility: it watches the `status` attribute of its children and announces "Agent is responding",
"Response complete", "Response stopped", "Response failed"; tokens are never announced
(`role="log"` with `aria-live="off"` and `aria-busy` while a child is streaming).

## `<vg-message>` (`message.js`)

| Prop (attribute) | Type | Default | |
|---|---|---|---|
| `role` | `user` \| `agent` \| `system` | `agent` | |
| `author` | String | `You` / `Agent` | Name above the message. |
| `at` | ms or ISO string | | Time sent. |
| `status` | `streaming` \| `done` \| `stopped` \| `failed` | `done` | Streaming hides the actions; stopped shows "Stopped by you"; failed shows the error and Retry. |
| `text` | String | `''` | Plain source: used by Copy and Edit, and shown when nothing is slotted. |
| `error` | String | | Why it failed. |
| `editable` | Boolean | false | User messages: offer Edit. |
| `edited` | Boolean | false | Shows "Edited". |
| `feedback` | `good` \| `bad` \| `''` | `''` | |
| `branch`, `branches` | Number | 1, 1 | `branches > 1` shows "2 / 3" with previous and next. |
| `actions` | String | `copy retry feedback` | Which footer actions an agent message offers. |

| Slot | |
|---|---|
| default | The content, typically `<vg-reasoning>` then `<vg-markdown>`. Plain text for a user message. |
| `sources` | Sources under the content. Links put here directly sit side by side; anything else takes its own line. |

Links: an `<a>` placed directly in a slot takes the kit's link colour (`--vg-ink`), so it follows the brand; the same
holds for `<vg-reasoning>`, `<vg-rationale>`, `<vg-receipt>` and `<vg-host-card>`. A part cannot style a link wrapped in
another element (`<p slot="sources"><a>…</a></p>`): that one belongs to the page and keeps the browser's blue until the
page says `vg-message a { color: var(--vg-ink); }`. Your own `a` rules always win over the kit's.

| Event | Detail | Cancelable |
|---|---|---|
| `vg-copy` | `{ text }` | yes |
| `vg-retry` | `{ text }` | no |
| `vg-feedback` | `{ value: 'good' \| 'bad' \| null }` | yes |
| `vg-branch-change` | `{ branch, branches }` | yes: the host swaps the content |
| `vg-message-edit` | `{ text, previous }` | yes: the host resends |

Keyboard: every action is a button; rating buttons are toggles (`aria-pressed`); in the editor
Cmd/Ctrl+Enter saves and Escape cancels, and focus returns to Edit.
Note: the `role` attribute carries the message role as the brief asked; `user`/`agent`/`system` are not
ARIA roles, so assistive tech ignores it and reads the inner `<article>`.

## `<vg-prompt-input>` (`prompt-input.js`, logic in `prompt-logic.js`)

| Prop (attribute) | Type | Default | |
|---|---|---|---|
| `label` | String | `Message the agent` | Real label, visually hidden. |
| `placeholder` | String | | |
| `value` | String | `''` | The text in the field. |
| `busy` | Boolean | false | Agent running: Enter queues, Send becomes Stop. The field stays live. |
| `commands` | `[{ trigger: '/' \| '@', value, label?, hint? }]` | `[]` | Suggestions for `/` at the start of a line and `@` after a space. |
| `queued` | String[] | `[]` | Messages waiting, shown above the field with a remove button each. The host owns the list. |
| `maxLength` (`max-length`) | Number | 0 | Character limit; over it, sending is refused and the hint says by how much. |
| `accept` | String | `''` | Like an input's accept: `image/*,.pdf`. |
| `maxSize` (`max-size`) | Number | 10 MB | Bytes per file. |
| `maxFiles` (`max-files`) | Number | 6 | |
| `noAttach` (`no-attach`) | Boolean | false | No attach button; dropped and pasted files are ignored. |
| `maxRows` (`max-rows`) | Number | 8 | Height before the field scrolls. |

| Slot | |
|---|---|
| `controls` | Left side of the bar: autonomy chip, model picker. |

| Method / getter | |
|---|---|
| `focus()`, `clear()`, `submit()` | |
| `attachments` | `[{ id, file, name, size, type, url, status, progress, error }]` |
| `addFiles(files)` | Validate and attach; returns the new ids. |
| `updateAttachment(id, patch)` | e.g. `{ status: 'uploading', progress: 0.4 }`. |
| `removeAttachment(id)` | |

| Event | Detail | Cancelable |
|---|---|---|
| `vg-submit` | `{ text, attachments }` | yes: keeps the text in the field |
| `vg-queue` | `{ text, attachments }` | yes. Fired instead of `vg-submit` while `busy`. |
| `vg-stop` | `{}` | no |
| `vg-queue-remove` | `{ index, text }` | no |
| `vg-command` | `{ command }` | no |
| `vg-attach` | `{ attachments }` | no |
| `vg-attachment-remove` | `{ attachment }` | no |

Keyboard: Enter sends (or queues), Shift+Enter is a new line, Enter during IME composition is ignored.
With suggestions open: ArrowUp/ArrowDown move, Enter or Tab choose, Escape closes
(listbox with `aria-activedescendant`; focus never leaves the field). Files: button, paste, drag and drop.

## `<vg-attachment>` (`attachment.js`)

| Prop | Type | Default | |
|---|---|---|---|
| `name` | String | | File name (truncated with a title). |
| `size` | Number | 0 | Bytes. |
| `type` | String | | MIME type, picks the kind icon. |
| `url` | String | | Image thumbnail: `blob:`, `https:` or `data:image/…`. |
| `status` | `ready` \| `uploading` \| `error` | `ready` | |
| `progress` | Number | 0 | 0 to 1, while uploading. |
| `error` | String | | Shown when status is `error`. |
| `removable` | Boolean | false | Shows a remove button. |

| Event | Detail | |
|---|---|---|
| `vg-remove` | `{ name }` | The owner removes the chip. |

## `<vg-suggestions>` (`suggestions.js`)

| Prop | Type | Default | |
|---|---|---|---|
| `items` | `[{ label, detail?, prompt?, id? }]` or strings | `[]` | |
| `label` | String | | Heading: "Start with", "Next". |
| `dense` | Boolean | false | Compact rows for follow-ups. |

| Event | Detail |
|---|---|
| `vg-suggest` | `{ item, index, prompt }` (`prompt` falls back to `label`) |

Keyboard: a list of real buttons, Tab and Enter.

## `<vg-reasoning>` (`reasoning.js`)

| Prop (attribute) | Type | Default | |
|---|---|---|---|
| `streaming` | Boolean | false | Thinking now: opens itself and the time ticks. When it turns false the block closes, unless the reader opened it. |
| `open` | Boolean | false | Expanded. |
| `startedAt` (`started-at`) | ms or ISO | now | |
| `durationMs` (`duration-ms`) | Number | measured | "Thought for 12 s". |
| `reasons` | String[] | `[]` | Short reasons, one line each. |

Slot: default, for richer content inside the disclosure. Event: `vg-toggle` `{ open }`.

Keyboard: the summary is a button with `aria-expanded`; collapsed content is `inert`.

## Pure modules (no DOM, importable from node)

| File | Exports |
|---|---|
| `markdown-parse.js` | `parseMarkdown(text, { streaming })`, `renderBlocks(blocks, { citations, headingBase, codeBlock })`, `renderBlock`, `parseInline`, `renderInline`, `markdownToHtml`, `createIncremental()`, `safeUrl`, `escapeHtml` |
| `highlight.js` | `tokenize(code, lang)`, `highlightLines`, `resolveLang`, `langLabel` |
| `scroll-logic.js` | `initialState()`, `reduce(state, event)`, `atBottom`, `hasBelow`, `turnSpacer`, `turnScrollTop`, `anchorDelta`, `pickAnchor`, `announcementFor`, `jumpLabel`, `isLeaveKey` |
| `prompt-logic.js` | `findTrigger`, `filterCommands`, `applyCommand`, `moveActive`, `validateFiles`, `formatBytes`, `fileKind`, `fileExt`, `lengthHint`, `estimateTokens` |
| `stream.js` | `streamText(text, { chunk, interval, signal })` async generator, `frameBatcher(fn)` with `.flush()` and `.cancel()` |

Local helpers (not in core): `_util.js` (`copyText`, `deepActive`, `composedContains`, `toTime`) and
`_icons.js` (`chevron-left`, `image`, `sheet`, `text`, `wrap`, `lines`, `queue`).

## Checks

- `node --test tests/chat.test.mjs` covers the pure modules (parser at every prefix length, sanitiser, tokenizer, scroll state machine, prompt logic, stream helpers). No DOM needed.
- `chat/_selftest.html` covers what node cannot see: real scrolling in `<vg-thread>` (follow, stop on wheel and PageUp, Jump to latest, a turn starting near the top, reserved space, no shift above the reading position), DOM identity of finished Markdown blocks, the composer's keyboard and focus rules, message editing and branches, reasoning auto-collapse, code-block copy. Open it in a browser and read the PASS/FAIL list; it ends with `DONE n/n`. It needs real frames, so a headless run with `--virtual-time-budget` reports false failures: drive it in real time instead.

## Notes for hosts

- `<vg-message>` uses the `role` attribute for user/agent/system, as the brief asked. That name is also ARIA's; the element's own semantics live on the inner `<article>`.
- A table streams row by row, so its column widths settle as rows arrive. Header-only and partial rows are never drawn.
- In `<vg-prompt-input>` the queue and attachment rows stay in the tree (hidden when empty) so that re-rendering never moves the field and drops its focus.
