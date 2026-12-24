// Layers: the frame of a product, what opens over it, and what it answers.
// Importing this file registers every element.
export { VgPage } from './page.js';
export { VgTopBar } from './top-bar.js';
export { VgSideRail } from './side-rail.js';
export { VgFooter } from './footer.js';
export { VgDrawer } from './drawer.js';
export { VgDialog } from './dialog.js';
export { VgCommandPalette } from './command-palette.js';
export { VgMenu } from './menu.js';
export { VgPopover } from './popover.js';
export { VgEditPanel } from './edit-panel.js';
export { VgNotice } from './notice.js';
export { VgVerdict } from './verdict.js';
export { VgUndoBar } from './undo-bar.js';
export { VgBusyRegion } from './busy-region.js';
export { VgTimer } from './timer.js';
export { VgLevelMeter } from './level-meter.js';

// DOM-free logic, usable without the elements (and from tests).
export { searchCommands, markMatches, scoreCommand, placeFloat, createDrain } from './_logic.js';
