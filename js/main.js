/* ═══════════════════════════════════════════════════════════════
   MOTION LAB — js/main.js
   Single IIFE · no globals · zero functionality.
   This file only ORCHESTRATES animations: class toggles, rAF loops,
   IntersectionObservers and transient visual elements (ripples).
   Every block is labeled with the PATTERN it serves so it can be
   lifted straight out of this file.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── shared helpers ─────────────────────────────────────────── */
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  function isReduced() { return reduceMQ.matches; }

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  /* Site easing as a JS function — cubic-bezier(0.22, 1, 0.36, 1).
     Binary-search solver so counters use the ONE site easing. */
  function cubicBezier(x1, y1, x2, y2) {
    function bx(t) {
      var u = 1 - t;
      return 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    }
    function by(t) {
      var u = 1 - t;
      return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
    }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x, i, v;
      for (i = 0; i < 24; i++) {
        v = bx(t);
        if (v < x) { lo = t; } else { hi = t; }
        t = (lo + hi) / 2;
      }
      return by(t);
    };
  }

  /* ═══ PATTERN 01 — PRELOADER (§7A) ═══════════════════════════
     Purely timed: fake progress runs in CSS (~1.2s), then the overlay
     fades + translates up and removes itself from the DOM.
     Also flips body.is-ready, which triggers PATTERN 04/05 entrances. */
  function initPreloader(onReady) {
    var preloader = $('#preloader');
    var hold = isReduced() ? 60 : 1350;          // ~1.2s fill + a beat
    if (!preloader) { onReady(); return; }
    setTimeout(function () {
      onReady();                                  // hero starts entering…
      preloader.classList.add('is-done');          // …as overlay leaves
      setTimeout(function () {
        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      }, isReduced() ? 40 : 360);                 // matches --dur-enter
    }, hold);
  }

  /* ═══ PATTERN 04 + 05 — HERO ENTRANCE TRIGGER (§7C) ══════════
     body.is-ready unlocks the line-mask slide (PATTERN 04) and the
     hero-anim fade-ups; then the typewriter starts cycling. */
  var typTimer = null;
  function startTypewriter() {
    var tw = $('#typewriter');
    if (!tw) return;
    var phrases = (tw.getAttribute('data-phrases') || '')
      .split('|').filter(Boolean);
    // Reduced motion: leave the authored first phrase, no loop at all.
    if (phrases.length < 2 || isReduced()) return;

    var pi = 0, ci = 0, deleting = false;
    tw.textContent = '';
    (function tick() {
      var phrase = phrases[pi];
      if (!deleting) {
        ci += 1;
        tw.textContent = phrase.slice(0, ci);
        if (ci >= phrase.length) {
          deleting = true;
          typTimer = setTimeout(tick, 1500);      // hold full phrase
        } else {
          typTimer = setTimeout(tick, 42 + (ci % 3) * 12); // mild cadence
        }
      } else {
        ci -= 1;
        tw.textContent = phrase.slice(0, ci);
        if (ci <= 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;         // next phrase
          typTimer = setTimeout(tick, 320);
        } else {
          typTimer = setTimeout(tick, 22);
        }
      }
    })();
  }
  function revealHero() {
    document.body.classList.add('is-ready');
    startTypewriter();
  }

  /* ═══ PATTERN 02 + 03 — SCROLL PROGRESS & ORB PARALLAX (§7B/C) ═
     One rAF loop shared by both; the scroll listener is passive.
     Progress = scaleX(0→1) (layout-safe), orbs translate by
     scrollY × their data-depth (translate only, different speeds). */
  function initScrollFx() {
    var progress = $('#scroll-progress');
    var orbs = $$('.orb[data-depth]');
    var queued = false;

    function frame() {
      queued = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (progress) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = 'scaleX(' + p + ')';
      }

      if (!isReduced()) {
        for (var i = 0; i < orbs.length; i++) {
          var depth = parseFloat(orbs[i].getAttribute('data-depth')) || 0;
          orbs[i].style.transform =
            'translate3d(0,' + (y * depth).toFixed(2) + 'px,0)';
        }
      }
    }
    function requestFrame() {
      if (!queued) { queued = true; requestAnimationFrame(frame); }
    }

    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame, { passive: true });
    frame();                                        // set initial state
  }

  /* ═══ PATTERN 07 — CLICK RIPPLE (§7C/§7G) ════════════════════
     Delegated pointerdown: spawn a span at the exact touch point,
     animate scale+opacity via CSS, remove it on animationend.
     Position is written instantly — motion is transform/opacity only. */
  function initRipple() {
    document.addEventListener('pointerdown', function (e) {
      var target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      var host = target.closest('[data-ripple]');
      if (!host || isReduced()) return;

      var rect = host.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2;
      var dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.width = size + 'px';
      dot.style.height = size + 'px';
      dot.style.left = (e.clientX - rect.left - size / 2) + 'px';
      dot.style.top = (e.clientY - rect.top - size / 2) + 'px';
      host.appendChild(dot);
      dot.addEventListener('animationend', function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
      });
    }, { passive: true });
  }

  /* ═══ PATTERN 09 — COUNT-UP STATS (§7D) ══════════════════════
     Numbers begin at 0 (only when motion is allowed), count to
     data-count with the site easing over 1.2s on first view, then
     the observer unobserves. Reduced motion → final value, no run. */
  function initCounters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if (isReduced() || target === 0) {
        el.textContent = target + suffix;
        return;
      }
      var ease = cubicBezier(0.22, 1, 0.36, 1);
      var dur = 1200, start = null;
      function step(now) {
        if (start === null) start = now;
        var t = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(ease(t) * target) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (isReduced() || !('IntersectionObserver' in window)) {
      nums.forEach(run);                            // instant final numbers
      return;
    }
    // Start from 0 so the count is visible when scrolled into view.
    nums.forEach(function (el) {
      el.textContent = '0' + (el.getAttribute('data-suffix') || '');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ═══ PATTERN 10 — SCROLL REVEAL FADE-UP (§7E/§7I) ═══════════
     Adds .is-visible once, then unobserves — entrance runs exactly
     once per element, staggered by CSS via --i. */
  function initReveals() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);                  // one-shot per element
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ═══ PATTERN 13 — SPRING ACCORDION (§7H) ════════════════════
     One item open at a time; CSS animates grid-template-rows 0fr→1fr
     and rotates the chevron 180°. JS only toggles classes/ARIA. */
  function initAccordion() {
    $$('.acc__head').forEach(function (head) {
      head.addEventListener('click', function () {
        var item = head.closest ? head.closest('.acc__item') : null;
        if (!item) return;
        var wasOpen = item.classList.contains('is-open');
        $$('.acc__item.is-open', item.parentNode).forEach(function (open) {
          open.classList.remove('is-open');
          var h = $('.acc__head', open);
          if (h) h.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          head.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ═══ PATTERN 14 — BOTTOM SHEET (§7H) ════════════════════════
     Class toggle only: panel translateY(100%→0), backdrop fades.
     Closes via backdrop tap, ✕, "Got it", or Escape. */
  function initSheet() {
    var sheet = $('#sheet');
    var backdrop = $('#sheet-backdrop');
    if (!sheet || !backdrop) return;

    function open() {
      sheet.classList.add('is-open');
      backdrop.classList.add('is-open');
      sheet.setAttribute('aria-hidden', 'false');
    }
    function close() {
      sheet.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      sheet.setAttribute('aria-hidden', 'true');
    }

    $$('[data-sheet-open]').forEach(function (b) {
      b.addEventListener('click', open);
    });
    $$('[data-sheet-close]').forEach(function (b) {
      b.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) close();
    });
  }

  /* ═══ PATTERN 15 — TOAST (§7H) ═══════════════════════════════
     Pop-in via class (translate + scale + opacity), auto-dismiss
     after 2.4s. Re-triggering restarts both animation and timer. */
  function initToast() {
    var toast = $('#toast');
    if (!toast) return;
    var timer = null;
    $$('[data-toast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toast.classList.remove('is-on');
        void toast.offsetWidth;                    // restart the entrance
        toast.classList.add('is-on');
        clearTimeout(timer);
        timer = setTimeout(function () {
          toast.classList.remove('is-on');
        }, 2400);
      });
    });
  }

  /* ═══ PATTERN 17 — BOTTOM NAV: INDICATOR, SCROLL-SPY (§7J) ═══
     Indicator WIDTH is written instantly (no width transition);
     POSITION moves through transform: translateX (CSS transition).
     Taps smooth-scroll via native anchors; scroll-spy (IO with a
     mid-viewport band) keeps the active item in sync. */
  function initNav() {
    var nav = $('#bottom-nav');
    var indicator = $('#nav-indicator');
    var items = $$('[data-nav-item]');
    if (!nav || !indicator || !items.length) return;
    var activeId = '';

    function moveIndicator(item) {
      var label = $('.nav-item__label', item);
      if (!label) return;
      var nr = nav.getBoundingClientRect();
      var lr = label.getBoundingClientRect();
      if (!lr.width) return;
      indicator.style.width = lr.width + 'px';      // instant snap
      indicator.style.transform =
        'translateX(' + (lr.left - nr.left) + 'px)'; // the moving part
    }

    function setActive(id) {
      if (!id) return;
      activeId = id;
      items.forEach(function (item) {
        var on = item.getAttribute('href') === '#' + id;
        item.classList.toggle('is-active', on);
        if (on) moveIndicator(item);
      });
    }

    // Tap: sync immediately, then let the native anchor smooth-scroll.
    items.forEach(function (item) {
      item.addEventListener('click', function () {
        var id = (item.getAttribute('href') || '').replace('#', '');
        if (id) setActive(id);
      });
    });

    // Scroll-spy: whichever section crosses the middle band wins.
    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) setActive(en.target.id);
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      ['home', 'cards', 'buttons', 'fun'].forEach(function (id) {
        var section = document.getElementById(id);
        if (section) spy.observe(section);
      });
    }

    setActive('home');
    // Re-measure once layout (and emoji metrics) have settled, and on resize.
    var measure = function () {
      var on = $('.nav-item.is-active', nav);
      if (on) moveIndicator(on);
    };
    requestAnimationFrame(measure);
    window.addEventListener('load', measure);
    window.addEventListener('resize', measure, { passive: true });
  }

  /* ═══ PATTERN 18 — CURSOR GLOW, desktop only (§7K) ═══════════
     Radial circle chases the pointer with lerp easing inside a rAF
     loop. Enabled only when (hover:hover) and (pointer:fine) match
     and reduced-motion is off — never on touch devices. */
  function initCursorGlow() {
    var glow = $('#cursor-glow');
    if (!glow) return;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches || isReduced()) return;

    var mx = -400, my = -400, gx = -400, gy = -400;
    var running = false, started = false;

    function frame() {
      gx += (mx - gx) * 0.14;                       // lerp easing
      gy += (my - gy) * 0.14;
      glow.style.transform =
        'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
      if (Math.abs(mx - gx) > 0.1 || Math.abs(my - gy) > 0.1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }
    document.addEventListener('pointermove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (!started) { started = true; gx = mx; gy = my; glow.classList.add('is-on'); }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }, { passive: true });
  }

  /* ── boot ───────────────────────────────────────────────────── */
  function init() {
    initPreloader(revealHero);   // PATTERN 01 → unlocks 04/05
    initScrollFx();              // PATTERN 02 + 03
    initRipple();                // PATTERN 07
    initCounters();              // PATTERN 09
    initReveals();               // PATTERN 10
    initAccordion();             // PATTERN 13
    initSheet();                 // PATTERN 14
    initToast();                 // PATTERN 15
    initNav();                   // PATTERN 17
    initCursorGlow();            // PATTERN 18
    // Boot marker: lets the inline safety net in index.html know it can
    // skip its force-reveal fallback (and must run if this file dies).
    document.documentElement.classList.add('ml-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
