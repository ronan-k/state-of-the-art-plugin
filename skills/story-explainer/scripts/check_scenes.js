// Layout check for every scene, in every language. Paste into the browser console
// on the running site (or send it with a browser tool that runs JavaScript).
// Set ONLY to a list of chapter ids to check part of the story; null checks all.
//
// For each scene it reports:
//   a~b            two labels overlap
//   HUD~a          the info card covers a label
//   pill:a~ent:b   a label covers another object
//   pill:a~link:b  a line runs through a label
// An empty "issues" object means every scene is clean.
//
// The stage is shown full screen at the window size during the check, and the
// camera does not glide, so what is measured is the final frame. Run it with the
// window at about 800 x 500 too: small screens break first. Reload the page after.

(async (ONLY = null, LANGS = ['en', 'fr']) => {
  const ex = window.explainer;
  if (!ex) return 'window.explainer not found: is the site open?';
  const st = document.createElement('style');
  st.id = 'scene-check';
  st.textContent = '.stage-wrap{position:fixed!important;inset:0!important;z-index:999;background:var(--panel-2)}'
    + '.stage{aspect-ratio:auto!important;height:100%!important}'
    + '.hud{position:absolute!important;margin:0!important;animation:none!important}'
    + '.hud:not(.hud--wide){width:272px!important;max-width:46%!important}.hud--wide{width:336px!important;max-width:54%!important}'
    + '.ent,.pill,.link,.ent-in,.spot{transition:none!important}';
  document.head.appendChild(st);
  ex.reduced = true;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const inter = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 1 && h > 1 ? `${Math.round(w)}x${Math.round(h)}` : null;
  };
  const startLang = ex.lang;
  const issues = {};
  let count = 0;
  for (const lang of LANGS) {
    ex.setLang(lang);
    for (const ch of ex.chapters.filter((c) => !ONLY || ONLY.includes(c.id))) {
      for (let i = 1; i <= ch.steps.length; i++) {
        location.hash = `#/${ch.id}/${i}`;
        await sleep(220);
        ex.scene.reduced = true;
        ex.showStep(i - 1, true);
        await sleep(40);
        count++;
        const pills = [...document.querySelectorAll('.layer-over .pill:not(.is-hidden)')].map((p) => ({ id: p.dataset.for, r: p.getBoundingClientRect() }));
        const ents = [...document.querySelectorAll('.layer-ents .ent:not(.is-hidden)')].map((e) => ({ id: e.dataset.id, r: e.getBoundingClientRect() }));
        const links = [...document.querySelectorAll('.layer-links .link:not(.is-hidden)')].map((e) => ({ id: e.dataset.id, el: e }));
        const hudEl = document.querySelector('.hud');
        const hr = hudEl.hidden ? null : hudEl.getBoundingClientRect();
        const found = [];
        for (let a = 0; a < pills.length; a++) for (let b = a + 1; b < pills.length; b++) {
          const x = inter(pills[a].r, pills[b].r);
          if (x) found.push(`${pills[a].id}~${pills[b].id} ${x}`);
        }
        const m = document.querySelector('.stage-svg').getScreenCTM();
        for (const p of pills) {
          if (hr) { const x = inter(p.r, hr); if (x) found.push(`HUD~${p.id} ${x}`); }
          for (const e of ents) {
            if (e.id !== p.id) { const y = inter(p.r, e.r); if (y) found.push(`pill:${p.id}~ent:${e.id} ${y}`); }
          }
          for (const l of links) {
            const len = l.el.getTotalLength();
            for (let d = 0; d <= len; d += 6) {
              const q = l.el.getPointAtLength(d);
              const sx = q.x * m.a + m.e, sy = q.y * m.d + m.f;
              if (sx > p.r.left + 2 && sx < p.r.right - 2 && sy > p.r.top + 2 && sy < p.r.bottom - 2) { found.push(`pill:${p.id}~link:${l.id}`); break; }
            }
          }
        }
        if (found.length) issues[`${lang} ${ch.id}/${i}`] = found.join('; ');
      }
    }
  }
  ex.setLang(startLang);
  st.remove();
  return JSON.stringify({ scenesChecked: count, issues });
})();
