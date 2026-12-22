// What the kit's doc comments cannot say in a form registry/generate.mjs can read: shapes held in a variable,
// unions written as prose, setters that are not in `static props`. Everything else is generated.

const PRESENCE = '"idle" | "listening" | "thinking" | "speaking" | "acting" | "waiting" | "error" | "offline"';
const LEVEL = '"watch" | "propose" | "approve" | "alone"';
const APPROVALS = 'VgStepApproval[] | { byId: Record<string, VgStepApproval>; order?: string[] }';
const STORE = '{ getState: () => unknown; dispatch: (event: any) => void; subscribe: (fn: (state: any, event: any) => void) => () => void; reset?: () => void }';
const FILES = 'Array<{ name: string; size?: number; href?: string }>';
const EMAIL = `{ to: string[]; cc: string[]; subject: string; body: string; attachments: ${FILES} }`;
const HUNKS = '{ hunks: string[]; all: boolean; changes: Array<{ id: string; index: number; oldStart: number; newStart: number; before: string; after: string }> }';
const RECORD_FIELDS = '{ paths: string[]; all: boolean; mode: "applied" | "proposed"; fields: Array<{ path: string; label: string; kind: string; before: unknown; after: unknown }> }';
const RANGE = '{ start: number; end: number }';
const COMMAND = '{ id: string; label: string; hint?: string; group?: string; icon?: string; keywords?: string; href?: string }';
const MENU_ITEM = '{ id: string; label: string; icon?: string; hint?: string; href?: string; danger?: boolean; disabled?: boolean; group?: string }';
const RAIL_ITEM = '{ id: string; label: string; icon?: string; href?: string; count?: number; group?: string }';
const CHIP = '{ id: string; text: string; note?: string; list: string }';
const PROPOSAL = '{ id: string; title: string; lines?: string[]; mark?: string; price?: string }';
const NONE = 'Record<string, never>';
const CLOSE_REASON = '"escape" | "scrim" | "button" | "drag"';
const LAYER_EVENTS = { 'vg-open': NONE, 'vg-close': `{ reason: ${CLOSE_REASON} }` };
const FLOAT_EVENTS = { 'vg-open': NONE, 'vg-close': NONE };
const LAYER_METHODS = { show: '(): void', close: '(): void', requestClose: `(reason: ${CLOSE_REASON}, forced?: boolean): boolean` };
const FLOAT_METHODS = { show: '(how?: "code" | "pointer" | "key" | "last"): void', hide: '(): void', place: null };
const OPTION = '{ id: string; label: string; detail?: string; meta?: string; icon?: string; disabled?: boolean }';
const NAMED = '{ name: string }';
const TEXT = '{ name: string; value: string }';
const CHECK_LINE = '{ id: string; label: string; amount?: string; note?: string; done?: boolean; fresh?: boolean }';
const NAV_ROW = '{ id: string; label: string; detail?: string; meta?: string; href?: string; icon?: string; image?: string; action?: string; disabled?: boolean }';
const DAY = '{ date: string; items?: Array<{ id?: string; label: string; detail?: string; slot?: string; href?: string }>; note?: string }';
const SUGGESTION = '{ label: string; detail?: string; prompt?: string; id?: string }';

/**
 * props: TypeScript type per prop. add: fields the element reads that its comment leaves out, per prop.
 * events: detail type per event. extra: setters that are not in `static props`.
 */
