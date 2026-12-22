// The floating list under vg-select and vg-autocomplete: one look, and one bar that glides to the active option.
import { html, css } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { splitMatch } from './_logic.js';

export const listStyles = css`
  .pop {
    position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + var(--vg-s-3)); max-height: min(340px, 60vh); overflow: auto; overscroll-behavior: contain;
    padding: var(--vg-s-3) 0; background: var(--vg-surface); border-radius: min(var(--vg-radius), 18px); box-shadow: var(--vg-shadow-pop);
    transform-origin: top; animation: pop var(--vg-dur-2) var(--vg-ease-out);
  }
  .pop[data-up] { top: auto; bottom: calc(100% + var(--vg-s-3)); transform-origin: bottom; }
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

/** Open upwards when there is no room below and more above. */
export function flipUp(anchor, pop) {
  const r = anchor.getBoundingClientRect();
  const need = pop.offsetHeight + 16;
  pop.toggleAttribute('data-up', innerHeight - r.bottom < need && r.top > innerHeight - r.bottom && r.top > need * 0.6);
}
