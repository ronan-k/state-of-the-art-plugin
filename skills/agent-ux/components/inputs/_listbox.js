// The floating list under vg-select and vg-autocomplete: one look, and one bar that glides to the active option.
import { html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { splitMatch } from './_logic.js';

export const listStyles = css`
  .pop {
    position: fixed; inset: auto; margin: 0; border: 0; box-sizing: border-box; max-height: min(340px, 60vh, var(--room, 100vh)); overflow: auto; overscroll-behavior: contain;
    padding: var(--vg-s-3) 0; background: var(--vg-surface); color: var(--vg-fg); border-radius: min(var(--vg-radius), 18px); box-shadow: var(--vg-shadow-pop);
    transform-origin: top; animation: pop var(--vg-dur-2) var(--vg-ease-out);
  }
  .pop:not(:popover-open) { display: none; }
  .pop[data-up] { transform-origin: bottom; }
  @keyframes pop { from { opacity: 0; transform: translateY(calc(var(--vg-enter-distance, 8px) * -0.5)); } }
  .list { position: relative; }
  /* The active option: a tint with a bar on its start edge. It glides, so the eye can follow the arrow keys. */
  .bar {
    position: absolute; left: 0; right: 0; top: 0; height: 0; background: var(--vg-ink-soft); pointer-events: none; opacity: 0;
    transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out));
  }
  .bar::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--vg-ink); }
  .bar[data-on] { opacity: 1; }
  .bar[data-jump] { transition: none; }
  .o {
    position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--vg-s-4);
    min-height: max(36px, var(--vg-control-h)); padding: var(--vg-s-3) var(--vg-s-5) var(--vg-s-3) calc(var(--vg-s-5) + 4px); cursor: pointer; font-size: var(--vg-text-md); line-height: var(--vg-leading-tight);
  }
  @media (pointer: coarse) { .o { min-height: 44px; } }
  .o .t { grid-column: 2; min-width: 0; overflow-wrap: anywhere; }
  .o .d { display: block; margin-top: 2px; font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
  .o .m { font-size: var(--vg-text-xs); color: var(--vg-fg-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .o > svg { grid-column: 1; color: var(--vg-fg-2); }
  .o .tk { color: var(--vg-ink); }
  .o b { font-weight: 700; color: var(--vg-ink); }
  .o[aria-selected="true"] .t > span:first-child { font-weight: 600; }
  .o[aria-disabled="true"] { color: var(--vg-fg-3); cursor: not-allowed; }
  .none { padding: var(--vg-s-4) var(--vg-s-5); font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
  /* Always in view, however long the list */
  .new { position: sticky; bottom: calc(var(--vg-s-3) * -1); z-index: 1; background: var(--vg-surface); border-top: var(--vg-border); margin-top: var(--vg-s-3); padding-top: calc(var(--vg-s-3) + 2px); color: var(--vg-ink); font-weight: 600; }
  .new[data-active] { background: linear-gradient(var(--vg-ink), var(--vg-ink)) no-repeat 0 0 / 4px 100%, linear-gradient(var(--vg-ink-soft), var(--vg-ink-soft)), var(--vg-surface); }
  .list:has(.new[data-active]) .bar { opacity: 0; }
  .new > svg { color: var(--vg-ink); }
`;

/** One option. `query` marks what matched; `ticked` shows the check of the current value. */
export const optionRow = (o, i, { uid, active, ticked = false, query = '' }) => {
  const [a, hit, z] = splitMatch(o.label, query);
  return html`
    <div class="o" role="option" id="${uid}-o${i}" data-key="o-${o.id}" data-i="${i}" aria-selected="${ticked ? 'true' : 'false'}" ${o.disabled ? html`aria-disabled="true"` : ''} ${i === active ? 'data-active' : ''} data-click="onPick">
      ${o.icon ? glyph(o.icon) : ''}
      <span class="t"><span>${a}${hit ? html`<b>${hit}</b>` : ''}${z}</span>${o.detail ? html`<span class="d">${o.detail}</span>` : ''}</span>
      ${ticked ? html`<span class="tk">${icon('check')}</span>` : o.meta ? html`<span class="m">${o.meta}</span>` : ''}
    </div>`;
};

/** Put the bar on the active option and keep it in view. The first time it is simply there. */
export function placeBar(root, index) {
  const bar = root.querySelector('.bar');
  const opt = root.querySelector(`.o[data-i="${index}"]`);
  if (!bar) return;
  if (!opt) { bar.removeAttribute('data-on'); return; }
  bar.toggleAttribute('data-jump', !bar.hasAttribute('data-on'));
  bar.style.height = `${opt.offsetHeight}px`;
  bar.style.transform = `translateY(${opt.offsetTop}px)`;
  bar.setAttribute('data-on', '');
  const pop = root.querySelector('.pop');
  const foot = root.querySelector('.new');
  const under = 12 + (foot && foot !== opt ? foot.offsetHeight : 0);
  const top = opt.offsetTop;
  if (top < pop.scrollTop) pop.scrollTop = top;
  else if (top + opt.offsetHeight + under > pop.scrollTop + pop.clientHeight) pop.scrollTop = top + opt.offsetHeight + under - pop.clientHeight;
}

/** Where a list goes: under its box, or above when it does not fit below and there is more room there. `room` is the most it may take. */
export function placeList({ box, height, top = 0, bottom, gap = 6, edge = 8 }) {
  const below = bottom - box.bottom - gap - edge;
  const above = box.top - top - gap - edge;
  const up = height > below && above > below;
  return { up, room: Math.max(96, Math.round(up ? above : below)) };
}

/** Hang `pop` (popover="manual") on `box`, in the browser's top layer: no window, footer or scrolled frame can cut it.
 *  Call it after each render; it follows the box while the page or a window scrolls. `fit`: as wide as the box. */
export function hang(box, pop, { fit = true } = {}) {
  const fresh = !pop.matches(':popover-open');
  if (fresh) pop.showPopover();
  const put = () => {
    const r = box.getBoundingClientRect();
    if (fit) pop.style.width = `${r.width}px`;
    const end = getComputedStyle(box).direction === 'rtl';
    pop.style.left = `${Math.max(8, Math.min(end ? r.right - pop.offsetWidth : r.left, document.documentElement.clientWidth - pop.offsetWidth - 8))}px`;
    const up = pop.hasAttribute('data-up');
    pop.style.top = up ? 'auto' : `${r.bottom + 6}px`;
    pop.style.bottom = up ? `${innerHeight - r.top + 6}px` : 'auto';
  };
  if (fresh) {
    if (fit) pop.style.width = `${box.offsetWidth}px`;
    const v = window.visualViewport; // smaller than the page when a phone shows its keyboard
    const { up, room } = placeList({ box: box.getBoundingClientRect(), height: pop.offsetHeight, top: v?.offsetTop || 0, bottom: v ? v.offsetTop + v.height : innerHeight });
    pop.toggleAttribute('data-up', up);
    pop.style.setProperty('--room', `${room}px`);
    const off = new AbortController();
    const again = () => { if (pop.isConnected) put(); else off.abort(); };
    addEventListener('scroll', again, { capture: true, passive: true, signal: off.signal });
    addEventListener('resize', again, { signal: off.signal });
  }
  put();
}
