// Helpers the choreographies share to put things on the scene's layer.

export const NS = 'http://www.w3.org/2000/svg';
export const r2 = (n) => Math.round(n * 100) / 100;

export function add(s, tag, cls, props = {}) {
  const el = document.createElement(tag);
  el.className = cls;
  Object.assign(el.style, props.style || {});
  if (props.text != null) el.textContent = props.text;
  if (props.tier) el.dataset.tier = props.tier;
  s.$('.layer').append(el);
  return el;
}

/** A line ready to be drawn: animate strokeDashoffset from len to 0. */
export function svgPath(s, d, tier, cls = 'trace') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', cls);
  svg.dataset.tier = tier;
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  s.$('.layer').append(svg);
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  return { svg, path, len };
}
