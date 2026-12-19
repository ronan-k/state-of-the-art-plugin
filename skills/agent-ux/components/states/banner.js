// <vg-banner> — a condition that affects the whole page: offline, degraded service, read-only,
// session about to end. It stays as long as the condition does; only conditions that are safe to
// forget can be dismissed.
import { VgElement, define, html, css, announce } from '../core/element.js';
import { icon } from '../core/icons.js';
import { glyph } from './_icons.js';
import { formatCountdown, spokenCountdown, plural } from './format.js';
import { toMs } from './_util.js';

const KINDS = {
  offline: { icon: 'offline', tone: 'warn', lead: "You’re offline.", dismiss: false },
  degraded: { icon: 'slow', tone: 'warn', lead: 'Some things are slower than usual.', dismiss: true },
  'read-only': { icon: 'eye', tone: 'read', lead: 'Read-only mode.', message: 'You can look, but changes are switched off for now.', dismiss: false },
  session: { icon: 'clock', tone: 'warn', dismiss: false },
  info: { icon: 'info', tone: 'read', lead: '', dismiss: true },
};

export class VgBanner extends VgElement {
  static props = {
    /** offline | degraded | read-only | session | info */
    kind: { type: String, default: 'info', reflect: true },
    /** The condition in a few words; each kind has a default */
    lead: String,
    /** What it means for the user's work (or use the default slot) */
    message: String,
    /** Label of the action button. session defaults to "Stay signed in". */
    actionLabel: String,
    /** Let the user close it. Honoured only for degraded and info: the others describe a state that still holds. */
    dismissible: Boolean,
    /** offline: follow navigator.onLine and show only while the browser is offline */
    auto: Boolean,
    /** offline: force the offline state (for apps with their own connectivity check) */
    offline: { type: Boolean, reflect: true },
    /** offline: number of changes waiting to sync */
    pending: { type: Number, default: 0 },
    /** session: when the session ends (ms or ISO) */
    expiresAt: String,
    /** session: show the banner this many ms before the end */
    warnAt: { type: Number, default: 300000 },
  };

  static styles = css`
    :host { display: block; container-type: inline-size; }
    .banner {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: var(--vg-s-3) var(--vg-s-5);
      padding: var(--vg-s-4) var(--vg-s-5) var(--vg-s-4) var(--vg-s-6); min-height: 48px;
      background: var(--vg-read-soft); color: var(--vg-fg); border-bottom: var(--vg-border);
      animation: in var(--vg-dur-2) var(--vg-ease-out);
    }
    @keyframes in { from { opacity: 0; transform: translateY(-6px); } }
    .banner[data-tone="warn"] { background: var(--vg-warn-soft); }
    .banner[data-tone="ok"] { background: var(--vg-ok-soft); }
    .banner[data-tone="fail"] { background: var(--vg-fail-soft); }
    .ic { color: var(--vg-read); }
    [data-tone="warn"] .ic { color: var(--vg-warn); }
    [data-tone="ok"] .ic { color: var(--vg-ok); }
    [data-tone="fail"] .ic { color: var(--vg-fail); }
    .text { font-size: var(--vg-text-sm); line-height: var(--vg-leading-tight); overflow-wrap: anywhere; }
    .lead { font-weight: 600; }
    .msg { color: var(--vg-fg-2); }
    .acts { display: flex; align-items: center; gap: var(--vg-s-3); }
    .acts:empty { display: none; }
    .acts .btn { background: var(--vg-surface); }
    .x { margin: calc(-1 * var(--vg-s-2)) calc(-1 * var(--vg-s-2)) calc(-1 * var(--vg-s-2)) 0; }
    @container (max-width: 520px) {
      .banner { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; padding-left: var(--vg-s-5); }
      .ic { padding-top: 1px; }
      .acts { grid-column: 2; grid-row: 2; }
      .x { grid-column: 3; grid-row: 1; }
    }
  `;

  connected() {
    this._online = () => this._net();
    window.addEventListener('online', this._online);
    window.addEventListener('offline', this._online);
    this._wasOffline = this._isOffline;
    this._tick = setInterval(() => {
      if (this.kind === 'session' && this.expiresAt) { this._sessionMarks(); this.requestUpdate(); }
    }, 1000);
  }
  disconnected() {
    window.removeEventListener('online', this._online);
    window.removeEventListener('offline', this._online);
    clearInterval(this._tick);
    clearTimeout(this._backT);
  }

  get _isOffline() {
    return this.offline || (this.auto && typeof navigator !== 'undefined' && navigator.onLine === false);
  }

  changed(name) {
    if (name === 'offline' && this._connected) this._net();
    if (name === 'expiresAt') { this._spoke = {}; this._dismissed = false; }
    if (name === 'kind') this._dismissed = false;
  }