export const OVERRIDES = {
  /* ---------- act ---------- */
  'vg-act-layer': {
    props: { mark: '"auto" | "halo" | "underline" | "none"' },
    events: {
      'vg-act-start': '{ run: VgActRun; items: VgActItem[] }',
      'vg-act-land': '{ run: VgActRun; item: VgActItem }',
      'vg-act-wait': '{ run: VgActRun; item: VgActItem }',
      'vg-act-end': '{ run: VgActRun; status: VgActRun["status"]; items: VgActItem[] }',
    },
  },
  'vg-assistant-panel': {
    props: { layout: '"docked" | "column"', state: PRESENCE, messages: 'Array<{ id: string; role: "user" | "agent"; text: string }>' },
    events: { 'vg-panel-close': NONE, 'vg-panel-history': '{ open: boolean }', 'vg-panel-mic': '{ on: boolean }', 'vg-panel-send': '{ text: string }' },
  },
  'vg-proposals': {
    props: { items: `Array<${PROPOSAL}>` },
    events: { 'vg-proposal-choose': `{ item: ${PROPOSAL}; number: number }`, 'vg-proposal-reopen': '{ id: string }' },
  },
  'vg-recognised-chips': {
    props: { lists: 'Array<{ id: string; label: string; empty?: string }>', chips: `Array<${CHIP}>` },
    events: { 'vg-chips-cancel': `{ chips: Array<${CHIP}> }`, 'vg-chip-remove': `{ chip: ${CHIP} }` },
  },
  'vg-spoken-line': {
    types: [
      `/** What one recognised word does: an entry of what \`plan\` returns. */
export type VgSpokenPhrase = Omit<VgActTarget, "source" | "data"> & {
  word: string;
  /** Label of the yes button of a costly word. */
  yes?: string;
};`,
    ],
    props: { plan: '((text: string) => VgSpokenPhrase[])', state: '"idle" | "hearing" | "acting" | "waiting" | "done" | "back"' },
    events: {
      'vg-line-change': '{ text: string; found: number }',
      'vg-line-mic': '{ on: boolean }',
      'vg-line-run': '{ text: string; items: Array<VgSpokenPhrase & { source: () => Element | null; data: VgSpokenPhrase }> }',
      'vg-line-done': '{ text: string; run: VgActRun }',
      'vg-line-back': '{ text: string; run: VgActRun }',
    },
  },
  'vg-touched': { props: { kind: '"written" | "pointed" | "target" | "row" | "reply"' }, events: { 'vg-touched-back': '{ was: string }' } },

  /* ---------- layers ---------- */
  'vg-command-palette': {
    props: { items: `Array<${COMMAND}>`, recent: `Array<${COMMAND}>` },
    events: { ...LAYER_EVENTS, 'vg-query': '{ query: string }', 'vg-select': `{ id: string; item: ${COMMAND}; query: string }`, 'vg-more': '{ query: string }' },
  },
  'vg-dialog': { props: { size: '"small" | "medium" | "large"' }, events: LAYER_EVENTS },
  'vg-drawer': { events: LAYER_EVENTS },
  'vg-edit-panel': { events: { 'vg-save': NONE, 'vg-cancel': NONE } },
  'vg-footer': { props: { links: 'Array<{ label: string; href?: string; group?: string }>' } },
  'vg-level-meter': { props: { state: '"level" | "working" | "speaking" | "off"' } },
  'vg-menu': { props: { items: `Array<${MENU_ITEM}>` }, events: { ...FLOAT_EVENTS, 'vg-select': `{ id: string; item: ${MENU_ITEM} }` } },
  'vg-notice': { events: { 'vg-action': NONE, 'vg-dismiss': NONE } },
  'vg-page': { events: { 'vg-arrived': NONE, 'vg-departed': NONE } },
  'vg-popover': { events: FLOAT_EVENTS },
  'vg-side-rail': {
    props: { items: `Array<${RAIL_ITEM}>` },
    events: { 'vg-navigate': `{ id: string; item: ${RAIL_ITEM} }`, 'vg-fold': '{ collapsed: boolean }' },
  },
  'vg-timer': {
    props: { state: '"idle" | "running" | "paused" | "done"' },
    events: { 'vg-start': '{ left: number }', 'vg-pause': '{ left: number }', 'vg-done': '{ label: string }', 'vg-stop': NONE },
  },
  'vg-top-bar': {
    props: { create: 'Array<{ id: string; label: string; icon?: string; hint?: string }>', accountItems: `Array<${MENU_ITEM}>` },
    events: {
      'vg-search': NONE, 'vg-alerts': '{ count: number }', 'vg-home': NONE,
      'vg-create': `{ id: string; item: ${MENU_ITEM} }`, 'vg-account': `{ id: string; item: ${MENU_ITEM} }`,
    },
  },
  'vg-undo-bar': { props: { placement: '"inline" | "bottom"' }, events: { 'vg-undo': '{ message: string; left: number }', 'vg-expire': NONE } },
  'vg-verdict': {
    props: { scale: '{ value: number; min?: number; max: number; limit?: number; low?: number; high?: number; minLabel?: string; maxLabel?: string; limitLabel?: string; rangeLabel?: string }' },
  },

  /* ---------- controls ---------- */
  'vg-button': { props: { type: '"button" | "submit" | "reset"' } },
  'vg-danger-button': { events: { 'vg-confirm': '{ typed: string }', 'vg-cancel': NONE } },
  'vg-filter-pills': {
    props: { options: 'Array<{ id: string; label: string; count?: number; icon?: string; soon?: boolean | string; disabled?: boolean }>', value: 'string[]' },
    events: { 'vg-filter-change': '{ value: string[]; id: string; on: boolean }' },
  },
  'vg-list': { props: { items: 'Array<string | { text: string; detail?: string }>' } },
  'vg-mic-button': { events: { 'vg-mic-change': '{ on: boolean }' } },
  'vg-more-menu': {
    props: { items: 'Array<{ id: string; label: string; icon?: string; danger?: boolean; disabled?: boolean; soon?: boolean | string } | { separator: true }>' },
    events: { 'vg-menu-select': '{ id: string }' },
  },
  'vg-radio-group': {
    props: { options: 'Array<{ id: string; label: string; detail?: string; disabled?: boolean }>' },
    events: { 'vg-radio-change': '{ value: string; previous: string }' },
  },
  'vg-rating': { events: { 'vg-rating-change': '{ value: number; previous: number }' } },
  'vg-row-actions': { owned: ['vg-row-move', 'vg-row-remove'], events: { 'vg-row-move': '{ from: number; to: number; label: string }', 'vg-row-remove': '{ index: number; label: string; restore: () => void }' } },
  'vg-segmented': {
    props: { options: 'Array<{ id: string; label?: string; icon?: string; disabled?: boolean }>' },
    events: { 'vg-segmented-change': '{ value: string; previous: string | null }' },
  },
  'vg-stepper': { events: { 'vg-stepper-change': '{ value: number; previous: number }' } },
  'vg-tab-bar': {
    props: { items: 'Array<{ id: string; label: string; icon?: string; href?: string; count?: number; countLabel?: string; disabled?: boolean }>' },
    events: { 'vg-tab-change': '{ value: string; href: string }' },
  },
  'vg-toggle-button': { events: { 'vg-toggle-change': '{ on: boolean }' } },

  /* ---------- inputs ---------- */
  'vg-autocomplete': {
    props: { options: `Array<string | ${OPTION}>` },
    events: { 'vg-field-input': TEXT, 'vg-field-change': TEXT, 'vg-suggest-new': TEXT, 'vg-pick': `{ name: string; id: string; label: string; option: ${OPTION} }` },
  },
  'vg-checkbox': { events: { 'vg-field-change': '{ name: string; value: boolean; checked: boolean }' } },
  'vg-code-field': {
    props: { status: '"idle" | "checking" | "ok"' },
    events: { 'vg-field-input': TEXT, 'vg-code-complete': TEXT, 'vg-code-resend': NAMED },
  },
  'vg-date-field': { events: { 'vg-field-change': TEXT } },
  'vg-file-field': {
    props: { files: 'Array<{ id: string; name: string; size: number; type?: string; url?: string; status: "ready" | "uploading" | "done" | "failed"; progress?: number; error?: string }>' },
    events: { 'vg-files-add': '{ name: string; files: Array<{ id: string; file: File }> }', 'vg-file-retry': '{ name: string; id: string }', 'vg-file-remove': '{ name: string; id: string }' },
  },
  'vg-search-field': { events: { 'vg-field-input': TEXT, 'vg-search': TEXT } },
  'vg-select': {
    props: { options: `Array<string | ${OPTION}>` },
    events: { 'vg-field-change': `{ name: string; value: string; option: ${OPTION} }` },
  },
  'vg-tag-input': {
    props: { values: 'string[]' },
    events: { 'vg-tags-change': '{ name: string; values: string[]; added: string[]; removed: string[] }' },
  },
  'vg-text-field': {
    props: { type: '"text" | "textarea" | "email" | "number" | "tel" | "url"' },
    events: { 'vg-field-input': TEXT, 'vg-field-change': '{ name: string; value: string; valid: boolean }' },
  },

  /* ---------- data ---------- */
  'vg-check-list': {
    props: { groups: `Array<{ id: string; label: string; closed?: boolean; items: Array<${CHECK_LINE}> }>`, items: `Array<${CHECK_LINE}>` },
    events: {
      'vg-check': `{ id: string; done: boolean; item: ${CHECK_LINE}; group: string }`,
      'vg-group-toggle': '{ group: string; open: boolean }',
      'vg-check-clear': '{ ids: string[] }',
    },
  },
  'vg-chevron-steps': { props: { steps: 'Array<string | { id: string; label: string }>' }, events: { 'vg-step-pick': '{ id: string }' } },
  'vg-content-card': { props: { details: 'string[]' }, events: { 'vg-card-open': '{ href: string }', 'vg-like': '{ liked: boolean }' } },
  'vg-cover': { props: { images: 'string[]' }, events: { 'vg-cover-open': '{ key: string; heading: string }' } },
  'vg-disclosure': { events: { 'vg-toggle': '{ open: boolean }' } },
  'vg-figure': { props: { items: 'Array<{ label: string; value: string; unit?: string; note?: string }>' } },
  'vg-mark-text': { props: { marks: 'Array<string | { text: string; kind?: "highlight" | "struck" | "halo" }>' } },
  'vg-nav-list': {
    props: { items: `Array<${NAV_ROW}>` },
    events: { 'vg-nav-pick': `{ id: string; item: ${NAV_ROW} }`, 'vg-nav-action': `{ id: string; item: ${NAV_ROW} }` },
  },
  'vg-page-title': { props: { size: '"page" | "section"' } },
  'vg-rule': { props: { kind: '"solid" | "thick" | "dotted" | "bar"', tone: '"alert" | "ok" | "info" | "warn"' } },
  'vg-table': {
    props: {
      columns: 'Array<{ key: string; label: string; type?: "text" | "number" | "money"; unit?: string; currency?: string; decimals?: number }>',
      rows: 'Array<Record<string, unknown>>',
      total: 'Record<string, unknown>',
    },
  },
  'vg-tag': {
    props: { kind: '"category" | "info" | "warning" | "uncertain" | "status" | "source"', tone: '"neutral" | "ok" | "warn" | "fail" | "busy"' },
    events: { 'vg-tag-remove': '{ label: string }' },
  },
  'vg-terms': { props: { items: 'Array<{ term: string; value: string; href?: string; note?: string }>', total: '{ term: string; value: string }' } },
  'vg-week': {
    props: { layout: '"strip" | "rows"', days: `Array<${DAY}>`, slots: 'string[]' },
    events: { 'vg-day-pick': `{ date: string; day: ${DAY} }`, 'vg-day-edit': '{ date: string; slot?: string; id?: string }' },
  },

  /* ---------- the other libraries ---------- */
  'vg-activity': { props: { labels: 'string[]' } },
  'vg-agent-badge': { props: { state: PRESENCE, reach: 'Array<string | { label: string; tier?: VgTier; detail?: string }>', cannot: 'string[]' } },
  'vg-artifact': {
    events: {
      'vg-artifact-action': '{ id: string; tier: VgTier; needsApproval: boolean; action: VgArtifactAction; held: unknown[] }',
      'vg-artifact-edited': '{ from: string; source: string }',
      'vg-artifact-flush': '{ edits: unknown[] }',
    },
  },
  'vg-async': {
    extra: {
      load: {
        type: '(context: { signal: AbortSignal; attempt: number }) => Promise<unknown>',
        doc: 'Loads the data. Setting it starts the first load, so keep the function stable (useCallback): a new one loads again.',
      },
    },
    events: {
      'vg-async-settled': '{ status: string; data: unknown; error: unknown }',
      'vg-async-state': '{ state: string; from: string; data: unknown; error: unknown }',
    },
  },
  'vg-audit-log': { add: { entries: 'spanId?: string' }, events: { 'vg-audit-open': '{ entry: VgAuditLogEntry; runId?: string; spanId?: string }' } },
  'vg-autonomy': {
    props: { tasks: `Array<{ id: string; label: string; tier: VgTier; level: ${LEVEL}; maxLevel?: ${LEVEL}; lockReason?: string }>` },
    events: { 'vg-autonomy-change': `{ taskId: string; level: ${LEVEL}; previous: ${LEVEL} }` },
  },
  'vg-autonomy-ledger': {
    props: { entries: `Array<{ id: string; taskType: string; at: string | number; from?: ${LEVEL}; to: ${LEVEL}; by: string; evidence?: { runs: number; actions?: number; undone?: number; approvals?: number; edited?: number } | null; note?: string }>` },
    events: { 'vg-ledger-select': '{ id: string | null; entry: VgAutonomyLedgerEntry | null }' },
  },
  'vg-brand-switcher': {
    props: { value: 'VgBrand | ""', only: 'VgBrand[]' },
    events: { 'vg-brand-change': '{ brand: VgBrand; previous: VgBrand; info: unknown }' },
  },
  'vg-budget': { props: { limit: '{ ms?: number; cost?: number }' }, events: { 'vg-budget-extend': '{ kind: "time" | "cost"; by: number; limit: VgBudgetLimit }' } },
  'vg-canvas-layout': { events: { 'vg-pane-change': '{ active: "conversation" | "artifact"; stacked: boolean }' } },
  'vg-checklist-artifact': { events: { 'vg-checklist-change': '{ items: VgChecklistArtifactItem[]; [key: string]: unknown }' } },
  'vg-choice': { props: { values: 'string[]' }, events: { 'vg-choice-change': '{ name: string; value: string | string[] }' } },
  'vg-citation': { events: { 'vg-citation-toggle': '{ open: boolean; index: number; source: VgSource | null }' } },
  'vg-clarify': { props: { answer: '{ optionId?: string; text?: string }' } },
  'vg-compare': { events: { 'vg-compare-verdict': '{ verdict: "a" | "b" | "same" | ""; caseId: string; a?: string; b?: string }' } },
  'vg-cost-chart': { events: { 'vg-cost-view': '{ period: "day" | "week"; by: "category" | "agent" }' } },
  'vg-data-table': {
    props: { rows: 'Array<Record<string, unknown>>', selected: 'Array<string | number>' },
    events: {
      'vg-table-sort': '{ key: string; dir: "asc" | "desc" | "" }',
      'vg-table-select': '{ keys: Array<string | number>; rows: Array<Record<string, unknown>> }',
    },
  },
  'vg-diff': {
    props: { granularity: '"line" | "word"' },
    events: {
      'vg-diff-accept': HUNKS,
      'vg-diff-reject': HUNKS,
      'vg-diff-change': '{ text: string; decisions: Record<string, "accepted" | "rejected">; pending: number }',
    },
  },
  'vg-email-draft': {
    props: { draft: `{ to?: string[]; cc?: string[]; subject?: string; body?: string; attachments?: ${FILES} }` },
    events: {
      'vg-email-change': `{ draft: ${EMAIL}; field: string; edited: string[] }`,
      'vg-email-send': `${EMAIL} & { from: string; edited: string[]; recipients: string[]; summary: string; tier: "costly"; retry: boolean }`,
    },
  },
  'vg-eval-scorecard': {
    props: {
      suite: '{ name: string; graders: Array<{ id: string; label: string; short?: string }>; cases: Array<{ id: string; title: string; input: string }>; results: Record<string, Record<string, { output: string; grades: Record<string, { pass: boolean; reason?: string }> }>> }',
    },
    events: {
      'vg-eval-cell': '{ caseId: string; graderId: string; [key: string]: unknown }',
      'vg-eval-compare': '{ caseId: string; caseTitle: string; input: string; a: { label: string; text: string }; b: { label: string; text: string } }',
    },
  },
  'vg-feedback-inbox': {
    events: {
      'vg-feedback-open': '{ item: VgFeedbackInboxItem; runId?: string; spanId?: string }',
      'vg-feedback-to-eval': '{ item: VgFeedbackInboxItem }',
    },
  },
  'vg-form': {
    props: {
      fields: 'Array<{ name: string; label: string; type?: "text" | "email" | "number" | "textarea" | "select" | "date" | "checkbox"; required?: boolean; hint?: string; options?: Array<string | { id?: string; value?: string; label: string }>; min?: number | string; max?: number | string; maxLength?: number; autocomplete?: string; value?: unknown }>',
      values: 'Record<string, unknown>',
    },
    events: { 'vg-form-invalid': '{ name: string; errors: unknown }', 'vg-form-submit': '{ name: string; values: Record<string, unknown> }' },
  },
  'vg-handoff': {
    events: {
      'vg-handoff-request': '{ to: { name: string; role?: string }; reason: string; included: string[] }',
      'vg-handoff-cancel': '{ to: { name: string; role?: string } }',
    },
  },
  'vg-host-card': { events: { 'vg-card-violation': '{ violations: unknown[] }' } },
  'vg-inline-ask': {
    props: { proposal: '{ replacement?: string; answer?: string }' },
    events: {
      'vg-inline-ask': `{ text: string; range: ${RANGE}; action: string; question: string; source: string }`,
      'vg-inline-accept': `{ text: string; replacement: string; range: ${RANGE}; action?: string; source: string }`,
      'vg-inline-reject': '{ text?: string; replacement?: string; action?: string }',
      'vg-inline-cancel': '{ text?: string; action?: string }',
    },
  },
  'vg-kinetic-voice': {
    props: {
      mood: '"relaxed" | "hurried" | "letdown" | "annoyed"',
      usecase: '"reorder" | "party" | "pause" | "swap" | "fitting" | "engrave" | "clone" | "nightly" | "gift" | "tickets" | "train" | "table" | "birthday" | "rebook" | "upgrade"',
    },
  },
  'vg-latency-chart': { props: { values: 'number[]' } },
  'vg-markdown': { events: { 'vg-cite-open': '{ index: number; source: VgSource | null }' } },
  'vg-number': { props: { digits: 'number | string', minDigits: 'number | string', mode: '"roll" | "count"' } },
  'vg-presence-list': { events: { 'vg-exited': '{ element: Element }' } },
  'vg-progress': { props: { steps: 'string[]' } },
  'vg-queue': { events: { 'vg-queue-change': '{ items: VgQueueItem[]; reason: "move" | "edit" | "remove" | "send-now"; id: string; from?: number; to?: number }' } },
  'vg-reasoning': { props: { reasons: 'string[]' } },
  'vg-record-diff': {
    props: { before: 'Record<string, unknown>', after: 'Record<string, unknown>', labels: 'Record<string, string>', mode: '"applied" | "proposed"' },
    events: {
      'vg-record-accept': RECORD_FIELDS,
      'vg-record-revert': RECORD_FIELDS,
      'vg-record-change': '{ record: Record<string, unknown>; decisions: Record<string, string>; pending: number }',
    },
  },
  'vg-run-debug': {
    props: { store: STORE, state: 'Record<string, any>' },
    events: { 'vg-debug-command': '{ type: string; id?: string; decision?: string; [key: string]: unknown }' },
  },
  'vg-run-inspector': { props: { store: STORE }, events: { 'vg-inspect': '{ state: unknown; index: number; live: boolean }' } },
  'vg-run-table': {
    events: {
      'vg-run-filter': '{ status: string; query: string; sort: string; dir: "asc" | "desc"; range: VgRunTableRange | null; count: number }',
      'vg-run-select': '{ id: string; run: VgRunTableRun }',
    },
  },
  'vg-run-track': { props: { steps: 'VgStep[]', approvals: APPROVALS }, events: { 'vg-step-select': '{ stepId: string | null }' } },
  'vg-scope': { events: { 'vg-memory-forget': '{ id: string; item: { id: string; text: string; source?: string; at?: string | number } }' } },
  'vg-source': { events: { 'vg-source-open': '{ source: VgSource }' } },
  'vg-state-switcher': { props: { states: 'string[]' }, events: { 'vg-force-state': '{ state: string; target: HTMLElement | null }' } },
  'vg-steps': { props: { steps: 'VgStep[]', approvals: APPROVALS } },
  'vg-subagent-group': { props: { agents: '@vg-subagent.agent[]' } },
  'vg-suggest-doc': {
    events: {
      'vg-suggestion-resolve': '{ id?: string; ids: string[]; status: "accepted" | "rejected"; replacement?: string; edited?: boolean; suggestion?: VgSuggestDocSuggestion; all?: boolean }',
      'vg-doc-change': '{ text: string; pending: number; counts: Record<string, number>; [key: string]: unknown }',
    },
  },
  'vg-suggestions': {
    props: { items: `Array<string | ${SUGGESTION}>` },
    events: { 'vg-suggest': `{ item: string | ${SUGGESTION}; index: number; prompt: string }` },
  },
  'vg-surface': {
    props: {
      spec: '{ id: string; title?: string; root: string; components: Array<{ id: string; type: string; [key: string]: unknown }>; data?: Record<string, unknown> }',
      imageHosts: 'string[]',
    },
    events: {
      'vg-surface-invalid': '{ surfaceId: string | null; errors: unknown[] }',
      'vg-surface-submit': '{ surfaceId: string; actionId: string; data: Record<string, unknown> }',
    },
  },
  'vg-swap': { props: { effect: '"slide" | "fade"' } },
  'vg-taskboard': { events: { 'vg-task-select': '{ id: string; task: VgTaskboardTask | null }' } },
  'vg-tool-call': { props: { call: 'Partial<VgStep>', args: 'unknown', result: 'unknown' } },
  'vg-trace': {
    props: { waits: '"auto" | "compress" | "scale"' },
    events: { 'vg-span-select': '{ id: string | null; span: VgTraceData["spans"][number] | null; traceId?: string }' },
  },
  'vg-version-history': {
    events: {
      'vg-version-select': '{ id: string; version: VgVersionHistoryVersion }',
      'vg-version-restore': '{ id: string; version: VgVersionHistoryVersion }',
      'vg-version-change': '{ versions: VgVersionHistoryVersion[]; current: string; text: string; restoredFrom: string }',
      'vg-version-compare': '{ from: string; to: string; summary: string }',
    },
  },
  'vg-voice-mode': { add: { actions: 'note?: string' }, props: { keywords: 'string[]' } },
  'vg-waveform': { props: { levels: 'number[]' } },
};

