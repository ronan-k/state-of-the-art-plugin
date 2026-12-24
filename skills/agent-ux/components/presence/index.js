// Presence: how an agent with a face or a voice shows its state.
// Importing this file registers every component of the library.
export { VgPresence } from './presence.js';
export { VgWaveform } from './waveform.js';
export { VgVoiceBar } from './voice-bar.js';
export { VgStatus, STATUS_LABELS } from './status.js';
export { VgActivity } from './activity.js';
export { VgAgentBadge, AUTONOMY } from './agent-badge.js';
export {
  STATES, STATE_LABELS, TRANSITIONS, MIN_DWELL, URGENT,
  canTransition, createPresence, reducePresence, requestPresence, tickPresence, nextDeadline,
  describeEvent, progressive, createPresenceStore,
} from './state-machine.js';
export { smoothLevel, rmsLevel, tailTruncate, formatClock, createLabelThrottle, pushLabel, tickLabels, nextLabelDue } from './_util.js';
