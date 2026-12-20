# Motion Lab — Animation Showcase

A phone-first, single-page animation showcase. **18 patterns, zero dependencies, zero build step.**
Every effect animates only `transform` and `opacity` (plus small-element color props), governed by the
**Motion Contract** documented at the top of `css/main.css`.

## Run it

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

No install, no build, no network — the page loads fully offline from three files:

| File | Role |
| --- | --- |
| `index.html` | Semantic sections, all static content, `<noscript>` fallback |
| `css/main.css` | Design tokens + Motion Contract + 18 numbered pattern blocks |
| `js/main.js` | One IIFE that only orchestrates animations (no globals, no functionality) |

## Design system (all in `:root`)

- **Surfaces** deep navy-black (`--bg #0A0A14`, `--surface #12121F`), primary accent violet `#6C63FF`, warm accent `#FFB454`.
- **Contrast** every text token states its WCAG ratio in a comment; all pairs are ≥ 4.5:1 (AA), most are AAA.
- **Spacing** `--sp-1…5` = 4 / 8 / 12 / 16 / 24 px. **Radii** cards are 14px (strictly 12–16).
- **Easing** ONE easing everywhere: `--ease: cubic-bezier(0.22, 1, 0.36, 1)`.
  Sole exception: the marquee loop runs `linear` (mandated by spec §7F so the seam stays invisible).
- **Durations** 150–300 ms interactions, ≤ 320 ms entrances.

## Pattern table — copy-out reference

| # | Pattern | CSS section | JS hook (`js/main.js`) | How to copy into another project |
| --- | --- | --- | --- |---|
| 01 | Preloader fade-out | `PATTERN 01` | `initPreloader()` | Add the `.preloader` markup, copy the block, call `initPreloader(onReady)`. Fake progress is pure CSS (`preloader-fill`); JS only adds `.is-done` and removes the node. |
| 02 | Scroll progress bar | `PATTERN 02` | `initScrollFx()` | Copy the `.scroll-progress` div + CSS. JS writes `scaleX(scrollProgress)` inside a rAF-throttled, passive scroll listener. |
| 03 | Orb parallax | `PATTERN 03` | `initScrollFx()` | Three `.orb` spans with `data-depth`. CSS owns the ambient drift (`::before`), JS writes `translateY(scrollY × depth)` on the parent — they never fight. |
| 04 | Line-mask title reveal | `PATTERN 04` | `initPreloader()` → `revealHero()` | Wrap each title line in `.line > .line__inner` with `overflow: hidden`. Hidden state is gated on `html.js`; `body.is-ready` unlocks the 90 ms-staggered slide. |
| 05 | Typewriter + caret blink | `PATTERN 05` | `startTypewriter()` | Put phrases in `data-phrases` (`|`-separated) with phrase 1 as inner text (no-JS fallback). JS types/deletes; caret is an opacity keyframe. Reduced motion = authored phrase, no loop. |
| 06 | Button shine sweep | `PATTERN 06` | *(none — CSS only)* | Add `.btn--shine` to any `overflow: hidden` button. The `::after` band translates across every 4.5 s and parks off-screen between sweeps. |
| 07 | Click ripple | `PATTERN 07` | `initRipple()` | Mark any host with `data-ripple` (and `position: relative; overflow: hidden`). Delegated `pointerdown` spawns a span at the touch point; it self-destructs on `animationend`. |
| 08 | Scroll-hint bounce | `PATTERN 08` | *(none — CSS only)* | Copy the `.scroll-hint` markup + block. Two subtle loops: outline bounce, wheel-dot slide+fade. |
| 09 | Count-up stats | `PATTERN 09` | `initCounters()` | Give any element `data-count="18"` (+ optional `data-suffix`). JS resets to 0, counts with the site easing over 1.2 s on first view, unobserves. HTML ships the final value for no-JS/reduced-motion. |
| 10 | Scroll reveal fade-up | `PATTERN 10` | `initReveals()` | Add class `.reveal` (+ optional `style="--i:2"` for stagger, capped at `min(i,6)×60ms`). IO adds `.is-visible` once, then unobserves. Put it on an *inner* wrapper if the outer element also has hover/press transforms. |
| 11 | Card hover lift | `PATTERN 11` | *(none — CSS only)* | `.card` with `@media (hover: hover)` `translateY(-4px)` + instant shadow-token swap (shadows never transition); `:active` gives `scale(0.95)` on touch. |
| 12 | Marquee ticker | `PATTERN 12` | *(none — CSS only)* | Duplicate the track content **exactly twice**, animate `translateX(0 → -50%)` linear. Edge fades via `mask-image`. |
| 13 | Spring accordion | `PATTERN 13` | `initAccordion()` | Panel is `display: grid; grid-template-rows: 0fr` → `1fr` when `.is-open` (height never animated). Inner wrapper needs `overflow: hidden; min-height: 0`. JS toggles one item at a time + `aria-expanded`. |
| 14 | Bottom sheet | `PATTERN 14` | `initSheet()` | Fixed panel with `translateY(100% → 0)` + backdrop opacity fade. `visibility` flips with a delayed step so the closed sheet can't be focused. JS: class toggle only. |
| 15 | Toast | `PATTERN 15` | `initToast()` | Fixed pill, `translate + scale + opacity` pop-in, auto-removed after 2.4 s. Re-trigger restarts animation + timer via forced reflow. |
| 16 | Skeleton shimmer | `PATTERN 16` | *(none — CSS only)* | `overflow: hidden` box + gradient `::after` translating `-100% → 100%`. Never animate `background-position`. |
| 17 | Bottom-nav indicator | `PATTERN 17` | `initNav()` | Glass bar + one `.nav__indicator`. JS writes `width` **instantly** (no width transition) and moves `translateX` (the only transition). Scroll-spy = IO over a mid-viewport band; taps use native anchors + `scroll-behavior: smooth`. |
| 18 | Cursor glow (desktop) | `PATTERN 18` | `initCursorGlow()` | Radial-gradient circle, lerp chase in a rAF loop. Initialized only when `(hover: hover) and (pointer: fine)` matches and reduced-motion is off; CSS also `display: none`s it on coarse pointers. |

## Quality gates

1. `node --check js/main.js` — passes.
2. Zero console errors on load / interaction (jsdom smoke-tested; no network, no APIs).
3. No horizontal scroll at 360 / 390 / 430 px — verified by construction: `overflow-x: hidden`, `minmax(0, 1fr)` grids, `min(100% − 32px, …)` containers, `overflow: hidden` on hero and marquee.
4. `prefers-reduced-motion: reduce` block at the **end** of `main.css`: 1 ms durations, 1 iteration, reveals forced visible, press/hover transforms disabled, `scroll-behavior: auto`.
5. `<noscript>` fallback forces `.reveal` visible; hidden entrance states only exist under `html.js`.
6. Motion Contract grep: no `width/height/top/left/right/bottom/margin/padding/border-radius` inside any `@keyframes` or `transition:` list; no `box-shadow` in any transition list.
7. Full interaction pass: preloader dismisses, hero lines slide, typewriter cycles, counters run, marquee loops, accordion/sheet/toast work, nav indicator slides, ripple spawns at the touch point.

## Deliberately NOT built

- **No app functionality** — no forms, storage, network, routing, service worker, manifest, or page-to-page navigation (only same-page anchor scrolling, which the nav requires).
- **No frameworks / npm / CDN / external fonts or images** — system font stack, emoji + inline SVG icons only.
- **No real progress tracking** — the preloader line is a timed fake by design (§7A).
- **No shadow transitions** — the contract bans them; lift states swap shadow tokens instantly instead.
