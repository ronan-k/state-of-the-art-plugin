# Cinematic scroll: a page that tells its story as you scroll

Companion to `ui-motion`. Read it when the request is a landing page, launch page or showcase that should feel "cinematic", "like a film", "Apple-style" or "award-site": pinned scenes, scrubbed sequences, text reveals, parallax, 3D.

This is the one place where long, visible motion is the purpose (section 2 of the skill: explaining). It fits pages seen **rarely**. Never apply it to an app screen, a dashboard, documentation or anything a user returns to daily.

Status: reported, not yet proven in one of the owner's projects.

## 1. Write the scroll script before any code
Agents fail here by animating everything a little. A film has few shots.
- List **3 to 6 beats**. For each: what the visitor should understand, the one thing that moves, how it leaves. One idea per beat.
- Give each beat a length in viewport heights. A pinned beat longer than about 2 viewports feels like the page is stuck.
- Decide per beat whether motion is **scrubbed** (tied to scroll position: the visitor is the playhead; use for transformations they should control) or **triggered** (plays once at its own speed when it enters; use for reveals and text).
- The page must read **with motion off**: write the static version of each beat in the same table. That is also your reduced-motion and no-JavaScript page.
- Get the script approved, or in first-prompt mode put it at the top of your reply.

## 2. Choose the stack by what the beats need
| Need | Use |
|---|---|
| Reveal on entry, parallax, progress bar, simple scrubbing | Native scroll-driven animations (`animation-timeline: view()` / `scroll()`), inside `@supports`, off the main thread. An animation that should **play once** when a section arrives is a different feature (scroll-triggered animations), Chromium-only in December 2026: use an IntersectionObserver or GSAP for that |
| Pinned scenes, several elements on one scrubbed timeline, snapping between beats, split-text reveals | GSAP with ScrollTrigger (and SplitText): one timeline per beat |
| Scenes with depth, a product turning, particles | three.js through React Three Fiber, scroll progress as the only input to the scene; Theatre.js if a camera path needs keyframing by hand |
| A designer-made scene or effect | Spline (3D) or Unicorn Studio (WebGL effects) embeds, loaded lazily |
| Inertia on the scroll itself | Lenis, only if the brand calls for it (see below) |

Smooth-scroll libraries change how the wheel feels for everyone. Lenis moves the native scroll position, so sticky positioning keeps working, and it respects the reduced-motion preference by default. It still costs: anchor links need its `anchors` option, CSS scroll snap is not supported (it has its own snap module), nested scrollers need care, and native touch scrolling is better left alone on phones. Test your scroll-driven CSS with it rather than assuming. Default to native scroll; add it for an editorial or showcase site, never for an app.

## 3. Rules that keep it from feeling cheap
- **One moving lead per beat.** Everything else holds still or follows with a short delay.
- **Never hijack the scroll**: no blocked wheel, no forced full-page jumps, no horizontal section that traps the visitor. Scroll distance in equals page distance out, except inside a pinned beat.
- **Scrubbed motion uses linear easing** on the timeline (the visitor's hand is the easing); triggered motion follows the easing and duration rules of the skill, and may run longer because it is seen once (start around 400 to 900 ms and tune by eye).
- **Text reveals by line or word**, not by letter, except for one headline. Text must be readable before the visitor scrolls past it.
- **The first screen is complete without scrolling** and shows that there is more below.
- **Real content** in every beat: product, numbers, interface. Abstract shapes moving are the scroll version of the three-card layout.

## 4. Performance and access (measure, don't assume)
- Animate `transform` and `opacity` only; pinned beats must not change layout height while pinned.
- Budget: the largest element paints within 2.5 s on a mid-range phone; no long tasks while scrolling; video and 3D load after the first screen and pause off-screen.
- 3D: cap the pixel ratio, show a still image until the scene is ready, and fall back to that image on weak devices.
- `prefers-reduced-motion`: serve the static script from step 1 (content visible, no pinning, no parallax, fades allowed).
- Phone first: many pinned scenes need a simpler, unpinned version under about 768 px. Decide it in the script.
- Keyboard and screen readers get the same content in DOM order; nothing is revealed only by scrolling with a wheel.

## 5. Check it like a film
1. Record the page being scrolled at a steady speed, at desktop and phone widths (the instruments are in `persona-testing`).
2. A fresh reviewer watches the recording without the script and writes what each beat said. Mismatch with the script means the beat is unclear: fix the beat, not the reviewer.
3. Scroll fast, scroll backwards, resize mid-page, reload in the middle: nothing may break, jump or stay pinned.
4. Run the review checklist of the skill on every triggered animation.

## Success criterion
The reviewer retells every beat from the recording alone, the page reads fully with reduced motion, scrolling stays smooth on a mid-range phone, and no beat traps or surprises the scroll.

## Out of scope
- The look of the page (type, color, layout, the 3D scene's appearance): `anti-slop-ui`.
- A rendered video of the same story: `ai-motion-design`.
