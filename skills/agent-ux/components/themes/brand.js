// Brands: one component kit, several characters.
// A brand is a stylesheet of tokens (themes/<id>.css) scoped to :root[data-brand="<id>"], plus
// the metadata below. Components never branch on the brand: they read tokens, and tokens inherit
// into every shadow root.
//
//   import { initBrand, setBrand, getBrand, brands } from './themes/brand.js';
//   initBrand();            // ?brand=<id> wins, then localStorage 'vg-brand', then the default
//   setBrand('bonk');       // re-themes the page, remembers the choice, fires vg-brand-change
//
// Importing this module touches nothing: it is safe in node (tests read `brands` from it).

const svg = (body, attrs = 'fill="currentColor"') =>
  `<svg viewBox="0 0 24 24" width="24" height="24" ${attrs} aria-hidden="true" focusable="false">${body}</svg>`;

export const DEFAULT_BRAND = 'base';
export const STORAGE_KEY = 'vg-brand';

/**
 * Brand metadata. The values that style anything live in themes/<id>.css; what is here describes
 * them (and tests/themes.test.mjs checks the two agree where a number is repeated).
 *
 *   id           also the file name and the data-brand value
 *   name         the fictional company
 *   tagline      its positioning sentence, written before any CSS
 *   personality  the axis it pushes, in a few words
 *   fonts        { display, body, mono }: the first family of each stack (system fonts only)
 *   motion       { personality, durations: [ms, ms, ms], easing, springs?, overshoot, press, stagger, enter, why }
 *   logoSvg      a one-colour mark (currentColor), drawn on a 24 grid, legible at 16 px
 *   swatches     [page, accent] in the mode the brand is known by, for the two-swatch chip of the switcher
 *   mode         'dark' when the brand is known by its dark mode: previews that have no theme of their own open in it
 *   desk         sample case used by themes/board.html so each brand shows its own kind of refund
 */
