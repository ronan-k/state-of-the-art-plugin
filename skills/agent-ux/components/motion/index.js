// Motion: small primitives for interfaces where an agent acts. Motion here only ever
// shows a change of state. Importing this file registers every component.
export { VgCollapse } from './collapse.js';
export { VgSwap } from './swap.js';
export { VgNumber } from './number.js';
export { VgPresenceList } from './presence-list.js';
export { VgStreamText } from './stream-text.js';
export { VgReveal } from './reveal.js';
export { VgMotionLab } from './motion-lab.js';
export { pressStyles } from './press.js';
export { transition, morph, nameForTransition } from './view-transition.js';
export {
  spring, springLinear, settle, dampingRatio, PRESETS, UI_PRESETS,
  createFollower, stagger, interpolate, clamp, lerp, cubicBezier, parseEasing, parseLinear,
} from './spring.js';
export { flipDelta, flipTransform, relativeRect, offsetRect } from './_flip.js';
export { formatNumber, numberFormatOptions, rollPlan, direction } from './_number.js';
export { splitWords, appendDiff } from './_words.js';
export {
  motionOff, tokenMs, tokenPx, tokenValue, tokenEasing, play, supports,
  setMotionSpeed, motionSpeed, setReducedMotion, reducedMotionSimulated,
} from './_util.js';
