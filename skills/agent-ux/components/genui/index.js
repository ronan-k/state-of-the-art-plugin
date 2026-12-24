// GenUI: the protocol layer (run store, mock agent, transport) and agent-driven UI.
// Importing this file registers every element of the library.
export * from './run-store.js';
export * from './mock-agent.js';
export * from './transport.js';
export * from './surface-spec.js';
export { refundDeskScript, refundDeskGoal } from './demo-script.js';
export { exampleSurfaces } from './example-surfaces.js';

export { VgChoice } from './choice.js';
export { VgForm, fieldError, parseNumber } from './form.js';
export { VgDataTable, formatCell, sortRows } from './data-table.js';
export { VgSurface } from './surface.js';
export { VgHostCard } from './host-card.js';
export { VgRunInspector, briefEvent } from './run-inspector.js';
export { VgRunDebug } from './run-debug.js';
