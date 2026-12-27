// <vg-week> — seven days at a glance (a strip with one dot per planned day) or at length (one row per day, with what is
// planned and a way to add or change it). The dots fill one after the other.
import { VgElement, define, html, css, nextId, kitLocale, safeLocale } from '../core/element.js';
import { frameStyles, frameTop } from './_frame.js';
import { play, motionOff, settle, bounce, arrive, wash, staggerMs } from '../inputs/_util.js';
import { firstWeekday, isDay, localToday, utc } from '../inputs/_logic.js';
import { weekOf, weekStart, safeUrl } from './_logic.js';
import { word } from './_words.js';
import { langOf } from '../inputs/_words.js';

export class VgWeek extends VgElement {
  static props = {
    /** Title of the week */
    label: String,
    /** Small capitals on the top strip */
    kicker: String,
    /** strip | rows */
    layout: { type: String, default: 'strip', reflect: true },
    /** First day shown, as 2026-12-21. Empty: the first day in `days`, or this week. */
    start: String,
    /** [{ date, items?: [{ id, label, detail?, slot?, href? }], note? }]: only the days that have something */
    days: Array,
    /** ["Morning", "Afternoon"]: the places in a day, one column each in rows. An item says which with `slot`. */
    slots: Array,
    /** The chosen day in the strip, as 2026-12-24 */
    value: String,
    /** The day marked as today, for examples and tests. Empty: the real one. */
    today: String,
    /** Language of the day names: "en-GB". Empty: the closest `lang`, else the page's. */
    locale: String,
    /** Rows offer Add and Change */
    editable: Boolean,
    /** Fill the dots, or bring the rows in, when it comes on screen */
    intro: Boolean,
    /** { week?: string, nothingPlanned?: string, emptySlot?: string, add?: string, change?: string, addTo?: string, changeThis?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. */
    labels: Object,
  };

  static styles = [frameStyles, css`
    :host { display: block; container-type: inline-size; }
    ol { list-style: none; margin: 0; padding: 0; }
    .st { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding: var(--vg-s-4) calc(var(--pad) - var(--vg-s-4)) var(--vg-s-5); }
    .dy {
      position: relative; display: grid; justify-items: center; gap: var(--vg-s-3); width: 100%; padding: var(--vg-s-4) 0; border: max(1px, var(--vg-border-w, 1px)) solid transparent; border-radius: min(var(--vg-radius), 20px); background: none; cursor: pointer;
      transition: background-color var(--vg-dur-1) var(--vg-ease-out), border-color var(--vg-dur-1) var(--vg-ease-out);
    }
    .dy:hover { background: var(--vg-surface-2); }
    .dy:focus-visible { border-radius: min(var(--vg-radius), 20px); }
    .dy[aria-pressed="true"] { background: var(--vg-ink-soft); border-color: var(--vg-ink); }
    .wd { font-family: var(--vg-caps-font, inherit); font-size: var(--vg-text-xs); font-weight: var(--vg-caps-weight, 600); color: var(--vg-fg-2); }
    .nb { position: relative; padding: 0 0.2em 3px; font-family: var(--vg-font-display); font-size: var(--vg-text-xl); font-weight: var(--vg-heading-weight, 650); line-height: 1.1; font-variant-numeric: tabular-nums; }
    [data-today] .nb::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: max(3px, var(--vg-border-w, 1px)); background: var(--vg-ink); }
    /* The dot: an outline, and a fill that grows in it */
    .pt { position: relative; width: 12px; height: 12px; border: 1.5px solid var(--vg-line-strong); border-radius: var(--vg-radius-pill); }
    .pt i { position: absolute; inset: -1.5px; border-radius: inherit; background: var(--vg-ink); transform: scale(0); transition: transform var(--vg-spring-snappy-dur, var(--vg-dur-2)) var(--vg-spring-snappy, var(--vg-ease-out)); }
    .pt[data-on] i { transform: none; }
    @container (max-width: 380px) { .nb { font-size: var(--vg-text-lg); } .wd { font-size: var(--vg-text-2xs); } .st { padding-inline: var(--vg-s-2); } }

    .dr { position: relative; display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: var(--vg-s-5); padding: var(--vg-s-5) var(--pad); border-top: var(--vg-border); }
    .strip + ol .dr:first-child { border-top: 0; }
    .dr .when { display: flex; flex-direction: column; align-items: flex-start; }
    .dr .nb { padding-left: 0; font-size: calc(var(--vg-text-xl) * 1.15); }
    .plan { display: grid; grid-template-columns: repeat(var(--k, 1), minmax(0, 1fr)); gap: var(--vg-s-4) var(--vg-s-5); }
    .sl { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 1px; }
    .sn { font-size: var(--vg-text-xs); color: var(--vg-fg-2); }
    .it { font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
    .it a { color: inherit; }
    .dt { font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .nil { color: var(--vg-fg-2); }
    .act { min-height: 28px; margin-left: calc(var(--vg-s-3) * -1); padding: 0 var(--vg-s-3); border: 0; border-radius: var(--vg-radius-sm); background: none; color: var(--vg-ink); font-size: var(--vg-text-sm); font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; cursor: pointer; }
    .act:hover { background: var(--vg-ink-soft); }
    @media (pointer: coarse) { .act { min-height: 40px; } }
    .nt { grid-column: 1 / -1; font-size: var(--vg-text-sm); color: var(--vg-fg-2); }
    .wash { position: absolute; inset: 0; background: var(--vg-ink-soft); opacity: 0; pointer-events: none; }
    .dr > :not(.wash) { position: relative; }
    /* Phone: the entries under each other, each with its action at the end of the line */
    @container (max-width: 460px) {
      .plan { grid-template-columns: 1fr; }
      .dr { gap: var(--vg-s-4); }
      .sl { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--vg-s-4); }
      .sl > * { grid-column: 1; }
      .sl > .act { grid-column: 2; grid-row: 1 / span 3; align-self: center; margin: 0; }
    }
  `];

