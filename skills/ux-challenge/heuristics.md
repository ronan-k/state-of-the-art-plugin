# UX Challenge — Heuristics Reference

Read this file before every audit. It contains operationalized checks for all 7 default frameworks. Apply only the frameworks relevant to the surface being audited (see routing table in SKILL.md).

The principles are restated in our own words; the names credit their authors (Jakob Nielsen, the Gestalt school, Paul Fitts, William Hick, George Miller, Bluma Zeigarnik, Dieter Rams). This file finds problems. The fix usually lives in a specialised skill of this library, named next to the check.

---

## 1. Jakob Nielsen's 10 Usability Heuristics

### H1: Visibility of System Status

People can always tell what the system is doing, because it answers each action quickly and visibly.

**Measurable checks:**
- Async actions have loading indicators (spinners, skeletons, progress bars)
- Response to user input within 100ms (visual acknowledgment) and 1000ms (result)
- Multi-step flows show where the user is (in a form, a step count only when the total is reliable: `forms-ux` decides)
- State changes are visually confirmed (save → "Saved", delete → item removed)
- File uploads show progress percentage

**Judgment checks:**
- Is the feedback proportional to the action? (minor action = subtle feedback)
- Does the user always know "what just happened" and "what can I do next"?

---

### H2: Match Between System and Real World

Words, concepts and order come from the user's world, not from the system's internals.

**Measurable checks:**
- Labels and button text use plain language (no internal jargon, no technical IDs)
- Icons have accessible labels matching their function
- Navigation terms match user mental models (not org chart)
- Date/time/number formatting matches user locale
- Error messages use human language, not error codes

**Judgment checks:**
- Would a first-time user understand every label without training?
- Does the information architecture match how users think about the domain?

---

### H3: User Control and Freedom

People end up where they didn't mean to go. They need an obvious, cheap way out and a way to take an action back.

**Measurable checks:**
- Undo available for destructive actions
- Cancel/close button on every modal and multi-step flow
- Back navigation works and preserves state
- No dead-end screens (always a path forward or back)
- Irreversible, costly actions (send, publish, permanent delete) ask for confirmation and name the consequence; reversible ones offer Undo instead (see `ui-states-feedback`)

**Judgment checks:**
- Does the user feel in control, or trapped?
- Can they explore without fear of breaking something?

---

### H4: Consistency and Standards

The same thing looks, reads and behaves the same everywhere, and follows what the platform has already taught people.

