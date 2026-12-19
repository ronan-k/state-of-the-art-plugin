// Agent library, second half: after the agent acted, and the views that live outside the transcript.
// Importing this file registers every tag below. (Merged into agent/index.js with the first half.)
export { VgReceipt } from './receipt.js';
export { VgTimeline } from './timeline.js';
export { VgEvidence } from './evidence.js';
export { VgSource, SOURCE_KINDS } from './source.js';
export { VgCitation } from './citation.js';
export { VgFailure } from './failure.js';
export { VgCheckpoint } from './checkpoint.js';
export { VgHandoff } from './handoff.js';
export { VgTaskboard } from './taskboard.js';
export { VgSubagent, VgSubagentGroup } from './subagent.js';
export { VgQueue } from './queue.js';
export { VgContextMeter } from './context-meter.js';
export { VgTrustMetrics } from './trust-metrics.js';
