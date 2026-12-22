// Canvas: the work surface beside the conversation. What the agent produces lives here as an
// artifact a person can inspect, correct and accept piece by piece, instead of scrolling text.
// Importing this file registers every <vg-…> tag of the library.
export { VgArtifact } from './artifact.js';
export { VgDiff } from './diff-view.js';
export { VgSuggestDoc, EDIT_TIERS } from './suggest-doc.js';
export { VgEmailDraft } from './email-draft.js';
export { VgRecordDiff } from './record-diff.js';
export { VgInlineAsk } from './inline-ask.js';
export { VgVersionHistory } from './version-history.js';
export { VgCanvasLayout } from './canvas-layout.js';
export { VgChecklistArtifact } from './checklist-artifact.js';

// DOM-free logic, usable without the elements (and from tests).
export {
  splitLines, splitWords, diffTokens, diffLines, diffWords, sides, patch,
  buildBlocks, resolveBlocks, pairRows, diffStats, summarize, summarizeShort,
} from './diff.js';
export * as suggestions from './suggestions.js';
export * as versions from './versions.js';
export { flatten, diffRecord, recordCounts, recordSummary, recordHeadline, resolveRecord, labelFor, formatValue } from './record.js';
export {
  isValidEmail, parseAddress, parseRecipients, addRecipients, invalidRecipients, sendLabel, sendBlocker, editedFields, formatBytes,
} from './email.js';
export {
  clampSplit, splitBounds, splitKey, isStacked, changedSince, setItemStatus, setItemOwner, addItem, progressLabel,
} from './split.js';
