// The observe library: what a team needs to see about agent runs after the fact and across many runs.
// Importing this file registers every component.
export { VgTrace } from './trace.js';
export { VgRunTable } from './run-table.js';
export { VgCostChart } from './cost-chart.js';
export { VgLatencyChart } from './latency-chart.js';
export { VgEvalScorecard } from './eval-scorecard.js';
export { VgCompare } from './compare.js';
export { VgFeedbackInbox } from './feedback-inbox.js';
export { VgToolHealth } from './tool-health.js';
export { VgAutonomyLedger } from './autonomy-ledger.js';
export { VgAuditLog } from './audit-log.js';

// DOM-free helpers a host can use on its own
export { traceFromRun } from './trace-from-run.js';
export { diffWords, diffStats, tokenize } from './diff.js';
export { chain, append, verifyChain, hashEntry, hashString, shortHash } from './hash-chain.js';
export { scorecard, toolHealth, costBuckets, histogram, percentile, toCsv, csvEscape } from './_util.js';