  constructor() {
    super();
    this._uid = nextId('week');
  }

  // Its own locale, else the language of the section it is in, else the page's.
  get _loc() { return safeLocale(this.locale || langOf(this, true) || kitLocale()); }
  get _speaks() { return this.locale || langOf(this); }
  get _today() { return isDay(this.today) ? this.today : localToday(); }
  get _days() {
    const known = (Array.isArray(this.days) ? this.days : []).some((d) => isDay(d?.date));
    return weekOf(this.start || (known ? '' : weekStart(this._today, firstWeekday(this._loc))), this.days);
  }
  _fmt(day, o) { return new Intl.DateTimeFormat(this._loc, { timeZone: 'UTC', ...o }).format(utc(day)); }

  render() {
    const days = this._days;
    return html`
      <section class="frame" ${this.label ? html`aria-labelledby="${this._uid}-t"` : html`aria-label="${word(this, 'week')}"`}>
        ${frameTop({ kicker: this.kicker, title: this.label, id: `${this._uid}-t` })}
        ${this.layout === 'rows'
          ? html`<ol class="rows" data-key="rows">${days.map((d) => this._rowDay(d))}</ol>`
          : html`<ol class="st" data-key="st">${days.map((d) => this._stripDay(d))}</ol>`}
      </section>`;
  }

  _stripDay(d) {
    const n = d.items.length;
    const say = `${this._fmt(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${n ? d.items.map((i) => i.label).join(', ') : word(this, 'nothingPlanned')}`;
    return html`<li data-key="d-${d.date}"><button type="button" class="dy" aria-label="${say}" title="${n ? d.items.map((i) => i.label).join(', ') : ''}" aria-pressed="${d.date === this.value ? 'true' : 'false'}" ${d.date === this._today ? html`data-today aria-current="date"` : ''} data-day="${d.date}" data-click="onDay">
      <span class="wd">${this._fmt(d.date, { weekday: 'short' }).replace('.', '').slice(0, 3)}</span><span class="nb">${this._fmt(d.date, { day: 'numeric' })}</span><span class="pt" ${n ? 'data-on' : ''}><i></i></span></button></li>`;
  }

