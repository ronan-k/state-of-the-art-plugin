// <vg-phone> — a device frame for client screens: 390 x 844 screen, 48 px corners, a bezel, the island,
// a status bar and a home indicator. It wears a brand: `brand` and `theme` become data-vg-brand and
// data-vg-theme on the element, so themes/scoped.css themes everything slotted inside it.
import { VgElement, define, html, css, formatTime } from '../core/element.js';

const W = 390;
const H = 844;
const BEZEL = 10;

export class VgPhone extends VgElement {
  static props = {
    /** Brand id from themes/brand.js: base | bonk | fern | orvelle | overprint | segfault | wobble | atlas | lapcount */
    brand: { type: String, default: 'base' },
    /** light | dark */
    theme: { type: String, default: 'light' },
    /** Size factor of the whole device: 0.8 on a desktop stage, 1 at full size */
    scale: { type: Number, default: 1 },
    /** Clock in the status bar ("02:14"). Empty: the current time. */
    time: String,
    /** What the screen shows, for assistive tech: "Bonk app, refund request" */
    label: String,
  };

  static styles = css`
    :host {
      display: inline-block; vertical-align: top; flex: none;
      width: ${W + BEZEL * 2}px; height: ${H + BEZEL * 2}px;
      font-family: var(--vg-font-sans); color: var(--vg-fg);
      /* Hardware, not brand: same bezel as the site's kinetic scene phone, in every theme */
      --phone-bezel: #1a1a1d;
      --phone-edge: #3a3a3f;
    }
    .device {
      position: relative; width: 100%; height: 100%; padding: ${BEZEL}px;
      border-radius: 48px; background: var(--phone-bezel);
      box-shadow: inset 0 0 0 1.5px var(--phone-edge), 0 40px 80px -30px rgb(0 0 0 / 0.35);
    }
    .screen {
      position: relative; width: ${W}px; height: ${H}px; overflow: hidden;
      border-radius: 38px; background: var(--vg-bg); color: var(--vg-fg);
      display: flex; flex-direction: column; isolation: isolate;
    }
    .status {
      flex: none; position: relative; z-index: 3; height: 50px; padding: 14px 26px 0 34px;
      display: flex; align-items: center; justify-content: space-between;
      font: 600 var(--vg-text-lg) / 1 var(--vg-font-sans); font-family: system-ui, -apple-system, sans-serif;
      letter-spacing: -0.01em; color: var(--vg-fg); font-variant-numeric: tabular-nums;
    }
    .island {
      position: absolute; left: 50%; top: 12px; width: 96px; height: 28px; transform: translateX(-50%);
      border-radius: 999px; background: black;
    }
    .glyphs { display: flex; align-items: center; gap: 6px; }
    .glyphs svg { display: block; }
    .content { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
    ::slotted(*) { flex: 1 1 auto; min-height: 0; }
    .home {
      position: absolute; z-index: 4; left: 50%; bottom: 8px; width: 134px; height: 5px; transform: translateX(-50%);
      border-radius: 999px; background: var(--vg-fg); opacity: 0.85; pointer-events: none;
    }
  `;

  connected() {
    this._sync();
    if (!this.time) {
      this._clock = setInterval(() => this.requestUpdate(), 30000);
    }
  }

  disconnected() { clearInterval(this._clock); }

  changed(name) {
    if (name === 'brand' || name === 'theme' || name === 'scale') this._sync();
  }

  _sync() {
    if (!this.isConnected) return;
    this.setAttribute('data-vg-brand', this.brand || 'base');
    this.setAttribute('data-vg-theme', this.theme === 'dark' ? 'dark' : 'light');
    const s = Number(this.scale) > 0 ? Number(this.scale) : 1;
    this.style.zoom = s === 1 ? '' : String(s);
    // themes/scoped.css paints [data-vg-brand] with the page colour: the device keeps its own corners.
    this.style.background = 'transparent';
  }

  /** The element screens render into: the phone itself (its children fill the screen). */
  get screen() { return this; }

  render() {
    const time = this.time || formatTime(Date.now());
    return html`
      <div class="device" role="group" aria-label="${this.label || 'Phone screen'}">
        <div class="screen">
          <div class="status" aria-hidden="true">
            <span>${time}</span>
            <span class="island"></span>
            <span class="glyphs">
              <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
              <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.300 10.300 0 008 .4C5.300.4 2.700 1.400.8 3.300L2 4.600c1.600-1.500 3.700-2.400 6-2.400zm0 3.600c1.300 0 2.500.5 3.400 1.300l1.200-1.300A6.800 6.800 0 008 4c-1.700 0-3.300.6-4.600 1.800l1.200 1.300C5.500 6.300 6.700 5.800 8 5.800zm0 3.500a1.500 1.500 0 100 2.900 1.500 1.500 0 000-2.900z"/></svg>
              <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.500" stroke="currentColor" opacity=".45"/><rect x="2.500" y="2.500" width="17" height="8" rx="2" fill="currentColor"/><path d="M25 4.500v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2z" fill="currentColor" opacity=".5"/></svg>
            </span>
          </div>
          <div class="content"><slot></slot></div>
          <span class="home"></span>
        </div>
      </div>`;
  }
}

define('vg-phone', VgPhone);