/** The type of a field by its name, wherever a doc comment names it without a type. */
export const FIELDS = {};
const field = (type, names) => { for (const n of names.trim().split(/\s+/)) FIELDS[n] = type; };
field('string', `
  id label title text detail note reason name key url href icon snippet hint autocomplete currency agent customer goal runId spanId tool
  target by action taskType receiptId hash prev evalCaseId about lockReason error parentId prompt role task outcome optionId why doing
  changedBy replacement output input language what problem taskId previous claim partialNote filename format query decision curve
  pickedUpBy value type source transcript owner kind status stepId period typed`);
field('number', `
  ms cost count durationMs elapsedMs startMs endMs tokens total used start end seq runs actions undone approvals edited asked cancelled
  steps stepIndex stepCount in out system tools conversation files stopped requests succeeded proposed acceptedUnchanged model
  min max maxLength progress index version from to split conversationPx artifactPx remaining restores discards level pending expiresAt`);
field('boolean', 'primary danger disabled required recommended allowOther included sum pass open muted expanded needsYes');
field('string | number', 'at startedAt retrievedAt requestedAt updatedAt pickedUpAt changedAt');
field('string[]', 'sourceIds ids');
field('number[]', 'trend undoTrend');
field('Record<string, unknown>', 'args argsBefore argsAfter attrs data');
field('VgTier', 'tier');
field('{ start: number; end: number }', 'range');

