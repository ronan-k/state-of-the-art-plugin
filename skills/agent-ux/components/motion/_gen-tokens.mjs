// Prints the spring token block of motion.css from the solver, so the stylesheet and
// spring.js cannot drift apart (tests/motion.test.mjs checks they match).
//   node motion/_gen-tokens.mjs
import { PRESETS, springLinear } from './spring.js';

/** Token stem of a preset. The overshooting preset is published as the brand knob
 *  --vg-brand-overshoot; --vg-spring-playful only points at it when a brand opts in. */
export const tokenStem = (name) => (name === 'playful' ? '--vg-brand-overshoot' : `--vg-spring-${name}`);

export function springTokens() {
  const lines = [];
  const durations = [];
  for (const name of Object.keys(PRESETS)) {
    const { css, durationMs } = springLinear(name);
    lines.push(`    ${tokenStem(name)}: ${css};`);
    durations.push(`  ${tokenStem(name)}-dur: ${durationMs}ms;`);
  }
  return { easings: lines.join('\n'), durations: durations.join('\n') };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = springTokens();
  console.log(t.durations + '\n\n@supports (transition-timing-function: linear(0, 1)) {\n  :root {\n' + t.easings + '\n  }\n}');
}
