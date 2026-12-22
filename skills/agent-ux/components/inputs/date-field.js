// <vg-date-field> — a day, typed the way people write it (24/12, "friday", "24 dec") or picked in a month.
// The value is always a plain ISO day. What it was understood as is written back in the box.
import { define, html, css, kitLocale, safeLocale } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { VgField, fieldStyles } from './_field.js';
import { listStyles, flipUp } from './_listbox.js';
import { parseDay, monthGrid, firstWeekday, dayOrder, isDay, addDays, addMonths, partsOf, utc, localToday } from './_logic.js';
import { play, motionOff, settle, tokenPx, bounce } from './_util.js';
import { word, langOf, known } from './_words.js';

export class VgDateField extends VgField {
  static props = {
    /** What the day is for: "Delivery day" */
    label: String,
    /** Key in events and in a surrounding form */
    name: { type: String, reflect: true },
    /** The day, as 2026-12-24 */
    value: String,
    /** First day accepted, as 2026-12-24 */
    min: String,
    /** Last day accepted, as 2026-12-24 */
    max: String,
    /** The day marked as today, for examples and tests. Empty: the real one. */
    today: String,
    /** Language and order of dates: "en-GB". Empty: the closest `lang`, else the page's. */
    locale: String,
    /** One line of help above the box */
    hint: String,
    /** What is wrong, in words */
    error: String,
    /** Leaving it empty is an error */
    required: Boolean,
    /** Say "(optional)" after the label */
    optional: Boolean,
    /** Seen, not changed */
    disabled: { type: Boolean, reflect: true },
    /** The assistant chose this day */
    filled: { type: Boolean, reflect: true },
    /** Where the assistant took it from */
    filledNote: String,
    /** { optional?: string, filledBy?: string, date?: string, openCalendar?: string, closeCalendar?: string, chooseDay?: string, previousMonth?: string, nextMonth?: string, notADay?: string, orLater?: string, orEarlier?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [fieldStyles, listStyles, css`
    .anchor { position: relative; }
    .in { font-variant-numeric: tabular-nums; }
    .say { flex: none; color: var(--vg-fg-2); font-size: var(--vg-text-sm); }
    @container (max-width: 250px) { .say { display: none; } }
    .pop { right: auto; width: min(100cqi, 324px); max-height: none; padding: var(--vg-s-5); overflow: hidden; }
    .mh { display: flex; align-items: center; gap: var(--vg-s-3); margin-bottom: var(--vg-s-3); }
    .mh h4 { flex: 1; font-family: var(--vg-font-display); font-size: var(--vg-text-lg); font-weight: var(--vg-heading-weight, 650); line-height: var(--vg-leading-tight); }
    .mh .btn { width: 34px; height: 34px; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th { height: 28px; padding: 0; text-align: center; font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-2xs); font-weight: var(--vg-caps-weight, 600); color: var(--vg-fg-2); }
    td { padding: 1px; text-align: center; }
    .day {
      position: relative; display: inline-grid; place-items: center; width: 100%; max-width: 40px; height: 38px; padding: 0; border: var(--vg-border-w, 1px) solid transparent; border-radius: min(var(--vg-field-radius, var(--vg-radius)), 19px);
      background: none; cursor: pointer; font-variant-numeric: tabular-nums; font-size: var(--vg-text-md);
      transition: background var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .day:hover { border-color: var(--vg-line-strong); }
    .day:focus-visible { border-radius: min(var(--vg-field-radius, var(--vg-radius)), 19px); z-index: 1; }
    .day[data-out] { color: var(--vg-fg-3); }
    .day[data-today] { font-weight: 700; }
    .day[data-today]::after { content: ""; position: absolute; bottom: 5px; left: calc(50% - 7px); width: 14px; height: 2px; background: currentColor; }
    .day[aria-pressed="true"] { background: var(--vg-ink); border-color: var(--vg-ink); color: var(--vg-on-ink); font-weight: 700; }
    .day[aria-disabled="true"] { color: var(--vg-fg-3); text-decoration: line-through; cursor: not-allowed; border-color: transparent; }
  `];

  constructor() {
    super();
    this._open = false;
    this._month = '';
    this._text = null; // what is being typed; null: show the value
  }

  connected() {
    this._outside = (e) => { if (this._open && !e.composedPath().includes(this)) this._hide(false); };
    document.addEventListener('pointerdown', this._outside);
  }
  disconnected() { document.removeEventListener('pointerdown', this._outside); }

  changed(name) {
    if (name === 'value') { this._form(this.value); this._text = null; }
  }

  // Its own locale, else the language of the section it is in, else the page's.
  get _loc() { return safeLocale(this.locale || langOf(this, true) || kitLocale()); }
  get _speaks() { return this.locale || langOf(this); }
  get _today() { return isDay(this.today) ? this.today : localToday(); }
  _fmt(day, o) { return new Intl.DateTimeFormat(this._loc, { timeZone: 'UTC', ...o }).format(utc(day)); }
  _short(day) { return isDay(day) ? this._fmt(day, { day: '2-digit', month: '2-digit', year: 'numeric' }) : String(day || ''); }
  _off(day) { return (isDay(this.min) && day < this.min) || (isDay(this.max) && day > this.max); }

  render() {
    const ok = isDay(this.value);
    const shown = this._text ?? this._short(this.value);
    const eg = this._short(`${partsOf(this._today).y}-12-24`);
    return html`
      <div class="f">
        ${this._label()}
        ${this._hint()}
        <div class="anchor">
          <div class="box" part="box" ${this._state}>
            <span class="wash"></span>
            <input class="in" part="input" id="${this._uid}-in" type="text" autocomplete="off" spellcheck="false" placeholder="${eg}" value="${shown}" ${this._aria} ${this.label ? '' : html`aria-label="${word(this, 'date')}"`}
              data-input="onInput" data-keydown="onKey" data-focusout="onLeave">
            ${ok && this._text === null ? html`<span class="say" data-key="say">${this._fmt(this.value, { weekday: 'long' })}</span>` : ''}
            <button type="button" class="x" data-key="cal" aria-label="${word(this, this._open ? 'closeCalendar' : 'openCalendar')}" aria-expanded="${this._open ? 'true' : 'false'}" aria-haspopup="dialog" ${this.disabled ? 'disabled' : ''} data-click="onToggle">${icon('calendar')}</button>
          </div>
          ${this._open ? this._calendar() : ''}
        </div>
        ${this._notes()}
      </div>`;
  }

  _calendar() {
    const month = this._month;
    const { m } = partsOf(month);
    const rows = monthGrid(month, firstWeekday(this._loc));
    return html`
      <div class="pop" role="dialog" aria-label="${word(this, 'chooseDay')}" data-keydown="onGridKey">
        <div class="mh">
          <h4 aria-live="polite">${this._fmt(month, { month: 'long', year: 'numeric' })}</h4>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="${word(this, 'previousMonth')}" data-click="onPrev">${glyph('chevron-left')}</button>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="${word(this, 'nextMonth')}" data-click="onNext">${icon('chevron-right')}</button>
        </div>
        <table>
          <thead><tr>${rows[0].map((d) => html`<th scope="col" abbr="${this._fmt(d, { weekday: 'long' })}">${this._fmt(d, { weekday: 'short' }).replace('.', '').slice(0, 3)}</th>`)}</tr></thead>
          <tbody>${rows.map((r) => html`<tr>${r.map((d) => html`<td><button type="button" class="day" data-day="${d}" tabindex="${d === month ? '0' : '-1'}" aria-label="${this._fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}"
            aria-pressed="${d === this.value ? 'true' : 'false'}" ${this._off(d) ? html`aria-disabled="true"` : ''} ${partsOf(d).m !== m ? 'data-out' : ''} ${d === this._today ? html`data-today aria-current="date"` : ''} data-click="onDay">${partsOf(d).d}</button></td>`)}</tr>`)}</tbody>
        </table>
      </div>`;
  }

  updated() {
    super.updated();
    this.toggleAttribute('data-open', this._open);
    const pop = this.$('.pop');
    if (pop && !this._placed) { flipUp(this.$('.box'), pop); this._placed = true; }
    if (this._wantFocus) { this._wantFocus = false; this.$(`.day[data-day="${this._month}"]`)?.focus(); }
    if (this._slide) {
      const dx = tokenPx(this, '--vg-enter-distance', 8) * 2 * this._slide;
      this._slide = 0;
      if (!motionOff(this)) play(this.$('tbody'), [{ opacity: 0, translate: `${dx}px 0` }, { opacity: 1, translate: '0 0' }], { ...settle(this), fill: 'none' });
    }
  }

  _go(day, focus = true) {
    const a = partsOf(this._month);
    const b = partsOf(day);
    this._slide = Math.sign(b.y * 12 + b.m - a.y * 12 - a.m);
    this._month = day;
    this._wantFocus = focus;
    this.requestUpdate();
  }

  onToggle() {
    if (this._open) this._hide(true);
    else { this.show(); this._wantFocus = true; }
  }

  /** Open the month without moving focus. */
  show() {
    if (this._open || this.disabled) return;
    this._month = isDay(this.value) ? this.value : isDay(this.min) && this.min > this._today ? this.min : this._today;
    this._open = true;
    this._placed = false;
    this.requestUpdate();
  }
  _hide(back) {
    this._open = false;
    this.requestUpdate();
    if (back) this.$('.x')?.focus();
  }

  onPrev() { this._go(addMonths(this._month, -1), false); }
  onNext() { this._go(addMonths(this._month, 1), false); }

  onGridKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this._hide(true); return; }
    if (e.key === 'Tab') {
      // Tab stays in the open calendar: day, previous, next.
      const stops = [...this.$$('.mh .btn'), this.$('.day[tabindex="0"]')];
      const i = stops.indexOf(this.shadowRoot.activeElement);
      e.preventDefault();
      stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
      return;
    }
    if (!this.shadowRoot.activeElement?.matches('.day')) return;
    const week = (utc(this._month).getUTCDay() || 7) - firstWeekday(this._loc);
    const to = {
      ArrowLeft: () => addDays(this._month, -1), ArrowRight: () => addDays(this._month, 1), ArrowUp: () => addDays(this._month, -7), ArrowDown: () => addDays(this._month, 7),
      PageUp: () => addMonths(this._month, e.shiftKey ? -12 : -1), PageDown: () => addMonths(this._month, e.shiftKey ? 12 : 1),
      Home: () => addDays(this._month, -((week + 7) % 7)), End: () => addDays(this._month, 6 - ((week + 7) % 7)),
    }[e.key];
    if (!to) return;
    e.preventDefault();
    this._go(to());
  }

  onDay(e, el) {
    const day = el.dataset.day;
    if (this._off(day)) return;
    bounce(el);
    this._touched();
    this.value = day;
    this._hide(true);
    this.emit('vg-field-change', { name: this.name, value: day });
  }

  onKey(e) {
    if (e.key === 'Enter') this.onLeave();
    if (e.key === 'ArrowDown' && !this._open) { e.preventDefault(); this.onLeave(); this.onToggle(); }
  }

  onInput(e, el) {
    this._text = el.value;
    this._touched();
    this.requestUpdate();
  }

  onLeave() {
    if (this._text === null) return;
    const day = parseDay(this._text, { order: dayOrder(this._loc), today: this._today, lang: known(this._speaks) });
    if (day === null) { this._err = word(this, 'notADay', { example: this._short(`${partsOf(this._today).y}-12-24`) }); this.requestUpdate(); return; }
    if (day && this._off(day)) {
      this._err = isDay(this.min) && day < this.min ? word(this, 'orLater', { day: this._short(this.min) }) : word(this, 'orEarlier', { day: this._short(this.max) });
      this.requestUpdate();
      return;
    }
    const moved = day !== this.value;
    this._text = null;
    this.value = day;
    const el = this.$('.in');
    el.value = this._short(day); // the caret may still be in the box (Enter): write it anyway
    this.requestUpdate();
    if (moved) this.emit('vg-field-change', { name: this.name, value: day });
  }

  /** Check the day now and show what is wrong. True when it is fine. */
  validate() {
    this.onLeave();
    if (!this._err && this.required && !isDay(this.value)) this._err = word(this, 'chooseDay');
    this.requestUpdate();
    return !this._err;
  }
}

define('vg-date-field', VgDateField);