export const brands = [
  {
    id: 'base',
    name: 'Base',
    tagline: 'Every action an agent takes is sorted by how hard it is to take back, and the screen changes shape accordingly.',
    personality: 'The default: a dense, calm instrument panel',
    axis: 'Baseline. Neutral surfaces, 1 px rules, 6 px corners, colour rationed to the agent and the three risk tiers.',
    fonts: { display: 'Avenir Next', body: 'system-ui', mono: 'SF Mono' },
    motion: {
      personality: 'Quiet',
      durations: [120, 200, 320],
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      springs: { snappy: { stiffness: 1500, damping: 66 }, gentle: { stiffness: 900, damping: 60 } },
      overshoot: '0.6 %',
      press: 'Scale to 0.97',
      stagger: '40 ms, capped at 200 ms',
      enter: '8 px',
      why: 'A supervisor glances at this screen between other things: motion only confirms that a state changed, then gets out of the way.',
    },
    logoSvg: svg(
      '<path d="M3 12c2.5-4.500 5.500-6.800 9-6.800s6.500 2.300 9 6.800c-2.500 4.500-5.500 6.800-9 6.800S5.500 16.500 3 12z"/><path d="M12 8.500v7M8.500 12h7"/>',
      'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"',
    ),
    swatches: ['#f4f5f2', '#2438e0'],
    desk: {
      desk: 'Refund desk', caseId: 'Ticket #9912', title: 'Order #4821 arrived damaged', customer: 'Camille Durand',
      item: 'Brass desk lamp', amount: 84, currency: 'EUR', order: 'order #4821',
      lede: 'The carrier marked the parcel as dropped. The agent has checked the order and the photos, and is asking before it sends money back.',
    },
  },
  {
    id: 'bonk',
    name: 'Bonk',
    tagline: 'Bonk delivers snacks at 2 am and refunds a squashed order before you have finished complaining: loud, fast, no small print.',
    personality: 'Loud consumer brand',
    axis: 'Shape and motion. Black 2 px outlines, hard offset shadows, a yellow page, capitals in Futura, springs that overshoot and a button that sinks into its own shadow.',
    fonts: { display: 'Futura', body: 'Avenir Next', mono: 'Menlo' },
    motion: {
      personality: 'Bouncy',
      durations: [140, 260, 480],
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      springs: { snappy: { stiffness: 700, damping: 20 }, gentle: { stiffness: 500, damping: 26 } },
      overshoot: '28 %',
      press: 'Moves 3 px down-right into its shadow, springs back past rest',
      stagger: '60 ms, capped at 300 ms',
      enter: '20 px',
      why: 'The promise is speed with a grin. Things land with a bounce so that a refund feels like a small win, and the button really goes down so you know it took.',
    },
    logoSvg: svg(
      '<path fill-rule="evenodd" d="M12 .8l2.100 3.380 3.500-1.880.130 3.970 3.970.130-1.880 3.500L23.200 12l-3.380 2.100 1.880 3.500-3.970.130-.130 3.970-3.500-1.880L12 23.200l-2.100-3.380-3.500 1.880-.130-3.970-3.970-.130 1.880-3.500L.8 12l3.380-2.100L2.300 6.400l3.970-.130.130-3.970 3.500 1.880zM10.400 6.200v6.300a1.600 1.600 0 003.200 0V6.200a1.600 1.600 0 00-3.200 0zM12 15.200a1.800 1.800 0 100 3.600 1.800 1.800 0 000-3.600z"/>',
    ),
    swatches: ['#ffdd1f', '#5a16e0'],
    desk: {
      desk: 'Squash desk', caseId: 'Ticket #9912', title: 'Two bags of Chili Puffs arrived flat', customer: 'Camille Durand',
      item: '2 × Chili Puffs, family bag', amount: 8, currency: 'EUR', order: 'order #5307',
      lede: 'The rider’s photo shows the bag under a crate of soda. The agent wants to send the money back and add a free bag to the next order.',
    },
  },
  {
    id: 'orvelle',
    name: 'Maison Orvelle',
    tagline: 'Orvelle makes leather goods to order in one workshop; an exchange is handled like a fitting: slowly, by name, in writing.',
    personality: 'Editorial luxury house',
    axis: 'Type and space. Didot and Baskerville on ivory, hairlines, no corner radius, wide margins, black as the only accent; everything fades, nothing bounces.',
    fonts: { display: 'Didot', body: 'Baskerville', mono: 'Andale Mono' },
    motion: {
      personality: 'Unhurried',
      durations: [200, 420, 700],
      easing: 'cubic-bezier(0.33, 0, 0.15, 1)',
      springs: { snappy: { stiffness: 300, damping: 38 }, gentle: { stiffness: 200, damping: 32 } },
      overshoot: 'None',
      press: 'No movement: the button dims',
      stagger: '120 ms, capped at 480 ms',
      enter: '0 px (fades only)',
      why: 'A house that sells a wallet for the price of a weekend does not hurry or wobble. Slow cross-fades read as care; any bounce would read as a toy.',
    },
    logoSvg: svg(
      '<path fill-rule="evenodd" d="M12 1.500c5 0 9 4.700 9 10.500s-4 10.500-9 10.500S3 17.800 3 12 7 1.500 12 1.500zm0 1.100C9.500 2.600 7.600 6.800 7.600 12s1.900 9.400 4.400 9.400 4.400-4.200 4.400-9.400S14.500 2.600 12 2.600z"/><path d="M12 9.600l1.500 2.400-1.500 2.400-1.500-2.400z"/>',
    ),
    swatches: ['#f7f3ea', '#1a1613'],
    desk: {
      desk: 'Client care', caseId: 'File 9912', title: 'A cardholder returned for its stitching', customer: 'Camille Durand',
      item: 'Cardholder, cognac calf', amount: 420, currency: 'EUR', order: 'commission 1188',
      lede: 'The saddle stitch has opened along one edge after three weeks. The workshop confirms a fault; the agent proposes a full refund and a remake.',
    },
  },
  {
    id: 'segfault',
    name: 'Segfault Cloud',
    tagline: 'Segfault rents bare-metal servers to people who read logs; a billing credit is issued like a commit: terse, timestamped, greppable.',
    personality: 'Terminal for engineers',
    axis: 'Density and type. One monospace family for everything, zero radius, dashed rules, 26 px controls, one phosphor green; motion happens in two or three frames.',
    fonts: { display: 'SF Mono', body: 'SF Mono', mono: 'SF Mono' },
    motion: {
      personality: 'Stepped',
      durations: [60, 90, 140],
      easing: 'steps(2, end)',
      steps: { snappy: 'steps(3, end)', gentle: 'steps(4, end)' },
      overshoot: 'None',
      press: 'No movement: inverse video',
      stagger: '30 ms, capped at 240 ms',
      enter: '13 px (one text row)',
      why: 'A terminal does not ease, it redraws. Two or three discrete frames say "the screen was repainted", which is exactly what this audience trusts.',
    },
    logoSvg: svg(
      '<path d="M3.500 5.500L10.500 12l-7 6.500"/><path d="M12.500 18.500h8.500" stroke-width="3.400"/>',
      'fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="square" stroke-linejoin="miter"',
    ),
    swatches: ['#0a0f0a', '#39ff14'],
    mode: 'dark',
    desk: {
      desk: 'billing-ops', caseId: 'case/9912', title: 'credit request: 37 h downtime on fra-2', customer: 'camille@durand.dev',
      item: 'node bm-xl-17, fra-2', amount: 84, currency: 'EUR', order: 'invoice INV-7740',
      lede: 'status page confirms the outage window. agent matched it against the invoice and wants to issue an SLA credit.',
    },
  },
  {
    id: 'fern',
    name: 'Hush & Fern',
    tagline: 'Hush & Fern sends a monthly box of teas and balms; when one arrives broken the agent apologises once, puts it right, and never hurries you.',
    personality: 'Soft care brand',
    axis: 'Softness. Oat and sage, round corners and pill buttons, larger text and taller controls, sentence-case labels, long eases with no overshoot.',
    fonts: { display: 'Optima', body: 'Seravek', mono: 'Menlo' },
    motion: {
      personality: 'Calm',
      durations: [200, 380, 560],
      easing: 'cubic-bezier(0.22, 0.8, 0.26, 1)',
      springs: { snappy: { stiffness: 360, damping: 38 }, gentle: { stiffness: 240, damping: 31 } },
      overshoot: 'None',
      press: 'Scale to 0.98, slowly',
      stagger: '80 ms, capped at 400 ms',
      enter: '14 px',
      why: 'People write in when something they looked forward to arrived broken. Long, even eases lower the temperature; nothing snaps, nothing startles.',
    },
    logoSvg: svg(
      '<path d="M12 22.500V4.200" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/><ellipse cx="12" cy="3.300" rx="1.300" ry="2"/><ellipse cx="10.180" cy="6.960" rx="1.700" ry="1.350" transform="rotate(34 10.180 6.960)"/><ellipse cx="13.820" cy="6.960" rx="1.700" ry="1.350" transform="rotate(-34 13.820 6.960)"/><ellipse cx="9.400" cy="10.300" rx="2.500" ry="1.450" transform="rotate(34 9.400 10.300)"/><ellipse cx="14.600" cy="10.300" rx="2.500" ry="1.450" transform="rotate(-34 14.600 10.300)"/><ellipse cx="8.900" cy="13.900" rx="3.100" ry="1.500" transform="rotate(34 8.900 13.900)"/><ellipse cx="15.100" cy="13.900" rx="3.100" ry="1.500" transform="rotate(-34 15.100 13.900)"/><ellipse cx="9.400" cy="17.700" rx="2.500" ry="1.450" transform="rotate(34 9.400 17.700)"/><ellipse cx="14.600" cy="17.700" rx="2.500" ry="1.450" transform="rotate(-34 14.600 17.700)"/>',
    ),
    swatches: ['#f3eee6', '#3f6b57'],
    desk: {
      desk: 'Care desk', caseId: 'Request 9912', title: 'A night balm jar arrived cracked', customer: 'Camille Durand',
      item: 'Night balm, lavender, 50 ml', amount: 24, currency: 'EUR', order: 'box #2614',
      lede: 'The lid split in transit and the balm leaked onto the teas. The agent would like to refund the box and send a new one this week.',
    },
  },
  {
    id: 'overprint',
    name: 'Overprint Club',
    tagline: 'Overprint Club mails a two-colour zine every month; a lost issue is reprinted, and the reprint slip looks like everything they make: two inks, slightly off register.',
    personality: 'Risograph print shop',
    axis: 'Colour logic. Blue ink is the house and pink ink is the agent; where they overlap you get purple, which marks what needs approval. Typewriter headings, misregistered shadows, items land like sheets off a drum.',
    fonts: { display: 'American Typewriter', body: 'Gill Sans', mono: 'Courier' },
    motion: {
      personality: 'Stamped',
      durations: [90, 180, 300],
      easing: 'cubic-bezier(0.3, 1.25, 0.45, 1)',
      springs: { snappy: { stiffness: 900, damping: 36 }, gentle: { stiffness: 700, damping: 40 } },
      overshoot: '9.5 %',
      press: 'Scale to 0.95, like a rubber stamp',
      stagger: '90 ms, capped at 450 ms',
      enter: '16 px',
      why: 'A duplicator feeds one sheet at a time and each lands with a small thud. A long stagger and a short, firm overshoot make a list arrive the way a print run does.',
    },
    logoSvg: svg(
      '<path fill-rule="evenodd" d="M4 2.500h10.500a1.500 1.500 0 011.500 1.500v4h4a1.500 1.500 0 011.500 1.500V20a1.500 1.500 0 01-1.500 1.500H9.500A1.500 1.500 0 018 20v-4H4a1.500 1.500 0 01-1.500-1.500V4A1.500 1.500 0 014 2.500zM8 8v8h8V8z"/><path d="M10.200 10.200h3.600v3.600h-3.600z"/>',
    ),
    swatches: ['#f4ede0', '#c2127b'],
    desk: {
      desk: 'Reprint desk', caseId: 'Slip 9912', title: 'Issue 14 never reached its reader', customer: 'Camille Durand',
      item: 'Issue 14, “Night buses”', amount: 12, currency: 'EUR', order: 'subscription #3092',
      lede: 'The post office returned the envelope as undeliverable. The agent has a corrected address and wants to refund the month and reprint the issue.',
    },
  },
  {
    id: 'wobble',
    name: 'Wobble',
    tagline: 'Wobble packs a box of gummies and a little toy every month; if the jelly melts or the toy squeaks wrong, the agent fixes it before the kids notice.',
    personality: 'Kids’ toy and snack box',
    axis: 'Physics. Bubblegum and grape, 3 px outlines, gummy corners and a candy shadow underneath; everything is made of jelly: words squash, bounce on a trampoline and wobble to rest.',
    fonts: { display: 'Arial Rounded MT Bold', body: 'Trebuchet MS', mono: 'Arial Rounded MT Bold' },
    motion: {
      personality: 'Jelly',
      durations: [160, 300, 560],
      easing: 'cubic-bezier(0.28, 1.9, 0.5, 0.86)',
      springs: { snappy: { stiffness: 500, damping: 12 }, gentle: { stiffness: 300, damping: 14 } },
      overshoot: '41.7 %',
      press: 'Squashes to 0.9 and sinks 4 px onto its candy shadow, then wobbles back',
      stagger: '70 ms, capped at 350 ms',
      enter: '24 px',
      why: 'The people who open the box are seven. Jelly that squashes, bounces and wobbles is the joke and the brand at once; a refund that lands with a squish feels like a treat, not a form.',
    },
    logoSvg: svg(
      '<circle cx="7.600" cy="4.600" r="2.600"/><circle cx="16.400" cy="4.600" r="2.600"/><circle cx="12" cy="8.800" r="5.200"/><path d="M12 12.200c3.900 0 6.600 2.600 6.600 5.600 0 3-2.700 4.700-6.600 4.700s-6.600-1.700-6.600-4.700c0-3 2.700-5.600 6.600-5.600z"/><circle cx="4.700" cy="15.200" r="2"/><circle cx="19.300" cy="15.200" r="2"/>',
    ),
    swatches: ['#2a0c46', '#ff9dd3'],
    desk: {
      desk: 'Jelly desk', caseId: 'Ticket #9912', title: 'The gummy bears arrived as one big blob', customer: 'Camille Durand',
      item: 'Gummy Bears, jumbo jar', amount: 9, currency: 'EUR', order: 'box #4410',
      lede: 'The box sat in a hot van all afternoon and the bears melted together. The agent wants to send the money back and pop a fresh jar in next month’s box.',
    },
  },
  {
    id: 'atlas',
    name: 'Atlas Air',
    tagline: 'Atlas Air flies short hops across Europe; when a flight is cancelled the agent rebooks or refunds you before the gate screen has finished flipping.',
    personality: 'Airline and travel',
    axis: 'Wayfinding. Navy, signal yellow and white, condensed capitals, ticket-stock corners and split-flap numbers; every word taxis, takes off on a dotted flight path and lands on a lit runway.',
    fonts: { display: 'DIN Condensed', body: 'Avenir Next Condensed', mono: 'DIN Alternate' },
    motion: {
      personality: 'Take-off',
      durations: [100, 220, 400],
      easing: 'cubic-bezier(0.16, 0.84, 0.3, 1)',
      springs: { snappy: { stiffness: 1200, damping: 62 }, gentle: { stiffness: 800, damping: 54 } },
      overshoot: '0.2 %',
      press: 'Settles 1 px, like a seat-belt click',
      stagger: '55 ms, capped at 330 ms',
      enter: '18 px',
      why: 'A traveller reads this screen while walking to a gate. Motion has a heading and a destination: a short taxi, a long smooth climb and a firm touchdown, never a wobble, because a wobble at an airport means trouble.',
    },
    logoSvg: svg(
      '<path d="M11 3.400a1 1 0 012 0V8.600l9 4.900v2.100l-9-2.700v5l2.600 1.800v1.500L12 20.300l-3.600.9v-1.500l2.600-1.800v-5l-9 2.700v-2.100l9-4.900z"/>',
    ),
    swatches: ['#061633', '#ffd400'],
    desk: {
      desk: 'Disruption desk', caseId: 'PNR K7Q2XA', title: 'Flight AT 482 to Lisbon was cancelled', customer: 'Camille Durand',
      item: 'AT 482, Paris CDG to Lisbon', amount: 129, currency: 'EUR', order: 'booking K7Q2XA',
      lede: 'The crew timed out after a two-hour ground stop and the flight was scrubbed. The agent has checked the fare rules and wants to refund the ticket in full.',
    },
  },
  {
    id: 'lapcount',
    name: 'Lapcount',
    tagline: 'Lapcount times amateur races to the hundredth; when a chip misses the line, the agent finds the lost lap on the recording and puts the runner back in the results.',
    personality: 'Timing lab',
    axis: 'Structure. A graphite window with a timeline in it: a ruler of ticks, a time grid behind the content, a coloured lane for each kind of action, figures ruled like a table. A playhead sweeps everything in at one speed.',
    fonts: { display: 'Helvetica Neue', body: 'Lucida Grande', mono: 'Monaco' },
    motion: {
      personality: 'Playhead',
      durations: [80, 210, 360],
      easing: 'cubic-bezier(0.25, 0.25, 0.6, 1)',
      overshoot: 'None',
      press: 'No movement: the key darkens and sinks into the toolbar',
      stagger: '36 ms, capped at 288 ms',
      enter: '12 px',
      why: 'On a recording, time runs at one speed. A playhead that eased or bounced would be lying about when things happened, so everything is swept in evenly and stops dead on a tick.',
    },
    logoSvg: svg(
      '<path d="M3 17.500h18M3 21v-3.500M7.500 19.500v-2M12 21v-3.500M16.500 19.500v-2M21 21v-3.500"/><path d="M3 13h2.600l1.900-6.500 3 9 2.600-12 2.200 9.500H21"/>',
      'fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"',
    ),
    swatches: ['#222327', '#57a8ff'],
    mode: 'dark',
    desk: {
      desk: 'Results desk', caseId: 'Claim 9912', title: 'Lap 7 is missing from bib 218', customer: 'Camille Durand',
      item: '10 km entry, wave B', amount: 32, currency: 'EUR', order: 'entry #7718',
      lede: 'The mat at 7 km recorded a pass with no chip number. The agent matched it to the split times and wants to restore the lap and refund the late-correction fee.',
    },
  },
];