  _rowDay(d) {
    const slots = (Array.isArray(this.slots) ? this.slots : []).map(String);
    const cells = slots.length ? slots.map((s) => ({ slot: s, item: d.items.find((i) => i.slot === s) })) : d.items.length ? d.items.map((item) => ({ item })) : [{ item: null }];
    return html`
      <li class="dr" data-key="d-${d.date}" data-day="${d.date}" ${d.date === this._today ? html`data-today aria-current="date"` : ''}>
        <span class="wash"></span>
        <div class="when"><span class="wd">${this._fmt(d.date, { weekday: 'long' })}</span><span class="nb">${this._fmt(d.date, { day: 'numeric' })}</span></div>
        <div class="plan" style="--k: ${slots.length || 1}">
          ${cells.map(({ slot, item }) => {
            const to = safeUrl(item?.href);
            const where = [slot, this._fmt(d.date, { weekday: 'long' })].filter(Boolean).join(', ');
            return html`<div class="sl">${slot ? html`<span class="sn">${slot}</span>` : ''}
              ${item ? html`<span class="it">${to ? html`<a href="${to}">${item.label}</a>` : item.label}</span>${item.detail ? html`<span class="dt">${item.detail}</span>` : ''}` : html`<span class="nil">${word(this, 'emptySlot')}</span>`}
              ${this.editable ? html`<button type="button" class="act" aria-label="${word(this, item ? 'changeThis' : 'addTo', { name: item?.label, where })}" data-day="${d.date}" data-slot="${slot || ''}" data-id="${item?.id ?? ''}" data-click="onEdit">${word(this, item ? 'change' : 'add')}</button>` : ''}</div>`;
          })}
          ${d.note ? html`<p class="nt">${d.note}</p>` : ''}
        </div>
      </li>`;
  }

  connected() { if (this.intro) this.play(); }

  updated() {
    // A day that has just been planned: its dot fills and swells; its row takes a tint.
    const now = new Map(this._days.map((d) => [d.date, d.items.map((i) => i.label).join('|')]));
    // The first load is not news: it only plays when asked to.
    const blank = !this._was || ![...this._was.values()].some(Boolean);
    if (blank) { if (this._was && this.intro) this.play(); }
    else if ([...now.keys()].join() === [...this._was.keys()].join()) {
      let k = 0;
      for (const [date, what] of now) {
        if (what === this._was.get(date) || !what) continue;
        const li = this._li(date);
        bounce(li?.querySelector('.pt'), { delay: staggerMs(this, k++) });
        wash(li?.querySelector('.wash'));
      }
    } else this.play();
    this._was = now;
  }
  _li(date) { return this.$(`[data-key="d-${date}"]`); }

  /** Fill the dots again one after the other; in rows, bring the days in. */
  play() {
    if (motionOff(this)) return;
    if (this.layout === 'rows') {
      this.$$('.dr').forEach((r, i) => arrive(r, { rise: 12, delay: staggerMs(this, i, 1.9), factor: 1.6 }));
      return;
    }
    this.$$('.pt[data-on]').forEach((p, i) => {
      const delay = staggerMs(this, i, 1.4);
      play(p.firstElementChild, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { ...settle(this), delay, fill: 'backwards' });
      bounce(p, { delay });
    });
  }

  onDay(e, el) {
    const date = el.dataset.day;
    if (!this.emit('vg-day-pick', { date, day: this._days.find((d) => d.date === date) }, { cancelable: true })) return;
    this.value = date;
    bounce(el.querySelector('.pt[data-on]'));
  }
  onEdit(e, el) { this.emit('vg-day-edit', { date: el.dataset.day, slot: el.dataset.slot, id: el.dataset.id }); }

  /** Point at a day: it takes a tint that fades (rows), or its dot swells (strip). */
  point(date) {
    const li = this._li(date);
    li?.scrollIntoView({ block: 'nearest' });
    wash(li?.querySelector('.wash'));
    bounce(li?.querySelector('.pt'));
  }
}

define('vg-week', VgWeek);
