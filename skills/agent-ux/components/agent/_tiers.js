// One vocabulary for the three risk tiers, used by every component of the agent library.
// Pure (no DOM, no imports) so both util files and the tests can load it.
//
//   label  the name of the tier, in every tag, legend, filter and spoken label
//   ran    the same tier on the record of something that already ran (a receipt, a finished
//          step). Only "Needs approval" changes tense, so a finished refund never reads as
//          still waiting for a yes.
//   short  one word, for a host column narrower than about 80px. The library's own
//          components do not use it, so one screen never shows two names for one tier.
//
// A costly step that the user has already approved and that has not finished yet says so: "Needs approval"
// on a step that is executing would read as still waiting. Queued, it is "Approved by you"; running, it is
// "With your approval", because a past tense under a step in progress reads as if the work were over.

export const TIER_NAMES = ['read', 'write', 'costly'];

export const TIER_TEXT = {
  read: { label: 'Read only', ran: 'Read only', short: 'Read' },
  write: { label: 'Reversible', ran: 'Reversible', short: 'Reversible' },
  costly: { label: 'Needs approval', ran: 'Needed approval', short: 'Approval' },
};

/** A known tier name; anything else counts as 'read'. */
export const tierName = (tier) => (TIER_NAMES.includes(tier) ? tier : 'read');

/** tierLabel('costly') -> "Needs approval"; tierLabel('costly', { ran: true }) -> "Needed approval" */
export function tierLabel(tier, { ran = false } = {}) {
  const t = TIER_TEXT[tierName(tier)];
  return ran ? t.ran : t.label;
}

/** What a costly step says between the yes and its start, by what is known of the approval. */
export const APPROVED_TEXT = {
  approved: 'Approved by you',
  edited: 'Approved with your changes',
};

/** The same while the step runs: no past tense, the work is not over. */
export const RUNNING_TEXT = {
  approved: 'With your approval',
  edited: 'With your changes',
  given: 'With approval', // it is running, so the gate is behind it, but nobody said who opened it
};

/**
 * The approval already given for a step, or ''. -> 'approved' | 'edited' | ''
 * Read from the step itself (`step.approval`: 'approved' | 'edited' | { status }, or `step.approved: true`),
 * else from `approvals`: an Approval[] or the run store's { byId, order }, matched on `approval.stepId`.
 */
export function approvalOf(step, approvals) {
  const ok = (v) => (v === 'approved' || v === 'edited' ? v : '');
  if (!step) return '';
  const own = step.approval && typeof step.approval === 'object' ? step.approval.status : step.approval;
  if (ok(own)) return own;
  if (step.approved === true) return 'approved';
  const list = Array.isArray(approvals) ? approvals
    : approvals && typeof approvals === 'object' && approvals.byId ? Object.values(approvals.byId) : [];
  let found = '';
  for (const a of list) if (a && step.id != null && a.stepId === step.id && ok(a.status)) found = a.status; // the latest one wins
  return found;
}

/**
 * The tier words for one step, in the right tense for where the step is:
 *   not started or waiting           "Needs approval"
 *   approved, not started yet        "Approved by you" / "Approved with your changes"
 *   running                          "With your approval" / "With your changes"
 *   running, approval not reported   "With approval" (a costly step only runs behind its gate)
 *   done, failed, undone             "Needed approval"
 * Read-only and reversible steps keep their one name.
 */
export function stepTierLabel(step, approvals) {
  const tier = tierName(step?.tier);
  const status = step?.status;
  if (tier !== 'costly') return tierLabel(tier, { ran: hasRun(status) });
  if (hasRun(status)) return TIER_TEXT.costly.ran;
  if (status === 'waiting' || status === 'skipped') return TIER_TEXT.costly.label;
  const given = approvalOf(step, approvals);
  if (status === 'running') return RUNNING_TEXT[given || 'given'];
  return given ? APPROVED_TEXT[given] : TIER_TEXT.costly.label;
}

/** Has a thing in this status already run (so its tier is told in the past)? */
function hasRunStatus(status) { return status === 'done' || status === 'failed' || status === 'undone'; }
export const hasRun = hasRunStatus;

/** The one phrase for "blocked on the user", by what is being waited for. */
export const WAITING_ON = {
  approval: 'Waiting for your approval',
  question: 'Waiting for your answer',
  plan: 'Plan waiting for your review',
  budget: 'Waiting for you: limit reached',
  failure: 'Failed, waiting for your decision',
};
/** Short caption for a single waiting step or station. */
export const WAITING_SHORT = 'Waiting for you';