**Measurable checks:**
- Same action has same label everywhere (don't alternate "Delete"/"Remove"/"Trash")
- Button styles are consistent (primary = same color/size across pages)
- Layout patterns repeat (header, nav, content area in same positions)
- Interaction patterns are consistent (click behavior, hover states)
- Platform conventions respected (link = blue/underline, × = close)

**Judgment checks:**
- Could a user predict how a new page works based on previous pages?
- Does anything feel "off" compared to the rest of the interface?

---

### H5: Error Prevention

A design that makes the mistake impossible beats a well-worded error message.

**Measurable checks:**
- Errors prevented by offering choices where the set is known (datepicker, dropdown), never by rejecting keystrokes or paste in a text field (`forms-ux`)
- Validation happens at a moment that helps and is shown next to the field (timing rules: `forms-ux`)
- Destructive actions are either undoable or confirmed, and hard to trigger by accident
- Auto-save or draft state on long forms
- A control that can't be used says why (a disabled control with no explanation is a dead end; for submit buttons see `forms-ux`)

**Judgment checks:**
- Where could a user make a mistake? Has that been designed against?
- Are error-prone steps simplified or eliminated?

---

### H6: Recognition Rather Than Recall

Show the objects, actions and options, so people recognise what they need instead of remembering it.

**Measurable checks:**
- Navigation is visible (not hidden behind hamburger on desktop without reason)
- Recently used items surfaced (recent searches, recent files)
- Form fields have persistent labels (not just placeholder text that disappears)
- Breadcrumbs on pages >2 levels deep
- Options visible rather than requiring memorization of commands

**Judgment checks:**
- Does the user need to remember information from a previous screen?
- Is everything the user needs to make a decision visible in the current view?

---

### H7: Flexibility and Efficiency of Use

Offer faster paths for frequent users that newcomers never have to notice.

**Measurable checks:**
- Keyboard shortcuts available for frequent actions
- Search/filter on content-heavy pages
- Bulk actions for repetitive tasks
- Customizable views or preferences for power users
- Progressive disclosure (basic → advanced settings)

**Judgment checks:**
- Can a power user do their frequent tasks in fewer steps than a novice?
- Does the interface grow with the user's expertise?

---

### H8: Aesthetic and Minimalist Design

Every extra element competes with the ones that matter, so keep only what serves the task at hand.

**Measurable checks:**
- No decorative elements that compete with functional content
- Content-to-chrome ratio favors content
- Above-the-fold shows the primary action/information
- Whitespace used to create visual hierarchy (not just filled)
- No more than 2-3 competing visual focal points per viewport

**Judgment checks:**
- Does every element earn its place?
- What could be removed without losing function?

---

### H9: Help Users Recognize, Diagnose, and Recover from Errors

An error says in plain words what happened and what to do about it.

**Measurable checks:**
- Error messages state WHAT went wrong in plain language
- Error messages suggest HOW to fix it
- Errors are visually distinct (color + icon, not just text)
- Error state preserves user input (don't clear the form)
- Errors appear near the source (inline, not just top-of-page toast)

**Judgment checks:**
- Could a non-technical user understand and fix every error message?
- Does the error help, or just blame?

---

### H10: Help and Documentation

The best interface needs no manual. When help is needed, it is easy to find, tied to the task and short.

**Measurable checks:**
- Contextual help available (tooltips, info icons, inline hints)
- Searchable help/docs accessible from any state
- Onboarding exists for complex features (tooltips, walkthroughs, empty states)
- FAQ or common-problems section exists

**Judgment checks:**
- Can a new user complete core tasks without external help?
- Is documentation findable when needed, invisible when not?

---

## 2. Gestalt Principles of Visual Perception

### Proximity

Elements close together are perceived as a group.

**Measurable checks:**
- Related items have less spacing between them than unrelated items
- Form field + label spacing < spacing between field groups
- Card/section internal padding < external margin
- Related actions grouped together (e.g., edit + delete near same item)

**Judgment checks:**
- Does spatial grouping match logical grouping?
- Are any unrelated items confusingly close?

---

### Similarity

Elements that look alike are perceived as belonging together.

**Measurable checks:**
- Same-function elements share visual style (color, size, shape, font)
- Different-function elements are visually distinguished
- Interactive elements look interactive (buttons look clickable, links look tappable)
- Status indicators use consistent color coding throughout

**Judgment checks:**
- Could a user tell at a glance which elements are related by function?
- Are there elements that look similar but do different things?

---

### Continuity

The eye follows smooth paths and aligns elements along axes.

**Measurable checks:**
- Elements aligned to a grid (left edges, centers, or baselines align)
- Reading flow follows natural direction (left-to-right, top-to-bottom for LTR)
- Visual lines (borders, edges, alignment) guide the eye to key content
- No orphaned elements that break the flow

**Judgment checks:**
- Does the eye flow naturally through the content?
- Are there alignment breaks that disrupt scanning?

---

### Closure

The mind completes incomplete shapes and sees wholes.

**Measurable checks:**
- Containers (cards, sections, bordered regions) wrap related content
- Partial visual boundaries imply grouping (open cards, partial borders)
- Icons/logos are recognizable even when partially occluded or abstracted

**Judgment checks:**
- Do visual containers clearly communicate "these things belong together"?
- Are boundaries clear enough without being heavy?

---

### Figure-Ground

Important elements are perceived as foreground; context recedes to background.

**Measurable checks:**
- Primary content/actions have highest contrast against background
- Modals/overlays have clear depth separation (shadow, dimmed background)
- Text contrast ratio meets WCAG AA minimum (4.5:1 body, 3:1 large; full checks: `accessibility`)
- Foreground elements are visually distinct from decorative/background

**Judgment checks:**
- Is it immediately clear what's primary and what's secondary?
- Does anything background compete with foreground for attention?

---

### Common Fate

Elements that move or change together are perceived as grouped.

**Measurable checks:**
- Related elements animate together (expand, collapse, slide as a unit)
- Selection states affect the entire unit (hover on card highlights whole card)
- Scroll behavior groups related content (sticky headers, scroll areas)

**Judgment checks:**
- When something changes, does the user understand what's a unit?
- Are animation groupings consistent with logical groupings?

---

## 3. Fitts's Law

**Core principle:** Time to acquire a target = f(distance to target / size of target). Bigger and closer targets are faster to hit.

$T = a + b \cdot \log_2\left(\frac{2D}{W}\right)$

### Measurable checks:
- Targets at or above the minimum sizes in `accessibility` (Pointer and touch)
- Spacing between adjacent interactive elements ≥ 8px
- Primary CTA is the largest interactive element in its context
- Destructive actions are NOT the easiest to hit (smaller, further from flow)
- Frequently used actions are positioned where cursor/finger naturally rests
- Edge/corner targets leverage infinite depth (menus at screen edges)
- Mobile: primary actions within thumb reach zone

### Judgment checks:
- Are the most important actions the easiest to tap/click?
- Could a user accidentally hit a destructive action due to proximity/size?
- On mobile, can one-handed use reach all critical actions?

---

## 4. Hick's Law

**Core principle:** Decision time increases logarithmically with the number of choices.

$T = b \cdot \log_2(n + 1)$

### Measurable checks:
- Top-level navigation ≤ 7 items
- Dropdown/menu ≤ 7-10 items per level (or grouped with headers)
- Form: radio/checkbox groups ≤ 7 options (or split with progressive disclosure)
- Onboarding doesn't expose all features at once
- Complex tasks use wizard/stepper (one decision per step)
- Core tasks reachable in ≤ 3 clicks/taps from entry point

### Judgment checks:
- Does any screen present so many options it feels overwhelming?
- Are choices meaningfully distinct? (If too similar, user can't decide)
- Is progressive disclosure used to hide complexity until needed?

---

## 5. Miller's Law

**Core principle:** Working memory is small (the classic figure is 7 ± 2 chunks, later research says fewer). Group information into digestible units.

The numbers below are prompts to look for grouping, not pass/fail limits: a long list people can see and scan (a menu, a table) loads memory far less than something they must hold in their head. Report a count as a finding only when you can say what the user has to remember.

### Measurable checks:
- Lists of sibling items grouped into chunks of ≤ 5-7 (with headers/dividers)
- Long numbers chunked (phone: 123-456-7890, not 1234567890)
- Tab count ≤ 7 (or use overflow/scrolling)
- Form sections ≤ 7 fields each (use fieldsets/sections to chunk)
- Visible data groups per screen ≤ 9 distinct information clusters
- Tables with >7 columns offer column hiding or horizontal scroll

### Judgment checks:
- Can a user hold all the options/items in their head at once?
- Is information chunked in meaningful ways (not arbitrary)?
- Would a new user feel overwhelmed by the density of information?

---

## 6. Zeigarnik Effect

**Core principle:** Unfinished tasks stay on people's minds more than finished ones. Use it to help them finish what they came to do, never to pull them back for the product's sake.

### Measurable checks:
- Multi-step flows (>2 steps) show where the user is (same limit as above for forms)
- Long forms have save-as-draft or auto-save
- Onboarding uses completion meters ("3 of 5 steps done")
- Profile/account setup shows completeness percentage
- Notifications surface incomplete tasks (X items need attention)
- Streaks or consecutive-action tracking only where the user chose the habit as their own goal

### Judgment checks:
- Is the user's progress visible and motivating?
- Are incomplete states leveraged to encourage return/completion?
- Could a user abandon a long flow and resume later without data loss?
- Is artificial urgency used ethically (not dark pattern)?

---

## 7. Dieter Rams' 10 Principles of Good Design

### 1. Innovative
Does the design solve problems in new ways where existing patterns fall short?

### 2. Useful
Does every element serve the user's actual goals? Remove anything that doesn't.

**Check:** Count decorative-only elements. Flag unused features. Ask "what does this help the user DO?"

### 3. Aesthetic
Is there visual harmony — consistent spacing, coherent color palette, proper type scale?

**Check:** Design token compliance. Color palette coherence. Type scale consistency. Spacing rhythm.

### 4. Understandable
Is the interface self-explanatory? Can a user figure it out without instructions?

**Check:** All inputs labeled. CTAs have clear verb labels. Icons have text labels or tooltips.

### 5. Unobtrusive
Does the interface stay out of the way and let the user focus on their task?

**Check:** No autoplay media. No attention-hijacking animations. No interstitials blocking content. Minimal chrome.

### 6. Honest
Does the interface truthfully represent what it does? No dark patterns.

**Check:** No disguised ads. No fake urgency ("Only 2 left!" without truth). No misleading button labels. No hidden costs. Opt-outs as easy as opt-ins.

### 7. Long-lasting
Does the design use timeless patterns that won't feel dated quickly?

**Check:** Standard interaction patterns. Semantic HTML. No trend-dependent styling that will age poorly.

### 8. Thorough
Is attention to detail consistent? Are all states handled?

**Check:** Empty states designed. Error states designed. Loading states designed. Edge cases (long text, missing data) handled. (How to build them: `ui-states-feedback`.)

### 9. Environmentally-Friendly (Performance-Conscious)
Is the design respectful of resources — bandwidth, battery, attention, time?

**Check:** Page weight reasonable. Images optimized. No unnecessary network requests. Animations respect prefers-reduced-motion (motion rules: `ui-motion`).

### 10. As Little Design as Possible
Less, but better. Is everything essential?

**Check:** Content-to-chrome ratio. Could anything be removed without losing function? Feature count vs. usage frequency.

---

## Applying Frameworks Together

### Tension Detection

Some principles inherently conflict. When you detect a tension, surface it explicitly:

| Tension | Example |
|---------|---------|
| Fitts's (big targets) vs. Rams #10 (minimal) | CTA wants to be larger; minimalism wants less visual weight |
| Hick's (fewer choices) vs. Nielsen #7 (flexibility) | Reducing options simplifies; power users want more control |
| Miller's (chunk into groups) vs. Nielsen #8 (minimalism) | Grouping adds visual elements; minimalism wants fewer elements |
| Zeigarnik (show progress) vs. Rams #5 (unobtrusive) | Progress indicators demand attention; unobtrusiveness says recede |
| Gestalt similarity vs. Nielsen #4 (platform standards) | Internal consistency may conflict with platform conventions |

**When you find a tension:** Name both sides. State the tradeoff. Ask the user which principle should win in their context.

### Resolution Patterns

Common ways expert designers resolve tensions:
- **Context-switching:** Minimalism on entry; full controls revealed on interaction
- **Progressive disclosure:** Simple default; power features accessible but hidden
- **Responsive adaptation:** Different resolution per viewport/device
- **User-segment routing:** Novice mode vs. expert mode

---

## Evidence Standards

| Finding Type | Evidence Required |
|--------------|-------------------|
| Size/spacing measurement | Pixel values, element dimensions |
| Count-based (items, options) | Actual count cited |
| Missing feature | "No X found in [scope]" statement |
| Contrast/color | Ratio or visual observation |
| Consistency violation | "X uses A; Y uses B" comparison |
| Judgment (aesthetics, feel) | Principled reasoning — labeled as "judgment" |

---

## Output Template (Structured Findings Mode)

```
### [Severity]: [One-line finding title]

**Framework:** [Principle name and number]
**Evidence:** [What was observed — measurement, screenshot reference, or reasoned judgment]
**Impact:** [What a user will experience — written as prediction]
**Fix:** [Concrete, actionable recommendation]
```

Example:
```
### Major: Navigation presents 14 ungrouped options

**Framework:** Hick's Law + Miller's Law
**Evidence:** Top nav bar contains 14 sibling links with no grouping or hierarchy
**Impact:** Users will experience decision paralysis and take longer to find what they need
**Fix:** Group into 4-5 categories with dropdown sub-navigation, or prioritize top 5-7 items and move rest to secondary nav
```
