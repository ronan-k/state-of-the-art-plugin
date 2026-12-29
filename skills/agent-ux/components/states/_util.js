// DOM helpers shared by the states components (the core has no equivalent).

/** The focused element, looking through shadow roots. */
export function deepActive(root = document) {
  let el = root.activeElement;
  while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

/** Is focus inside `host`, its shadow tree or its slotted children? */
export const hasFocusWithin = (host) => host.matches(':focus-within');

/** Read a time prop that may be ms or an ISO string. 0 when empty. */
export function toMs(v) {
  if (v == null || v === '') return 0;
  const n = Number(v);
  return Number.isNaN(n) ? new Date(v).getTime() || 0 : n;
}
