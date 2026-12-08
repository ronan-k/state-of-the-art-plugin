# Motion: where to study it and what to build it with

Companion to `ui-motion`. The skill tells you how motion should feel; this file tells you where to see good motion and which tool to pick up.

Checked 2026-12-07. "Checked" means the page or its official docs were opened that day; "listed" means it comes from directories and was not opened. Counts are the vendors' own.

## 1. Help for the agent itself (install once, if the owner approves)

| Tool | What it adds |
|---|---|
| Motion AI Kit (`npx motion-ai`) | The Motion team's own skill plus an MCP with the current docs; the skill is MIT and needs no account. Paid tier adds example search, a performance audit and CSS spring generation. Checked |
| GSAP skills (`greensock/gsap-skills`) | Official skills for core tweens, timelines, ScrollTrigger, plugins, React and performance. Checked |
| Chrome's modern web guidance (`GoogleChrome/modern-web-guidance`) | Guides written for coding agents on platform features: view transitions, scroll-driven effects, entry and exit, physics-based easing (springs with `linear()`), each with fallbacks. Checked |
| Chrome DevTools MCP | Performance traces, screen recordings and reduced-motion emulation, so timing is measured rather than guessed (see `persona-testing`). It has no tool for the Animations panel: slow an animation down in code or in the panel by hand. Checked |

Why: models learned animation code from old forum answers. These give the current API at the moment it is needed.

## 2. Motion from shipped products (study how it moves, not how it looks)

| Source | Use it for |
|---|---|
| 60fps.design | Screen recordings of interactions from shipped mobile and web apps, with a motion glossary. Listed |
| Design Spells | The small details: micro-interactions, transitions, easter eggs. Listed |
| Ripplix | Large library of UI animations and micro-interactions by type. Listed (its coverage online is mostly its own promotion) |
| Codrops | Tutorials and demos for scroll, WebGL and page-transition effects, with source. Listed |
| GSAP Showcase | Awarded sites: ideas for cinematic pages, rarely for apps. Listed |

Flow recordings and site galleries that are not motion-specific (Mobbin, Page Flows, Godly, Awwwards) are listed once, in `anti-slop-ui/references.md`.

How to use them: find two or three recordings of the exact interaction you are building (a drawer, a pull to refresh, a list reorder), step through them frame by frame, and write down what moves first, how long it takes and how it ends. That note, not the video, goes to the builder.

## 3. Tools (the order to try them is in section 7 of the skill)

| Tool | Best at |
|---|---|
| CSS transitions, `@starting-style`, `linear()` | Everything small and frequent |
| View Transition API | Morphing between two states or pages |
| Scroll-driven animations | Scroll-linked effects with no JavaScript |
| Motion | Layout animation, gestures, springs in React, Vue or plain JS |
| GSAP + ScrollTrigger, SplitText, Flip | Sequenced timelines, pinning, scrubbing, text |
| Lenis | Smoothed scrolling on showcase sites (trade-offs in `cinematic-scroll.md`) |
| React Three Fiber, drei, Theatre.js | 3D scenes and keyframed camera moves |
| Rive | Interactive assets with a state machine driven by app inputs |
| LottieFiles | Playback of pre-made vector animations |
| Spline, Unicorn Studio | Designer-made 3D scenes and WebGL effects, embedded |
| Jitter, Framer, ProtoPie | Prototyping motion before coding it |

## 4. Platform guidelines worth reading once
- Material 3 motion, including the Expressive motion-physics tokens (Android, Compose).
- Apple's Human Interface Guidelines on motion, and the WWDC talk on fluid interfaces (interruptible, velocity-preserving gestures).
- WCAG 2.2 on motion: pause, stop, hide; three flashes; animation from interactions (see `accessibility`).