const byId = (id) => brands.find((b) => b.id === id);

/** Metadata of a brand, or of the default when the id is unknown. */
export function brandInfo(id) {
  return byId(id) || byId(DEFAULT_BRAND);
}

/** URL of a brand pack, resolved against this module so it works from docs/, demo/ or anywhere. */
export function brandHref(id) {
  return new URL(`./${id}.css`, import.meta.url).href;
}

/** The brand the page wears now. */
export function getBrand() {
  if (typeof document === 'undefined') return DEFAULT_BRAND;
  const id = document.documentElement.dataset.brand;
  return byId(id) ? id : DEFAULT_BRAND;
}

function stored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

/**
 * Wear a brand. Unknown ids fall back to the default.
 * Sets data-brand on :root (the default removes it), keeps one <link data-vg-brand> for the pack,
 * stores the choice (unless persist is false) and dispatches `vg-brand-change` on document with
 * { brand, previous, info }. Returns the id applied.
 */
export function setBrand(id, { persist = true } = {}) {
  if (typeof document === 'undefined') return DEFAULT_BRAND;
  const root = document.documentElement;
  const next = byId(id) ? id : DEFAULT_BRAND;
  const previous = getBrand();
  let link = document.head.querySelector('link[data-vg-brand]');
  if (next === DEFAULT_BRAND) {
    delete root.dataset.brand;
    link?.remove();
  } else {
    const href = brandHref(next);
    if (!link) {
      link = document.createElement('link');
      link.rel = 'stylesheet';
      link.setAttribute('data-vg-brand', next);
      link.href = href;
      document.head.append(link);
    } else if (link.href !== href) {
      link.href = href;
      link.setAttribute('data-vg-brand', next);
    }
    // The attribute goes on at once: the tokens follow as soon as the sheet has loaded.
    root.dataset.brand = next;
  }
  if (persist) {
    try {
      if (next === DEFAULT_BRAND) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch { /* private mode: the choice lasts for this page only */ }
  }
  if (next !== previous || !initialised) {
    document.dispatchEvent(new CustomEvent('vg-brand-change', { detail: { brand: next, previous, info: byId(next) } }));
  }
  initialised = true;
  return next;
}

let initialised = false;

/**
 * Apply the brand for this page load: `?brand=<id>` wins (and is not stored, so a link or an
 * embedded board never changes the visitor's own choice), else the stored one, else the default.
 * Call it as early as possible. For no flash at all, also put the snippet from themes/README.md
 * in <head>: it sets data-brand and the <link> before first paint, and this call then finds
 * them in place.
 */
export function initBrand() {
  if (typeof document === 'undefined') return DEFAULT_BRAND;
  let fromQuery = null;
  try { fromQuery = new URLSearchParams(location.search).get('brand'); } catch { /* no location */ }
  if (fromQuery && byId(fromQuery)) return setBrand(fromQuery, { persist: false });
  return setBrand(stored() || DEFAULT_BRAND, { persist: false });
}

/** Run `fn(detail)` now and at every brand change. Returns a function that stops listening. */
export function onBrandChange(fn) {
  if (typeof document === 'undefined') return () => {};
  const handler = (e) => fn(e.detail);
  document.addEventListener('vg-brand-change', handler);
  return () => document.removeEventListener('vg-brand-change', handler);
}