/**
 * Where one part uses a field name differently from the rest of the kit: "<tag>.<prop or event>.<field>".
 * A leading "?" makes the field optional: the element does without it, whatever the comment says.
 */
export const LOCAL = {
  'vg-audit-log.entries.by': 'string | null',
  'vg-feedback-inbox.items.evalCaseId': 'string | null',
  'vg-scope.scope.detail': '?string',
  'vg-scope.scope.icon': '?string',
  'vg-tool-health.calls.ms': 'number | null',
  'vg-trace.trace.startedAt': '?string | number',
  'vg-host-card.facts.value': 'string | number',
  'vg-run-table.range.start': 'string | number',
  'vg-run-table.range.end': 'string | number',
  'vg-subagent.agent.step': 'string',
  'vg-trace.trace.parentId': 'string | null',
  'vg-voice-mode.actions.at': 'number',
};

/**
 * Signatures of public methods that take something or give something back: the source cannot say those types.
 * null: the method has a doc comment but is not for hosts. A public method the generator cannot type stops the build.
 */
export const METHODS = {
  'vg-checkbox': { validate: '(): boolean' },
  'vg-date-field': { validate: '(): boolean' },
  'vg-file-field': { setFile: '(id: string, patch: { status?: "ready" | "uploading" | "done" | "failed"; progress?: number; error?: string; url?: string; name?: string; size?: number; type?: string }): void' },
  'vg-select': { validate: '(): boolean' },
  'vg-tag-input': {
    add: '(words: string | string[], from?: Element | { left: number; top: number; height: number } | null): { list: string[]; added: string[]; repeated: string[]; refused: string[] }',
    drop: '(words: string | string[]): Promise<void>',
  },
  'vg-text-field': { validate: '(): boolean', fill: '(value: string | number, note?: string): void' },
  'vg-check-list': { check: '(id: string, done?: boolean): void', point: '(id: string): void' },
  'vg-nav-list': { point: '(id: string): void' },
  'vg-week': { point: '(date: string): void' },
  'vg-act-layer': {
    act: '(source: VgActSpot | null, targets: VgActTargets, options?: VgActOptions): VgActRun',
    // What a run uses to draw and to report: not for hosts.
    started: null, raise: null, rest: null, skin: null, live: null, ring: null, source: null, dot: null,
  },
  'vg-recognised-chips': {
    take: '(chips: Array<{ id: string; text: string; note?: string; list: string; from?: Element | Range | (() => Element | Range | null) }>): string[]',
    cancel: '(ids?: string[]): Promise<boolean>',
  },
  'vg-proposals': { choose: '(which: string | number): boolean' },
  'vg-spoken-line': {
    hear: '(text: string, options?: { final?: boolean }): VgActRun | null',
    say: '(text: string): Promise<VgActRun | null>',
    go: '(): VgActRun | null',
  },
  'vg-touched': { mark: '(kind?: "written" | "pointed" | "target" | "row" | "reply"): Animation | null' },
  'vg-command-palette': LAYER_METHODS,
  'vg-dialog': LAYER_METHODS,
  'vg-drawer': LAYER_METHODS,
  'vg-menu': FLOAT_METHODS,
  'vg-popover': FLOAT_METHODS,
  'vg-undo-bar': { show: '(message?: string): void' },
  'vg-more-menu': { show: '(first?: number): void', close: '(refocus?: boolean): void' },
  'vg-rating': { select: '(value: number): void' },
  'vg-segmented': { select: '(id: string): void' },
  'vg-stepper': { by: '(n: number, options?: { quiet?: boolean }): boolean' },
  'vg-row-actions': { move: '(dir: -1 | 1): void', remove_: null },
  'vg-activity': { push: '(label: string): void' },
  'vg-agent-fill': { play: '(): Promise<void>' },
  'vg-artifact': { queueEdit: '(edit: { key?: string; [field: string]: unknown }): void' },
  'vg-assistant-sheet': { say: '(role: "user" | "agent", text: string): void' },
  'vg-async': { run: '(): Promise<unknown> | undefined', retry: '(): Promise<unknown> | undefined' },
  'vg-audit-log': { exportText: '(format: "csv" | "json"): string' },
  'vg-brand-switcher': { select: '(id: string): boolean' },
  'vg-canvas-layout': {
    setSplit: '(fraction: number, done?: boolean): void',
    show: '(pane: "conversation" | "artifact", options?: { focus?: boolean }): void',
  },
  'vg-checklist-artifact': { markSeen: '(ids: string[]): void' },
  'vg-choice': { validate: '(): boolean' },
  'vg-citation': { place: null },
  'vg-collapse': { toggle: '(open?: boolean): boolean' },
  'vg-diff': { decide: '(ids: string[], state: "accepted" | "rejected" | "pending", all?: boolean): boolean' },
  'vg-email-draft': {
    edit: '(field: "to" | "cc" | "subject" | "body", value: string | string[]): void',
    setBody: '(text: string): void',
  },
  'vg-form': {
    describe: '(): Array<{ name: string; label: string; value: string }>',
    getValues: '(): Record<string, string | number | boolean | null>',
    submit: '(): boolean',
    validate: '(options?: { focus?: boolean }): { ok: boolean; errors: Array<{ name: string; label: string; message: string }> }',
  },
  'vg-inline-ask': {
    ask: '(request: { action: { id: string; label: string }; question?: string }): void',
    dismiss: '(refocus?: boolean): void',
    propose: '(reply: string | { replacement?: string; answer?: string; error?: string }): boolean',
  },
  'vg-inline-edit': { reject: '(message?: string): void' },
  'vg-markdown': { append: '(delta: string): void' },
  'vg-prompt-input': {
    addFiles: '(files: File[]): string[]',
    removeAttachment: '(id: string): void',
    submit: '(): boolean',
    updateAttachment: '(id: string, patch: { status?: string; progress?: number; error?: string; [field: string]: unknown }): void',
  },
  'vg-queue': { commit: null },
  'vg-record-diff': { decide: '(paths: string[], take: boolean, all?: boolean): boolean', isOn: '(path: string): boolean' },
  'vg-stream-text': { append: '(chunk: string): void' },
  'vg-suggest-doc': {
    go: '(by: 1 | -1, fromId?: string): boolean',
    resolve: '(id: string, status: "accepted" | "rejected", replacement?: string): boolean',
  },
  'vg-surface': {
    collect: '(): { data: Record<string, unknown>; lines: Array<{ label: string; value: string }> }',
    patchData: '(patch: unknown): { ok: boolean; data: unknown; errors: Array<{ code: string; path: string; message: string }> }',
  },
  'vg-thread': { startTurn: '(message: Element): void' },
  'vg-voice-mode': { play: '(): Promise<void>' },
  'vg-waiting': { play: '(): Promise<void>' },
  'vg-waveform': { attach: '(stream: MediaStream): boolean', push: '(level: number): void' },
};
