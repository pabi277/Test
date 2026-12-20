/* ==========================================================================
   Motion Lab — Animation Orchestrator
   Single IIFE, zero globals, zero network/storage/app logic.
   JS ONLY orchestrates CSS classes, rAF loops, IntersectionObserver,
   and transient visual elements.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const supportsIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------------
     PATTERN 01 — Preloader (overlay + fake ~1.2s progress bar, self-removes)
     Also triggers PATTERN 04 (hero masked line reveal) via body.is-ready.
     ------------------------------------------------------------------------ */
  const initPreloader = () => {
    const preloader = document.getElementById('preloader');

    const markReady = () => {
      document.body.classList.add('is-ready');
    };

    if (!preloader || prefersReduced) {
      if (preloader) preloader.remove();
      markReady();
      return;
    }

    const PROGRESS_MS = 1200;
    window.setTimeout(() => {
      preloader.classList.add('is-done');
      markReady();

      const cleanup = () => {
        if (preloader.parentNode) preloader.remove();
      };

      preloader.addEventListener('transitionend', cleanup, { once: true });
      window.setTimeout(cleanup, 480);
    }, PROGRESS_MS);
  };

  /* ------------------------------------------------------------------------
     PATTERN 02 — Scroll Progress Bar (scaleX 0 -> 1)
     PATTERN 03 — Hero Orb Scroll Parallax (translate3d via --orb-y)
     Both share one passive scroll listener throttled by requestAnimationFrame.
     ------------------------------------------------------------------------ */
  const initScrollEffects = () => {
    const progressBar = document.getElementById('scrollProgressBar');
    const orbs = prefersReduced ? [] : Array.from(document.querySelectorAll('.orb[data-depth]'));

    if (!progressBar && orbs.length === 0) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (orbs.length > 0 && scrollY < window.innerHeight * 1.6) {
        for (let i = 0; i < orbs.length; i += 1) {
          const depth = parseFloat(orbs[i].dataset.depth || '0');
          const offset = (scrollY * depth).toFixed(2);
          orbs[i].style.setProperty('--orb-y', `${offset}px`);
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  };

  /* ------------------------------------------------------------------------
     PATTERN 05 — Typewriter Subtitle (3 phrases, opacity blinking caret)
     Under reduced motion: first phrase is shown immediately with no loop.
     ------------------------------------------------------------------------ */
  const initTypewriter = () => {
    const target = document.getElementById('typewriterText');
    if (!target) return;

    const phrases = [
      '60fps transform-only keyframes',
      'One easing curve everywhere',
      'Zero dependencies, offline ready'
    ];

    target.textContent = phrases[0];
    if (prefersReduced) return;

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let deleting = true;

    const tick = () => {
      const current = phrases[phraseIndex];

      if (deleting) {
        charIndex -= 1;
        target.textContent = current.slice(0, charIndex);

        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(tick, 280);
          return;
        }
        window.setTimeout(tick, 32);
      } else {
        charIndex += 1;
        target.textContent = current.slice(0, charIndex);

        if (charIndex === current.length) {
          deleting = true;
          window.setTimeout(tick, 1800);
          return;
        }
        window.setTimeout(tick, 54);
      }
    };

    window.setTimeout(tick, 2600);
  };

  /* ------------------------------------------------------------------------
     PATTERN 07 — Click Ripple (transient span at pointer coordinates)
     ------------------------------------------------------------------------ */
  const initRipples = () => {
    if (prefersReduced) return;

    const rippleButtons = document.querySelectorAll('[data-ripple]');
    rippleButtons.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const rect = btn.getBoundingClientRect();
        const isKeyboard = event.clientX === 0 && event.clientY === 0;
        const x = isKeyboard ? rect.width / 2 : event.clientX - rect.left;
        const y = isKeyboard ? rect.height / 2 : event.clientY - rect.top;

        const circle = document.createElement('span');
        circle.className = 'ripple-circle';
        circle.style.left = `${x}px`;
        circle.style.top = `${y}px`;
        circle.setAttribute('aria-hidden', 'true');

        btn.appendChild(circle);

        const removeCircle = () => {
          if (circle.parentNode) circle.remove();
        };

        circle.addEventListener('animationend', removeCircle, { once: true });
        window.setTimeout(removeCircle, 700);
      });
    });
  };

  /* ------------------------------------------------------------------------
     PATTERN 09 — Counter Ease-Out (0 -> target, cubic ease-out ~1.2s)
     ------------------------------------------------------------------------ */
  const initCounters = () => {
    const counters = Array.from(document.querySelectorAll('.counter[data-target]'));
    if (counters.length === 0) return;

    const setFinal = (el) => {
      const target = el.dataset.target || '0';
      const suffix = el.dataset.suffix || '';
      el.textContent = `${target}${suffix}`;
    };

    if (prefersReduced || !supportsIO) {
      counters.forEach(setFinal);
      return;
    }

    const animateCounter = (el) => {
      const targetVal = parseFloat(el.dataset.target || '0');
      const suffix = el.dataset.suffix || '';

      if (targetVal === 0) {
        setFinal(el);
        return;
      }

      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(targetVal * eased)}${suffix}`;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setFinal(el);
        }
      };

      window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     PATTERN 10 — Scroll-Reveal Fade-Up + Capped Stagger
     PATTERN 11 — Marks .feature-card as .is-settled after entrance finishes
                  so hover/press runs without stagger delay.
     ------------------------------------------------------------------------ */
  const initReveals = () => {
    const reveals = Array.from(document.querySelectorAll('.reveal'));
    if (reveals.length === 0) return;

    const settleCard = (el) => {
      if (!el.classList.contains('feature-card')) return;
      const rawIndex = parseInt(getComputedStyle(el).getPropertyValue('--stagger-i'), 10);
      const index = Number.isFinite(rawIndex) ? Math.min(Math.max(rawIndex, 0), 6) : 0;
      const settleMs = index * 60 + 340;
      window.setTimeout(() => {
        el.classList.add('is-settled');
      }, settleMs);
    };

    if (prefersReduced || !supportsIO) {
      reveals.forEach((el) => {
        el.classList.add('is-visible');
        if (el.classList.contains('feature-card')) el.classList.add('is-settled');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-visible');
          settleCard(el);
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     PATTERN 13 — Spring Accordion (one item open at a time)
     ------------------------------------------------------------------------ */
  const initAccordion = () => {
    const container = document.getElementById('accordion');
    if (!container) return;

    const items = Array.from(container.querySelectorAll('.accordion-item'));
    items.forEach((item) => {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');

        items.forEach((other) => {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.accordion-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!wasOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     PATTERN 14 — Bottom Sheet (backdrop tap, close button, Escape)
     ------------------------------------------------------------------------ */
  const initBottomSheet = () => {
    const openBtn = document.getElementById('openSheetBtn');
    const closeBtn = document.getElementById('closeSheetBtn');
    const doneBtn = document.getElementById('sheetDoneBtn');
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById('bottomSheet');

    if (!openBtn || !backdrop || !sheet) return;

    let lastFocused = null;

    const setSheetState = (isOpen) => {
      sheet.classList.toggle('is-open', isOpen);
      backdrop.classList.toggle('is-open', isOpen);
      sheet.setAttribute('aria-hidden', String(!isOpen));
      backdrop.setAttribute('aria-hidden', String(!isOpen));

      if (isOpen) {
        lastFocused = document.activeElement;
        if (closeBtn) closeBtn.focus();
      } else if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    openBtn.addEventListener('click', () => setSheetState(true));
    backdrop.addEventListener('click', () => setSheetState(false));
    if (closeBtn) closeBtn.addEventListener('click', () => setSheetState(false));
    if (doneBtn) doneBtn.addEventListener('click', () => setSheetState(false));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sheet.classList.contains('is-open')) {
        setSheetState(false);
      }
    });
  };

  /* ------------------------------------------------------------------------
     PATTERN 15 — Toast Pill (auto-dismiss after ~2.4s)
     ------------------------------------------------------------------------ */
  const initToast = () => {
    const trigger = document.getElementById('showToastBtn');
    const toast = document.getElementById('toast');
    if (!trigger || !toast) return;

    let hideTimer = null;

    trigger.addEventListener('click', () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      toast.classList.add('is-visible');

      hideTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        hideTimer = null;
      }, 2400);
    });
  };

  /* ------------------------------------------------------------------------
     PATTERN 17 — Fixed Bottom Nav + Sliding Indicator + Scroll-Spy
     Indicator width snaps instantly (no CSS width transition);
     position moves via transform: translateX.
     ------------------------------------------------------------------------ */
  const initBottomNav = () => {
    const nav = document.getElementById('bottomNav');
    const indicator = document.getElementById('navIndicator');
    if (!nav || !indicator) return;

    const items = Array.from(nav.querySelectorAll('.nav-item[data-target]'));
    const sections = Array.from(document.querySelectorAll('[data-nav-section]'));
    if (items.length === 0) return;

    let activeId = items[0].dataset.target;

    const moveIndicator = (targetId) => {
      const btn = items.find((item) => item.dataset.target === targetId) || items[0];
      items.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        if (active) {
          item.setAttribute('aria-current', 'true');
        } else {
          item.removeAttribute('aria-current');
        }
      });

      indicator.style.width = `${btn.offsetWidth}px`;
      indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
      activeId = btn.dataset.target;
    };

    const scrollToSection = (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start'
      });
    };

    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.target;
        moveIndicator(id);
        scrollToSection(id);
      });
    });

    // Support hero primary CTA smooth scroll
    document.querySelectorAll('[data-scroll-to]').forEach((el) => {
      el.addEventListener('click', () => {
        const selector = el.dataset.scrollTo;
        if (!selector) return;
        const target = document.querySelector(selector);
        if (target) {
          target.scrollIntoView({
            behavior: prefersReduced ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });

    if (supportsIO && sections.length > 0) {
      const spy = new IntersectionObserver(
        (entries) => {
          let bestEntry = null;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          });
          if (bestEntry) {
            const id = bestEntry.target.dataset.navSection;
            if (id && id !== activeId) moveIndicator(id);
          }
        },
        { rootMargin: '-32% 0px -48% 0px', threshold: [0.05, 0.25, 0.5] }
      );

      sections.forEach((section) => spy.observe(section));
    }

    let resizeRaf = 0;
    window.addEventListener(
      'resize',
      () => {
        if (resizeRaf) return;
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          moveIndicator(activeId);
        });
      },
      { passive: true }
    );

    moveIndicator(activeId);
  };

  /* ------------------------------------------------------------------------
     PATTERN 18 — Cursor Glow (desktop fine-pointer only, rAF lerp)
     ------------------------------------------------------------------------ */
  const initCursorGlow = () => {
    const glow = document.getElementById('cursorGlow');
    if (!glow || !isFinePointer || prefersReduced) return;

    const HALF = 170;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let rafId = 0;

    const render = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      glow.style.transform = `translate3d(${(currentX - HALF).toFixed(1)}px, ${(currentY - HALF).toFixed(1)}px, 0)`;

      const dist = Math.abs(targetX - currentX) + Math.abs(targetY - currentY);
      if (dist > 0.35) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        targetX = event.clientX;
        targetY = event.clientY;
        if (currentX < -500) {
          currentX = targetX;
          currentY = targetY;
        }
        glow.classList.add('is-active');
        if (!rafId) rafId = window.requestAnimationFrame(render);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      glow.classList.remove('is-active');
    });
  };

  /* ------------------------------------------------------------------------
     Boot all animation orchestrators
     ------------------------------------------------------------------------ */
  initPreloader();
  initScrollEffects();
  initTypewriter();
  initRipples();
  initCounters();
  initReveals();
  initAccordion();
  initBottomSheet();
  initToast();
  initBottomNav();
  initCursorGlow();
})();
