'use strict';
(() => {
  const one = (s, root = document) => root.querySelector(s);
  const many = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

  const rootEl = document.documentElement;
  rootEl.classList.add('js-ready');

  const motionMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const smallMQ = matchMedia('(max-width: 760px)');
  const finePointerMQ = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');

  const scrollListeners = new Set();
  const FDM = (window.FDM = {
    one,
    many,
    clamp,
    motionMQ,
    smallMQ,
    finePointerMQ,
    lenis: null,
    onScroll(fn) { scrollListeners.add(fn); },
    offScroll(fn) { scrollListeners.delete(fn); },
    setCursor(active, label = '') {
      if (!cursorEl) return;
      cursorEl.classList.toggle('is-hover', Boolean(active));
      cursorEl.classList.toggle('has-label', Boolean(label));
      if (cursorLabel && label) cursorLabel.textContent = label;
    },
    navigate(href, label = 'Entering Orbit') {
      if (!href) return;
      if (motionMQ.matches || !curtainEl) {
        location.href = href;
        return;
      }
      if (curtainLabel) curtainLabel.textContent = label;
      curtainEl.classList.add('is-active');
      setTimeout(() => { location.href = href; }, 380);
    },
    getServiceLinks() {
      const map = new Map();
      many('.directory a[href], #all-links a[href]').forEach((a) => {
        const slug = a.dataset.slug ?? '';
        if (!map.has(slug)) map.set(slug, a.getAttribute('href'));
      });
      return map;
    }
  });

  // ------------------------------------------------------------------
  // 1. Word-by-word Headline Splitter
  // ------------------------------------------------------------------
  many('[data-words]').forEach((el) => {
    if (el.dataset.wordsDone) return;
    el.dataset.wordsDone = '1';
    let idx = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) {
          if (child.tagName !== 'BR') walk(child);
          return;
        }
        if (child.nodeType !== Node.TEXT_NODE) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const o = document.createElement('span');
          o.className = 'hw-o';
          const i = document.createElement('span');
          i.className = 'hw-i';
          i.style.setProperty('--wi', idx++);
          i.textContent = part;
          o.append(i);
          frag.append(o);
        });
        child.replaceWith(frag);
      });
    };
    walk(el);
  });

  // ------------------------------------------------------------------
  // 2. Cinematic FDM Logo Intro (< 2.5s, once per session)
  // ------------------------------------------------------------------
  const introEl = one('#fdm-intro');
  function revealHeroNow() {
    rootEl.classList.add('hero-revealed');
  }

  function runIntro(force = false) {
    if (!introEl) { revealHeroNow(); return; }
    let seen = false;
    try {
      if (force) sessionStorage.removeItem('fdm_intro_seen');
      seen = sessionStorage.getItem('fdm_intro_seen') === '1';
    } catch {}

    const forceParam = location.search.includes('intro=1');
    if ((!force && !forceParam && seen) || motionMQ.matches) {
      rootEl.classList.add('intro-skip');
      revealHeroNow();
      return;
    }

    rootEl.classList.remove('intro-skip');
    introEl.classList.remove('is-leaving');
    introEl.style.display = 'grid';

    // Creative starfield + luminous orange orbital comet trail around the logo
    const starCanvas = one('.intro-stars', introEl);
    const starCtx = starCanvas ? starCanvas.getContext('2d') : null;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const starW = starCanvas ? (starCanvas.width = Math.round(innerWidth * dpr)) : 0;
    const starH = starCanvas ? (starCanvas.height = Math.round(innerHeight * dpr)) : 0;
    const starPts = Array.from({ length: 130 }, () => ({
      x: Math.random() * starW,
      y: Math.random() * starH,
      r: (0.45 + Math.random() * 1.45) * dpr,
      s: 0.28 + Math.random() * 1.0,
      a: 0.28 + Math.random() * 0.72,
      o: Math.random() < 0.18
    }));

    const reticle = one('.intro-reticle', introEl);
    const lf = one('.intro-lf', introEl);
    const ld = one('.intro-ld', introEl);
    const lm = one('.intro-lm', introEl);
    const bar = one('.intro-bar', introEl);
    const trail = one('.intro-trail', introEl);
    const glow = one('.intro-orbit-glow', introEl);

    let finished = false;
    let starRaf = 0;
    const finishIntro = () => {
      if (finished) return;
      finished = true;
      try { sessionStorage.setItem('fdm_intro_seen', '1'); } catch {}
      introEl.classList.add('is-leaving');
      revealHeroNow();
      setTimeout(() => {
        cancelAnimationFrame(starRaf);
        rootEl.classList.add('intro-skip');
      }, 540);
    };

    const setPx = (el, v) => { if (el) el.style.opacity = String(v); };
    let tl = null;
    if (window.gsap) {
      tl = window.gsap.timeline({ paused: true });
      tl.set([lf, ld, lm, bar, reticle], { opacity: 0 })
        .set(reticle, { scale: 0.8, transformOrigin: '50% 50%' })
        .set(lf, { x: -155, y: 80, rotation: -5, scale: 0.84, transformOrigin: '50% 50%' })
        .set(ld, { x: 0, y: 120, scale: 0.86, transformOrigin: '50% 50%' })
        .set(lm, { x: 155, y: -80, rotation: 5, scale: 0.84, transformOrigin: '50% 50%' })
        .set(bar, { x: -95, scaleX: 0.2, transformOrigin: 'left center' })
        .to(reticle, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }, 0)
        .to(lf, { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.02)
        .to(lf, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.46, ease: 'expo.out' }, 0.02)
        .to(ld, { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.08)
        .to(ld, { x: 0, y: 0, scale: 1, duration: 0.46, ease: 'expo.out' }, 0.08)
        .to(lm, { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.14)
        .to(lm, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.46, ease: 'expo.out' }, 0.14)
        .to(bar, { opacity: 1, x: 0, scaleX: 1, duration: 0.32, ease: 'power3.out' }, 0.16)
        .fromTo(trail,
          { opacity: 0, clipPath: 'inset(0 100% 0 0)', scale: 0.94 },
          { opacity: 1, clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 0.44, ease: 'expo.out' },
          0.2
        )
        .to(glow, { opacity: 1, scale: 1.08, duration: 0.42, ease: 'power2.out' }, 0.24);
      tl.time(0.1);
    }

    // Drive starfield, comet trail & timeline via unified lag-clamped rAF clock (< 2.45s ceiling)
    let visualMs = 100, lastNow = performance.now();
    const introDurMs = 1680;
    const stepLoader = (now) => {
      if (finished) return;
      const dt = Math.min(85, Math.max(10, now - lastNow));
      lastNow = now;
      visualMs += dt;
      if (visualMs >= introDurMs - 360) revealHeroNow();
      if (tl) tl.time(Math.min(0.85, visualMs / 1000));
      else { [lf, ld, lm, bar, trail, reticle].forEach((e) => setPx(e, Math.min(1, visualMs / 320))); }

      if (starCtx) {
        starCtx.clearRect(0, 0, starW, starH);
        for (const p of starPts) {
          const drift = (visualMs * 0.025 * p.s) % starW;
          const x = (p.x - drift + starW) % starW;
          starCtx.globalAlpha = p.a * (0.65 + 0.35 * Math.sin(visualMs * 0.004 + p.y));
          starCtx.fillStyle = p.o ? '#ff7714' : '#ffffff';
          starCtx.beginPath();
          starCtx.arc(x, p.y, p.r, 0, Math.PI * 2);
          starCtx.fill();
        }
        const cx = starW * 0.5, cy = starH * 0.5;
        const rx = Math.min(starW, starH) * 0.3, ry = rx * 0.34;
        const orbitFade = Math.min(1, visualMs / 180) * (1 - Math.max(0, (visualMs - 1500) / 360));
        if (orbitFade > 0.01) {
          starCtx.save();
          starCtx.translate(cx, cy);
          starCtx.rotate(-0.14);
          const baseA = -2.1 + (visualMs / 1450) * Math.PI * 2.25;
          starCtx.globalAlpha = 0.26 * orbitFade;
          starCtx.strokeStyle = '#ff7714';
          starCtx.lineWidth = 1.6 * dpr;
          starCtx.beginPath();
          starCtx.ellipse(0, 0, rx, ry, 0, baseA - 1.55, baseA);
          starCtx.stroke();
          for (let k = 0; k < 28; k++) {
            const ang = baseA - k * 0.052;
            const px = Math.cos(ang) * rx;
            const py = Math.sin(ang) * ry;
            const frac = 1 - k / 28;
            starCtx.globalAlpha = frac * frac * 0.92 * orbitFade;
            starCtx.fillStyle = k < 3 ? '#ffffff' : '#ff7714';
            starCtx.beginPath();
            starCtx.arc(px, py, (k < 2 ? 3.5 : 1.3 + frac * 2.1) * dpr, 0, Math.PI * 2);
            starCtx.fill();
          }
          starCtx.restore();
        }
      }

      if (visualMs >= introDurMs) {
        finishIntro();
      } else {
        starRaf = requestAnimationFrame(stepLoader);
      }
    };
    starRaf = requestAnimationFrame(stepLoader);

    // Safety ceiling strictly <= 2.45s
    setTimeout(finishIntro, 2400);
  }

  runIntro(false);
  one('.replay-intro')?.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'instant' });
    runIntro(true);
  });

  // ------------------------------------------------------------------
  // 3. Page Transition Curtain (clean bfcache restore)
  // ------------------------------------------------------------------
  const curtainEl = one('#warp-curtain');
  const curtainLabel = curtainEl ? one('.warp-label', curtainEl) : null;

  window.addEventListener('pageshow', () => {
    if (curtainEl) curtainEl.classList.remove('is-active');
  });

  document.addEventListener('click', (ev) => {
    const link = ev.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || link.target === '_blank' || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    if (href.startsWith('http') && !href.startsWith(location.origin)) return;
    ev.preventDefault();
    const label = link.dataset.serviceTitle || link.textContent.replace(/View tour/i, '').trim() || 'Entering Orbit';
    FDM.navigate(href, label);
  });

  // ------------------------------------------------------------------
  // 4. Lenis Smooth Scroll + GSAP ScrollTrigger + Scroll Progress
  // ------------------------------------------------------------------
  let lenis = null;
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  function dispatchScroll(y) {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = clamp(y / max);
    rootEl.style.setProperty('--scroll-p', p.toFixed(4));
    for (const fn of scrollListeners) fn(y, p);
  }

  if (window.Lenis && !motionMQ.matches) {
    lenis = new window.Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4
    });
    FDM.lenis = lenis;
    lenis.on('scroll', ({ scroll }) => {
      if (window.ScrollTrigger) window.ScrollTrigger.update();
      dispatchScroll(scroll);
    });
    if (window.gsap) {
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  window.addEventListener('scroll', () => {
    dispatchScroll(window.scrollY);
  }, { passive: true });
  dispatchScroll(window.scrollY);

  // ------------------------------------------------------------------
  // 5. Header, Mega Menu, Mobile Drawer & Enquiry Dialog
  // ------------------------------------------------------------------
  const header = one('header');
  const mega = one('#all-links');
  const servicesBtn = one('.nav-services');
  const menuBtn = one('.menuToggle');
  const dialog = one('dialog');
  const brief = one('#brief');
  const serviceSelect = one('#service');

  function setMenu(open, all = false) {
    menuBtn?.setAttribute('aria-expanded', String(open));
    servicesBtn?.setAttribute('aria-expanded', String(all));
    if (mega) mega.hidden = !all;
    if (lenis) (open && smallMQ.matches ? lenis.stop() : lenis.start());
  }

  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  servicesBtn?.addEventListener('click', () => setMenu(smallMQ.matches, mega.hidden));
  smallMQ.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('header') || ev.target.closest('header a, header [data-talk]')) setMenu(false);
  });
  header?.addEventListener('focusout', (ev) => {
    if (ev.relatedTarget && !header.contains(ev.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (mega && !mega.hidden) { servicesBtn?.focus(); setMenu(smallMQ.matches, false); }
      else if (menuBtn?.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    }
  });

  many('[data-talk]').forEach((btn) => btn.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('fdm:stop-tour'));
    setMenu(false);
    lenis?.stop();
    dialog?.showModal();
  }));
  one('.dismiss')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('close', () => lenis?.start());
  dialog?.addEventListener('click', (ev) => {
    if (ev.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) dialog.close();
    }
  });
  one('form', dialog)?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const message =
      (serviceSelect.value
        ? 'Hi Fenil, I’m interested in ' + serviceSelect.value + '. Could we discuss my project?'
        : 'Hi Fenil, I’d like help choosing a service for my business.') +
      (brief.value.trim() ? '\n\n' + brief.value.trim() : '');
    window.open('https://wa.me/918200095497?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  });

  many('a[href^="#"]').forEach((link) => link.addEventListener('click', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
    const id = link.getAttribute('href');
    const target = one(id);
    if (!target) return;
    ev.preventDefault();
    setMenu(false);
    window.dispatchEvent(new CustomEvent('fdm:stop-tour'));
    if (location.hash !== id && location.protocol !== 'file:') history.pushState(null, '', id);
    if (link.classList.contains('take-tour') && !motionMQ.matches) {
      window.dispatchEvent(new CustomEvent('fdm:start-tour'));
      return;
    }
    if (lenis && !motionMQ.matches) {
      lenis.scrollTo(target, { duration: 1.15 });
    } else {
      target.scrollIntoView({ block: 'start', behavior: motionMQ.matches ? 'instant' : 'smooth' });
    }
    if (link.classList.contains('skiplink')) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }));

  FDM.onScroll((y) => {
    header?.classList.toggle('solid', y > 36);
  });

  // ------------------------------------------------------------------
  // 6. Custom Desktop Cursor + Magnetic Buttons
  // ------------------------------------------------------------------
  const cursorEl = one('.fdm-cursor');
  const cursorLabel = cursorEl ? one('.fdm-cursor__label', cursorEl) : null;

  if (cursorEl && finePointerMQ.matches && !motionMQ.matches) {
    rootEl.classList.add('has-custom-cursor');
    let cx = -120, cy = -120, tx = -120, ty = -120, cursorRaf = 0;
    const tickCursor = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = 0;
      }
    };
    window.addEventListener('pointermove', (ev) => {
      tx = ev.clientX;
      ty = ev.clientY;
      cursorEl.classList.add('is-visible');
      if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
    }, { passive: true });
    window.addEventListener('pointerdown', () => cursorEl.classList.add('is-down'), { passive: true });
    window.addEventListener('pointerup', () => cursorEl.classList.remove('is-down'), { passive: true });
    document.addEventListener('mouseover', (ev) => {
      const target = ev.target.closest('a,button,summary,.solar-stage,.service-stage-box');
      if (target) {
        const lbl = target.dataset.cursor || (target.classList.contains('solar-stage') ? 'EXPLORE' : '');
        FDM.setCursor(true, lbl);
      }
    });
    document.addEventListener('mouseout', (ev) => {
      if (!ev.relatedTarget?.closest?.('a,button,summary,.solar-stage,.service-stage-box')) {
        FDM.setCursor(false, '');
      }
    });
  }

  // Magnetic Buttons
  if (finePointerMQ.matches && !motionMQ.matches) {
    many('.pill, .play-toggle').forEach((btn) => {
      btn.addEventListener('pointermove', (ev) => {
        const r = btn.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) * 0.26;
        const dy = (ev.clientY - (r.top + r.height / 2)) * 0.28;
        btn.style.transition = 'transform 0.22s cubic-bezier(0.22,1,0.36,1), background-color .25s, color .25s';
        btn.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transition = 'transform 0.55s cubic-bezier(0.16,1,0.3,1), background-color .25s, color .25s';
        btn.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------
  // 7. Procedural Web Audio Space Ambience (always-on after first gesture)
  // ------------------------------------------------------------------
  let audioCtx = null, masterGain = null, audioUnlockBound = false;

  function createSpaceAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;

    // Gentle low-pass filter for warm cinematic cosmic drone
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    filter.connect(masterGain).connect(audioCtx.destination);

    [55, 82.41, 110.1, 164.81, 220, 329.63].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      const baseStrength = 0.068 / (i * 0.62 + 1);
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      g.gain.value = baseStrength;
      lfo.frequency.value = 0.032 + (i % 3) * 0.024;
      lfoGain.gain.value = baseStrength * 0.78;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g).connect(filter);
      lfo.start();
      osc.start();
    });
  }

  function updateAudioMix() {
    if (!masterGain || !audioCtx) return;
    const on = !document.hidden && !motionMQ.matches;
    masterGain.gain.setTargetAtTime(on ? 0.62 : 0, audioCtx.currentTime, 0.35);
  }

  async function enableSpaceAudio() {
    if (motionMQ.matches) return;
    try {
      if (!audioCtx) createSpaceAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      FDM.audioActive = true;
      updateAudioMix();
    } catch {}
  }

  if (navigator.userActivation?.hasBeenActive) {
    enableSpaceAudio();
  } else if (!audioUnlockBound) {
    audioUnlockBound = true;
    const onFirstGesture = () => {
      ['pointerdown', 'keydown', 'touchend', 'click'].forEach((evName) =>
        window.removeEventListener(evName, onFirstGesture)
      );
      enableSpaceAudio();
    };
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach((evName) =>
      window.addEventListener(evName, onFirstGesture, { once: true, passive: true })
    );
  }
  document.addEventListener('visibilitychange', updateAudioMix);

  // ------------------------------------------------------------------
  // 8. Scroll-Triggered Reveals & About Logo Signature Replay
  // ------------------------------------------------------------------
  const revealEls = many('[data-reveal]');
  if (revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  const sigEl = one('.signature');
  if (sigEl) {
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !motionMQ.matches) {
        many('.fdm path', sigEl).forEach((p) => p.getAnimations().forEach((a) => { a.cancel(); a.play(); }));
      }
    }, { threshold: 0.3 }).observe(sigEl);
  }

  // Nav active state tracking
  const navHome = one('nav > a:first-child');
  const navTour = one('nav > a[href="#tour"]');
  const navAbout = one('nav > a[href="#about"]');
  const aboutSec = one('#about');
  const servicesSec = one('#services');
  const tourSec = one('#tour');
  const isHome = Boolean(one('.odyssey'));

  FDM.onScroll((y) => {
    const focusY = y + innerHeight * 0.42;
    let activeIdx = isHome ? 0 : 1;
    if (aboutSec && focusY >= aboutSec.offsetTop) activeIdx = 3;
    else if (servicesSec && focusY >= servicesSec.offsetTop) activeIdx = 1;
    else if (tourSec && focusY >= tourSec.getBoundingClientRect().top + y) activeIdx = 2;

    [navHome, servicesBtn, navTour, navAbout].forEach((item, idx) => {
      item?.classList.toggle('current', idx === activeIdx);
    });
  });
})();
