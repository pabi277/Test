# Motion Lab — Animation Showcase

A single-page, phone-first animation showcase built strictly with vanilla HTML, CSS, and JavaScript. Zero frameworks, zero build steps, zero external requests, and zero app functionality — JavaScript exists only to orchestrate visual motion.

## Run Locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser. Works fully offline.

## Files

- `index.html` — Semantic markup for sections A–K with a `<noscript>` reveal fallback.
- `css/main.css` — Motion Contract header, `:root` design tokens (with exact WCAG AA contrast ratios), 18 numbered pattern sections, responsive layout, and final `@media (prefers-reduced-motion: reduce)` block.
- `js/main.js` — Single IIFE animation orchestrator using `requestAnimationFrame` + passive scroll listeners and `IntersectionObserver` (unobserving after reveal).

## Pattern Reference (18 Patterns)

| # | Pattern Name | CSS Section | JS Hook | How to Copy Into Another Project |
|---|---|---|---|---|
| 01 | Preloader | `PATTERN 01 — PRELOADER` | `initPreloader()` / `#preloader` | Copy `#preloader` markup, `.preloader*` CSS, and `initPreloader()`. Fires `body.is-ready` after ~1.2s and removes itself. |
| 02 | Scroll Progress Bar | `PATTERN 02 — SCROLL PROGRESS BAR` | `initScrollEffects()` / `#scrollProgressBar` | Copy `.scroll-progress` HTML/CSS and the `scaleX` calculation inside `initScrollEffects()`. |
| 03 | Floating Orbs + Scroll Parallax | `PATTERN 03 — FLOATING ORBS + SCROLL PARALLAX` | `initScrollEffects()` / `.orb[data-depth]` | Copy `.orb-layer` markup, `.orb*` CSS keyframes, and the `--orb-y` update inside `initScrollEffects()`. |
| 04 | Masked Line Title Reveal | `PATTERN 04 — MASKED LINE TITLE REVEAL` | `body.is-ready` (triggered by `initPreloader()`) | Wrap each line in `.hero-line > .hero-line-inner`, copy `.hero-line*` CSS, and toggle `body.is-ready`. |
| 05 | Typewriter + Caret Blink | `PATTERN 05 — TYPEWRITER SUBTITLE + CARET BLINK` | `initTypewriter()` / `#typewriterText` | Copy `.hero-subtitle` / `.caret` HTML+CSS and `initTypewriter()`, then edit the `phrases` array. |
| 06 | Shine Sweep | `PATTERN 06 — SHINE SWEEP` | Pure CSS | Copy `.btn-shine::after` and `@keyframes shineSweep`; add `.btn-shine` to any `overflow: hidden` button. |
| 07 | Click Ripple | `PATTERN 07 — CLICK RIPPLE` | `initRipples()` / `[data-ripple]` | Add `data-ripple` to any `position: relative; overflow: hidden` button and copy `.ripple-circle` CSS + `initRipples()`. |
| 08 | Scroll Hint Bounce | `PATTERN 08 — SCROLL HINT BOUNCE` | Pure CSS | Copy `.scroll-hint` markup and `.scroll-mouse` / `.scroll-wheel` CSS keyframes. |
| 09 | Counter Ease-Out | `PATTERN 09 — COUNTER EASE-OUT` | `initCounters()` / `.counter[data-target]` | Add `.counter` with `data-target` and `data-suffix` attributes, then include `initCounters()`. |
| 10 | Scroll-Reveal Fade-Up + Capped Stagger | `PATTERN 10 — SCROLL-REVEAL FADE-UP + CAPPED STAGGER` | `initReveals()` / `.reveal` | Add `.reveal` and `style="--stagger-i: N"` to elements; copy `.reveal*` CSS, `<noscript>` fallback, and `initReveals()`. |
| 11 | Hover Lift + Tactile Press | `PATTERN 11 — HOVER LIFT + TACTILE PRESS` | `.is-settled` toggled by `initReveals()` | Copy `.feature-card` / `.btn-lift` hover & `:active` CSS rules (gated by `@media (hover: hover)` for lift). |
| 12 | Infinite Marquee Ticker | `PATTERN 12 — INFINITE MARQUEE TICKER` | Pure CSS | Duplicate `.marquee-group` exactly twice inside `.marquee-track` and copy the `PATTERN 12` CSS. |
| 13 | Spring Accordion | `PATTERN 13 — SPRING ACCORDION` | `initAccordion()` / `#accordion` | Copy `#accordion` HTML, `.accordion*` CSS (`grid-template-rows: 0fr -> 1fr`), and `initAccordion()`. |
| 14 | Bottom Sheet | `PATTERN 14 — BOTTOM SHEET` | `initBottomSheet()` / `#bottomSheet`, `#sheetBackdrop` | Copy `#sheetBackdrop`, `#bottomSheet`, their CSS, and `initBottomSheet()` wired to your trigger button. |
| 15 | Toast Pill | `PATTERN 15 — TOAST PILL` | `initToast()` / `#toast` | Copy `#toast` HTML, `.toast*` CSS, and `initToast()`; auto-dismisses after `2400ms`. |
| 16 | Skeleton Shimmer | `PATTERN 16 — SKELETON SHIMMER` | Pure CSS | Add `.shimmer` to any placeholder block with `overflow: hidden` and copy `.shimmer::after` + `@keyframes shimmerSlide`. |
| 17 | Fixed Bottom Nav + Sliding Indicator | `PATTERN 17 — FIXED BOTTOM NAV + SLIDING INDICATOR` | `initBottomNav()` / `#bottomNav`, `#navIndicator` | Copy `#bottomNav` HTML, `PATTERN 17` CSS, and `initBottomNav()`. Tag target sections with `data-nav-section`. |
| 18 | Cursor Glow (Desktop Only) | `PATTERN 18 — CURSOR GLOW` | `initCursorGlow()` / `#cursorGlow` | Copy `#cursorGlow` HTML, `PATTERN 18` CSS, and `initCursorGlow()`; active only for `(hover: hover) and (pointer: fine)`. |

## Motion Contract Summary

- Primary animated properties: `transform` and `opacity` only (plus `grid-template-rows` for the accordion, and `color` / `background-color` / `border-color` on small controls).
- Banned inside `transition:` and `@keyframes`: `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-radius`, `box-shadow`, and `background-position`.
- Single easing curve: `cubic-bezier(0.22, 1, 0.36, 1)` (with `linear` reserved strictly for the continuous marquee loop).
- Stagger cap: `min(index, 6) * 60ms` (max `360ms`).
- Full `@media (prefers-reduced-motion: reduce)` support and `<noscript>` fallback.
