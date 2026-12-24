// Browser smoke test for behaviour node can't reach: focus, keyboard, events.
// Runs on states/_selftest.html (fixture page) and prints one "SELFTEST ok|FAIL …" console line per check.
import { toasts } from './toaster.js';
import { deepActive } from './_util.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 3000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (fn()) return true; await wait(25); }
  return false;
};
const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, cancelable: true }));
const $ = (id) => document.getElementById(id);
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed++; console.log(`SELFTEST ${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); };

export async function run() {
  await customElements.whenDefined('vg-async');
  const rq = $('rq'), list = $('rq-list');
  const latency = $('sim-latency');
  latency.value = 0; latency.dispatchEvent(new Event('input'));

  /* async region */
  await until(() => rq.dataset.view === 'ready' && list.children.length === 14);
  check('async: loads 14 rows, not busy', list.children.length === 14 && rq.getAttribute('aria-busy') === 'false');

  latency.value = 400;
  $('sim-fail').checked = true;
  list.querySelector('[data-act="approve"]').focus();
  rq.run();
  await until(() => rq.dataset.view === 'refreshing', 1000);
  check('async: refresh keeps rows on screen', rq.dataset.view === 'refreshing' && list.children.length === 14 && rq.getAttribute('aria-busy') === 'true');
  await until(() => rq.dataset.view === 'error');
  await wait(50);
  check('async: failed refresh shows the error', rq.dataset.view === 'error');
  check('async: focus moved from the vanished row to the error heading', deepActive()?.classList.contains('h'), deepActive()?.className || String(deepActive()?.nodeName));
  latency.value = 0;
  $('rq-error').shadowRoot.querySelector('[data-click="retryNow"]').click();
  await until(() => rq.dataset.view === 'ready');
  await wait(50);
  check('async: Retry on the error reloads', rq.dataset.view === 'ready' && list.children.length === 14);
  check('async: focus stays inside the region after retry', rq.matches(':focus-within'), String(deepActive()?.nodeName));

  /* delete with undo */
  toasts.clear();
  list.querySelector('[data-act="delete"]').click();
  await wait(50);
  const toaster = document.querySelector('vg-toaster');
  check('undo: row removed at once, toast offers Undo', list.children.length === 13 && !!toaster?.shadowRoot.querySelector('[data-click="act"]'));
  check('undo: focus went to the next row, not the toast', list.contains(document.activeElement));
  key(document, 'F6');
  check('toaster: F6 moves focus to the toast', toaster.matches(':focus-within'));
  check('toaster: timers paused while focused', toasts.state.paused === true);
  key(document, 'F6');
  check('toaster: F6 again returns focus', list.contains(document.activeElement));
  await wait(30);
  check('toaster: timers run again once focus has left', toasts.state.paused === false);
  toaster.shadowRoot.querySelector('[data-click="act"]').click();
  await wait(50);
  check('undo: Undo puts the row back', list.children.length === 14 && toasts.state.visible.length === 0);

  toasts.add({ message: 'Selftest', tone: 'error' });
  await wait(30);
  const before = document.activeElement;
  key(document, 'F6');
  key(deepActive(), 'Escape');
  await wait(30);
  check('toaster: Escape dismisses and gives focus back', toasts.state.visible.length === 0 && document.activeElement === before);

  /* confirm */
  const opener = document.querySelector('[data-open="cf-typed"]');
  const cf = $('cf-typed');
  let confirmed = 0;
  cf.addEventListener('vg-confirm', () => confirmed++);
  opener.focus(); opener.click();
  await wait(30);
  check('confirm: opens with focus in the name field', cf.open && deepActive()?.id === 't');
  cf.shadowRoot.querySelector('[data-click="confirm"]').click();
  await wait(30);
  check('confirm: wrong name does nothing and says why', cf.open && confirmed === 0 && cf.shadowRoot.querySelector('#t').getAttribute('aria-invalid') === 'true');
  key(deepActive(), 'Escape');
  await wait(30);
  check('confirm: Escape cancels and returns focus to the opener', !cf.open && document.activeElement === opener);
  opener.click();
  await wait(30);
  const t = cf.shadowRoot.querySelector('#t');
  t.value = 'Camille Durand'; t.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await wait(30);
  cf.shadowRoot.querySelector('[data-click="confirm"]').click();
  await wait(30);
  check('confirm: exact name confirms', !cf.open && confirmed === 1);
  toasts.clear();

  const mo = document.querySelector('[data-open="cf-modal"]');
  mo.focus(); mo.click();
  await wait(50);
  const dlg = $('cf-modal').shadowRoot.querySelector('dialog');
  check('confirm modal: native dialog open, focus on the safe button', dlg.open && dlg.matches(':modal') && deepActive()?.hasAttribute('data-cancel'));
  $('cf-modal').close();
  await wait(50);
  check('confirm modal: closes and returns focus', !dlg.open && document.activeElement === mo);

  /* state switcher */
  const sw = $('rq-switch');
  const radios = sw.shadowRoot.querySelectorAll('[role="radio"]');
  radios[0].focus();
  key(radios[0], 'ArrowRight');
  await wait(30);
  check('switcher: arrow key selects and forces Loading', sw.value === 'loading' && rq.state === 'loading' && rq.dataset.view === 'loading' && deepActive()?.dataset.s === 'loading');
  key(deepActive(), 'Home');
  await wait(30);
  check('switcher: Home returns to Live and unforces', sw.value === 'live' && rq.state === '');

  /* inline edit */
  const ie = $('ie-note');
  $('ie-fail').checked = true;
  const original = ie.value;
  ie.edit();
  await wait(30);
  ie.shadowRoot.querySelector('#f').value = 'Typed by selftest';
  ie.submit();
  check('inline edit: optimistic value while saving', ie.state === 'saving' && ie.draft === 'Typed by selftest');
  await until(() => ie.state === 'failed');
  await wait(30);
  check('inline edit: failure keeps the typed text and the saved value', ie.state === 'failed' && ie.shadowRoot.querySelector('#f')?.value === 'Typed by selftest' && ie.value === original);
  ie.submit();
  await until(() => ie.state === 'saved');
  check('inline edit: Retry saves', ie.state === 'saved' && ie.value === 'Typed by selftest');

  /* banner */
  const off = $('bn-offline');
  check('banner: offline shown, read-only has no dismiss button', !off.hidden && !document.querySelector('vg-banner[kind="read-only"]').shadowRoot.querySelector('[data-click="dismiss"]'));
  const ro = document.querySelector('vg-banner[kind="read-only"]');
  ro.dismissible = true;
  await wait(30);
  check('banner: read-only ignores dismissible', !ro.shadowRoot.querySelector('[data-click="dismiss"]'));
  $('bn-slow').shadowRoot.querySelector('[data-click="dismiss"]').click();
  await wait(30);
  check('banner: degraded can be dismissed', $('bn-slow').hidden);

  /* semantics */
  const pg = $('pg-bar').shadowRoot.querySelector('[role="progressbar"]');
  check('progress: aria-valuetext', pg.getAttribute('aria-valuetext') === '7 of 12 refunds, 58%' && pg.getAttribute('aria-valuenow') === '7', pg.getAttribute('aria-valuetext'));
  const eb = $('er-block');
  check('error: no alert role unless asked', !eb.shadowRoot.querySelector('[role="alert"]'));
  eb.alert = true;
  await wait(30);
  check('error: alert role when caused by a user action', !!eb.shadowRoot.querySelector('.head[role="alert"]'));
  check('skeleton: hidden from assistive tech', document.querySelector('vg-skeleton').getAttribute('aria-hidden') === 'true');

  console.log(`SELFTEST done, ${failed} failed`);
}