  _net() {
    if (this.kind !== 'offline') return;
    const off = this._isOffline;
    if (off && !this._wasOffline) {
      clearTimeout(this._backT);
      this._back = false;
      announce(`You’re offline. ${this._offlineMessage()}`);
      this.emit('vg-offline');
    } else if (!off && this._wasOffline) {
      // Say that it is over, then leave.
      this._back = true;
      this._synced = this.pending;
      announce(`Back online. ${this._backMessage()}`);
      this.emit('vg-online', { pending: this.pending });
      clearTimeout(this._backT);
      this._backT = setTimeout(() => { this._back = false; this.requestUpdate(); }, 4000);
    }
    this._wasOffline = off;
    this.requestUpdate();
  }

  _offlineMessage() {
    return this.pending > 0
      ? `${this.pending} ${plural(this.pending, 'change is', 'changes are')} kept on this device and will sync when you’re back.`
      : "Changes are kept and will sync when you’re back.";
  }
  _backMessage() {
    return this._synced > 0 ? `Syncing ${this._synced} ${plural(this._synced, 'change')}.` : 'Everything is up to date.';
  }

  get _left() {
    return toMs(this.expiresAt) - Date.now();
  }

  _sessionMarks() {
    const left = this._left;
    this._spoke ||= {};
    const say = (key, msg, how) => {
      if (this._spoke[key]) return;
      this._spoke[key] = true;
      announce(msg, how);
    };
    if (left <= 0) {
      say('end', 'Your session ended. Sign in again to continue; your work is kept on this device.', 'assertive');
      if (!this._ended) { this._ended = true; this.emit('vg-expired'); }
    } else {
      this._ended = false;
      if (left <= 60000) say('min', `Your session ends in ${spokenCountdown(left)}.`, 'assertive');
      else if (left <= this.warnAt) say('warn', `Your session ends in ${spokenCountdown(left)}. Choose Stay signed in to continue.`);
    }
  }

  /** Is the banner showing right now? */
  get visible() {
    if (this._dismissed) return false;
    if (this.kind === 'offline') return this._isOffline || !!this._back;
    if (this.kind === 'session') return !!this.expiresAt && this._left <= this.warnAt;
    return true;
  }

  render() {
    const k = KINDS[this.kind] || KINDS.info;
    let { tone, lead, message } = { tone: k.tone, lead: this.lead || k.lead, message: this.message || k.message || '' };
    let ic = glyph(k.icon, 16);
    let action = this.actionLabel;
    let handler = 'act';
    let time = '';

    if (this.kind === 'offline') {
      if (this._back && !this._isOffline) {
        tone = 'ok'; ic = glyph('online', 16); lead = 'Back online.'; message = this._backMessage(); action = '';
      } else if (!this.message) message = this._offlineMessage();
    } else if (this.kind === 'session') {
      const left = this._left;
      if (left <= 0) {
        tone = 'fail'; lead = this.lead || 'Your session ended.';
        message = this.message || 'Sign in again to continue. Your work is kept on this device.';
        action = 'Sign in again'; handler = 'signin';
      } else {
        // The ticking number is hidden from assistive tech; marks are spoken at 5 min and 1 min.
        time = formatCountdown(left);
        lead = this.lead || 'Your session ends in';
        message = this.message || 'Unsaved work is kept on this device.';
        action = this.actionLabel || 'Stay signed in'; handler = 'stay';
      }
    }
    const canDismiss = this.dismissible && k.dismiss;
    return html`
      <div class="banner" role="group" aria-label="${this.kind === 'session' ? 'Session' : lead}" data-tone="${tone}">
        <span class="ic">${ic}</span>
        <p class="text">
          <span class="lead">${lead}${time ? html` <span class="num" aria-hidden="true">${time}</span><span class="sr-only">${spokenCountdown(Math.ceil(this._left / 60000) * 60000)} or less</span>.` : ''}</span>
          <span class="msg"><slot>${message}</slot></span>
        </p>
        <div class="acts">${action ? html`<button type="button" class="btn btn-sm" data-click="${handler}">${action}</button>` : ''}</div>
        ${canDismiss
          ? html`<button type="button" class="btn btn-ghost btn-sm btn-icon x" data-click="dismiss" aria-label="Dismiss: ${lead}">${icon('x', 14)}</button>`
          : html`<span></span>`}
      </div>
    `;
  }

  updated() {
    this.toggleAttribute('hidden', !this.visible);
  }

  act() { this.emit('vg-action', { kind: this.kind }); }
  /** The host extends the session and sets a new expires-at. */
  stay() { this.emit('vg-stay', { expiresAt: toMs(this.expiresAt) }); }
  signin() { this.emit('vg-signin'); }
  dismiss() {
    if (!this.emit('vg-dismiss', { kind: this.kind }, { cancelable: true })) return;
    this._dismissed = true;
    this.requestUpdate();
  }
}

define('vg-banner', VgBanner);
