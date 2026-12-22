// What the menu and the popover share: a native popover hung under its trigger, moved above when there is no
// room, closed by Escape, by a click elsewhere, or by the trigger. Not modal: the page stays alive behind it.
import { VgElement, css } from '../core/element.js';
import { placeFloat } from './_logic.js';
import { deepActive, returnFocus } from './_layer.js';

export const floatStyles = css`
  :host { display: inline-block; }
  .pop {
    position: fixed; inset: auto; margin: 0; padding: 0; overflow: visible;
    font: var(--vg-text-md) / var(--vg-leading) var(--vg-font-sans);
    opacity: 0; transform-origin: var(--ox, 0) var(--oy, 0);
    --from: translateY(calc(var(--vg-enter-distance, 8px) * var(--dir, -1) * 0.75));
    transform: var(--from);
    transition: opacity var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-dur-1) var(--vg-ease-out), overlay var(--vg-dur-1) allow-discrete, display var(--vg-dur-1) allow-discrete;
  }
  .pop:popover-open {
    opacity: 1; transform: none;
    transition: opacity var(--vg-dur-1) var(--vg-ease-out), transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)), overlay var(--vg-dur-1) allow-discrete, display var(--vg-dur-1) allow-discrete;
  }
  @starting-style { .pop:popover-open { opacity: 0; transform: var(--from); } }
`;

/** A subclass renders <slot name="trigger"> and one <div class="pop" popover="auto">. */
export class VgFloat extends VgElement {
  connected() {
    const pop = this.$('.pop');
    if (!this._wired) {
      this._wired = true;
      const slot = this.$('slot[name="trigger"]');
      slot.addEventListener('slotchange', () => this._mark());
      // A press on the trigger closes an open panel by itself (light dismiss); the click that follows must not reopen it.
      slot.addEventListener('pointerdown', () => { this._wasOpen = this.isOpen; });
      slot.addEventListener('click', (e) => {
        const was = this._wasOpen && e.detail > 0;
        this._wasOpen = false;
        if (was || this.isOpen) this.hide(); else this.show(e.detail === 0 ? 'key' : 'pointer');
      });
      slot.addEventListener('keydown', (e) => this.triggerKey?.(e));
      pop.addEventListener('toggle', (e) => { if (e.target === pop) this._toggled(e.newState === 'open'); });
    }
    this._mark();
  }

  disconnected() { this._watch(false); }

  /** The element the panel hangs from */
  get trigger() { return this.$('slot[name="trigger"]').assignedElements()[0] || this.$('.trigger'); }

  /** Is the panel shown? */
  get isOpen() { return !!this.$('.pop')?.matches(':popover-open'); }

  _mark() {
    const t = this.trigger;
    if (!t) return;
    t.setAttribute('aria-haspopup', this.constructor.popup);
    t.setAttribute('aria-expanded', String(this.isOpen));
  }

  /** Open it under its trigger. */
  show(how = 'code') {
    const pop = this.$('.pop');
    if (this.isOpen || !this.isConnected) return;
    this._from = deepActive();
    this._how = how;
    pop.style.maxHeight = '';
    // Inside a coloured strip the text and surface tokens are the strip's own. The panel leaves it, so it takes back the page's.
    const strip = !!getComputedStyle(this).getPropertyValue('--out-surface');
    for (const t of ['fg', 'fg-2', 'fg-3', 'surface', 'surface-2', 'ink']) {
      if (strip) pop.style.setProperty(`--vg-${t}`, `var(--out-${t})`); else pop.style.removeProperty(`--vg-${t}`);
    }
    pop.showPopover();
    this.place();
    this._watch(true);
    this.shown?.(how);
    this._mark();
    this.emit('vg-open');
  }

  /** Close it. Focus goes back to the trigger if it was inside. */
  hide() { if (this.isOpen) this.$('.pop').hidePopover(); }

  _toggled(open) {
    if (open === this._was) return;
    this._was = open;
    this._mark();
    if (open) return;
    this._watch(false);
    returnFocus(this.trigger, this);
    this.emit('vg-close');
  }

  /** Put the panel back under its trigger. Called on scroll and resize while it is open. */
  place() {
    const pop = this.$('.pop');
    const t = this.trigger;
    if (!t) return;
    const p = placeFloat({
      anchor: t.getBoundingClientRect(), panel: { width: pop.offsetWidth, height: pop.scrollHeight }, view: { width: document.documentElement.clientWidth, height: innerHeight },
      align: getComputedStyle(this).direction === 'rtl' ? { start: 'end', end: 'start' }[this.align] || this.align : this.align,
    });
    pop.style.left = `${p.x}px`;
    pop.style.top = `${p.y}px`;
    pop.style.maxHeight = `${p.maxHeight}px`;
    pop.style.setProperty('--dir', p.side === 'bottom' ? '-1' : '1');
    pop.style.setProperty('--ox', `${p.originX}px`);
    pop.style.setProperty('--oy', p.side === 'bottom' ? '0%' : '100%');
  }

  _watch(on) {
    this._stop?.abort();
    this._stop = null;
    if (!on) return;
    this._stop = new AbortController();
    const again = () => this.isOpen && this.place();
    addEventListener('scroll', again, { capture: true, passive: true, signal: this._stop.signal });
    addEventListener('resize', again, { signal: this._stop.signal });
  }
}
