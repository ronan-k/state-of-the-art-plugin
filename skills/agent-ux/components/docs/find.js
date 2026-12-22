// What the search palette can find besides parts, and which parts are new. No DOM: the tests import it as the pages do.
import { searchParts } from './code.js';

/** The site's pages. `nav`: in the top bar too, under its label. `name`: what the palette calls it when the bar's one word is not enough. `k`: the words a visitor may type for it. A page shows once docs/build.mjs lists it. */
export const PAGES = [
  { id: 'parts', page: 'index', label: 'Parts', nav: true, d: 'Every part, live', k: 'home gallery components library all' },
  { id: 'blocks', page: 'blocks', label: 'Blocks', nav: true, d: 'Whole screens built from parts', k: 'screens templates examples phone desk' },
  { id: 'motion', page: 'choreography', label: 'Motion', nav: true, d: 'Eight choreographies, four moods', k: 'animation choreography kinetic mood easing' },
  { id: 'brand', page: 'brand', label: 'Brand', name: 'Brand builder', nav: true, d: 'Make a brand of your own', k: 'make create own theme themes brands colour colours color colors font contrast customise customize css' },
  { id: 'start', page: 'start', label: 'Start', nav: true, d: 'Install, tokens, brands, React', k: 'docs documentation setup get started guide' },
  { id: 'themes', page: 'themes', label: 'The eight brands', d: 'The brands that ship, on one live screen', k: 'theme themes brand brands skins dark light colours colors' },
  { id: 'changelog', page: 'changelog', label: 'What changed', d: 'Dated, newest first', k: 'changelog release news history version new' },
];
/** The tabs of the Start page, each a place of its own. */
const START = [
  { hash: 'install', label: 'Install', d: 'Copy the folder, or one line for React', k: 'setup download import script npm shadcn' },
  { hash: 'tokens', label: 'Tokens', d: 'Colours, sizes, durations as variables', k: 'css variables custom properties spacing type colours colors' },
  { hash: 'theming', label: 'Theming', d: 'Light, dark and your own values', k: 'dark mode light theme colours colors' },
  { hash: 'brands', label: 'Brands', d: 'One stylesheet, on a page or on one element', k: 'theme skin scoped' },
  { hash: 'react', label: 'React', d: 'Typed wrappers, through a registry', k: 'next nextjs shadcn registry typescript jsx tsx wrapper npm' },
  { hash: 'agents', label: 'For agents', d: 'llms.txt and the data behind this site', k: 'llms ai coding claude cursor prompt mcp json' },
];
/** Words for a block that its title and note do not say. */
const BLOCK_WORDS = {
  'account-feed': 'undo history activity log', 'agent-fill': 'form autofill', assistant: 'chat message support', 'credit-wait': 'loading progress wait money refund',
  'delivery-tracker': 'order shipping progress status', handoff: 'support escalate agent', 'kinetic-scene': 'animation money refund approve undo voice',
  'kinetic-voice': 'speech mic microphone animation', 'not-sure': 'clarify question unsure', permission: 'approve confirm consent refund pay',
  receipt: 'refund money undo payment proof', 'refund-desk': 'operator dashboard approve money plan', 'repair-tracker': 'order progress status', voice: 'speech mic microphone talk',
};

/** Every word must be found: in the name (best), at the start of a search word, or in the description. -1 when one is not. */
function score(words, { name, d, k = '' }) {
  const title = name.toLowerCase();
  const keys = k.toLowerCase().split(' ');
  let sum = 0;
  for (const w of words) {
    const s = title === w ? 100 : title.startsWith(w) ? 60 : title.includes(w) ? 40 : keys.includes(w) ? 35 : w.length > 2 && keys.some((x) => x.startsWith(w)) ? 20 : w.length > 2 && d.toLowerCase().includes(w) ? 10 : -1;
    if (s < 0) return -1;
    sum += s;
  }
  return sum;
}

/** What the palette lists for a query, in groups, parts first. An empty query lists everything. */
export function findAll(index, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const pick = (rows) => rows.map((r) => [score(words, r), r]).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0] || (words.length ? a[1].name.length - b[1].name.length : 0)).map(([, r]) => r);
  const has = (page) => index.pages.includes(page);
  const pages = PAGES.filter((p) => has(p.page)).map((p) => ({ code: 'PAGE', name: p.name || p.label, d: p.d, k: p.k, href: `${p.page}.html` }));
  const tabs = has('start') ? START.map((t) => ({ code: 'START', name: t.label, d: t.d, k: t.k, href: `start.html#${t.hash}` })) : [];
  const blocks = has('blocks') ? index.blocks.map((b) => ({ code: 'BLOCK', name: b.title, d: b.note.split(/(?<=[.?!])\s/)[0], k: `${b.id.replace(/-/g, ' ')} ${BLOCK_WORDS[b.id] || ''}`, href: `blocks.html#${b.id}` })) : [];
  return [
    { label: 'Parts', rows: searchParts(index, query).map((p) => ({ code: p.code, name: p.name, d: p.d, tag: p.tag, href: `c.html?c=${p.tag}` })) },
    { label: 'Blocks', rows: pick(blocks) },
    { label: 'Pages', rows: pick([...pages, ...tabs]) },
  ].filter((g) => g.rows.length);
}

const DAY = 86400000;
/**
 * Tags of the parts added in the last seven days. When that is more than a third of the library (a young kit, a big release)
 * the mark would say nothing: then none is new.
 */
export function newParts(index, now = Date.now(), days = 7) {
  const all = Object.values(index.parts);
  const fresh = all.filter((p) => p.added && now - Date.parse(p.added) < (days + 1) * DAY);
  return new Set(fresh.length * 3 > all.length ? [] : fresh.map((p) => p.tag));
}
