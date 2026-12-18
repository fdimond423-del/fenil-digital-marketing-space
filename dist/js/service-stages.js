'use strict';
(() => {
  const { one, many, clamp, motionMQ, smallMQ } = window.FDM || {};
  const tour = one('.service-tour');
  if (!tour || !one) return;

  const THREE = window.THREE;
  const stageBox = one('.service-stage-box', tour);
  const stageCanvas = one('.stage-canvas', stageBox);
  const hudPill = one('.stage-hud__pill b', stageBox);
  const hudStep = one('.stage-hud__step', stageBox);
  const hudCap = one('.stage-hud__caption', stageBox);
  const hudBtn = one('.stage-hud__action', stageBox);

  const cinema = one('.cinema', tour);
  const frames = many('.frame', tour);
  const chapters = many('.chapter', tour);
  const toggleBtn = one('.play-toggle', tour);
  const skipBtn = one('.skip', tour);
  const mode = tour.dataset.stage || 'funnel';

  let stepNotes = [];
  try {
    stepNotes = JSON.parse(tour.dataset.notes || '[]');
  } catch {
    stepNotes = [];
  }

  let progress = 0;
  let activeStep = -1;
  let boost = 0;
  let toggleFlag = false;
  let mx = 0, my = 0;

  stageBox?.addEventListener('pointermove', (ev) => {
    const r = stageBox.getBoundingClientRect();
    mx = (ev.clientX - r.left) / r.width - 0.5;
    my = (ev.clientY - r.top) / r.height - 0.5;
  }, { passive: true });
  stageBox?.addEventListener('pointerleave', () => { mx = 0; my = 0; });

  const modeMeta = {
    funnel:     { label: 'Conversion Funnel 3D', action: 'Simulate Ad Surge' },
    meta:       { label: 'Meta Creative & Leads', action: 'Test Creative Hook' },
    gads:       { label: 'Search Intent Prism', action: 'Filter Negative Terms' },
    seo:        { label: 'SERP Climb & Index', action: 'Run Technical Crawl' },
    localseo:   { label: 'Local Discovery Radar', action: 'Ping Local Pins' },
    social:     { label: '30-Day Content Matrix', action: 'Schedule Next Drop' },
    leads:      { label: 'Qualification Filter', action: 'Route Qualified Lead' },
    realestate: { label: '3D Property Tower', action: 'Highlight Site Visit' },
    content:    { label: 'Topic Authority Graph', action: 'Expand Pillar Links' },
    email:      { label: 'Drip Sequence Engine', action: 'Send Test Sequence' },
    graphic:    { label: 'Vector & Swatch Studio', action: 'Toggle Bezier Guides' },
    brand:      { label: 'Identity Grid System', action: 'Rotate Brand Matrix' },
    video:      { label: 'Multi-Track NLE + Grade', action: 'Razor Cut & Grade' },
    motion:     { label: 'Keyframe Spline Rig', action: 'Pulse Easing Curve' },
    webdev:     { label: '3D Laptop -> Live Web', action: 'Toggle Wireframe / Live' },
    ecom:       { label: 'Storefront Pedestal 3D', action: 'Simulate Test Order' },
    landing:    { label: 'Viewport Funnel Stack', action: 'Fire Sample Lead' },
    appdev:     { label: 'Exploded App Chassis', action: 'Explode Screen Layers' },
    software:   { label: 'Modular API Pipeline', action: 'Sync System Nodes' },
    cyber:      { label: '3D Geodesic Defense', action: 'Run Security Probe' },
    cloud:      { label: 'Cloud Sync Constellation', action: 'Trigger Cloud Backup' },
    aiauto:     { label: 'Connected AI Workflow', action: 'Trigger Live Enquiry' },
    aiagent:    { label: 'Agent + Human Approval', action: 'Approve Agent Draft' },
    aichat:     { label: 'Dialogue & Handover', action: 'Test Human Handover' },
    aiint:      { label: 'Embedded Neural Core', action: 'Dock AI Coprocessor' },
    crm:        { label: 'Pipeline & Dedupe', action: 'Advance Pipeline Lead' }
  };

  const meta = modeMeta[mode] || modeMeta.funnel;
  if (hudPill) hudPill.textContent = meta.label;
  if (hudBtn) {
    hudBtn.textContent = meta.action;
    hudBtn.addEventListener('click', () => {
      boost = 1;
      toggleFlag = !toggleFlag;
      if (mode === 'aiagent' && toggleFlag) hudBtn.textContent = 'Approved · Dispatching';
      else if (mode === 'webdev' && toggleFlag) hudBtn.textContent = 'Mode · Live Responsive';
      else if (mode === 'graphic' && toggleFlag) hudBtn.textContent = 'Guides · Swatches Locked';
      else hudBtn.textContent = meta.action;
    });
  }

  // ------------------------------------------------------------------
  // Scroll Sync & Chapter Transport
  // ------------------------------------------------------------------
  function syncStep(p) {
    progress = p;
    const j = Math.min(3, Math.floor(p * 4));
    if (j !== activeStep) {
      frames.forEach((el, n) => {
        el.classList.toggle('active', j === n);
        el.setAttribute('aria-hidden', String(j !== n));
      });
      chapters.forEach((el, n) => {
        el.classList.toggle('active', j === n);
        el.setAttribute('aria-pressed', String(j === n));
      });
      if (hudStep) hudStep.textContent = '0' + (j + 1) + ' / 04';
      if (hudCap) hudCap.textContent = stepNotes[j] || ('Step 0' + (j + 1));
      if (skipBtn) skipBtn.textContent = j === 3 ? 'Continue' : 'Skip tour';
      activeStep = j;
    }
    chapters.forEach((el, n) => el.style.setProperty('--progress', clamp(p * 4 - n, n === j ? 0.05 : 0).toFixed(3)));
  }

  function updateScroll() {
    const start = tour.offsetTop;
    const range = Math.max(1, tour.offsetHeight - (cinema?.offsetHeight || innerHeight));
    const p = clamp((window.scrollY - start) / range);
    syncStep(p);
  }

  window.FDM.onScroll(updateScroll);
  addEventListener('resize', updateScroll);
  updateScroll();

  let playing = false, autoRaf = 0;
  function stopAuto() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(autoRaf);
    cinema?.classList.remove('playing');
    toggleBtn?.setAttribute('aria-label', 'Play tour');
  }
  function startAuto(fromStart = false) {
    playing = true;
    cinema?.classList.add('playing');
    toggleBtn?.setAttribute('aria-label', 'Pause tour');
    const start = tour.offsetTop;
    const range = Math.max(1, tour.offsetHeight - (cinema?.offsetHeight || innerHeight));
    const sp = fromStart || progress >= 0.985 ? 0 : progress;
    const y0 = window.scrollY;
    const target0 = start + sp * range;
    const targetEnd = start + range;
    const dur = Math.max(1500, (1 - sp) * 16000);
    const lead = Math.abs(y0 - target0) > 80 && fromStart ? 700 : 0;
    const t0 = performance.now();
    function tick(now) {
      if (!playing) return;
      const el = now - t0;
      if (el < lead) {
        const k = 1 - Math.pow(1 - el / lead, 3);
        window.scrollTo(0, y0 + (target0 - y0) * k);
      } else {
        const q = clamp((el - lead) / dur);
        window.scrollTo(0, target0 + (targetEnd - target0) * q);
        if (q >= 1) { stopAuto(); toggleBtn?.setAttribute('aria-label', 'Replay tour'); return; }
      }
      autoRaf = requestAnimationFrame(tick);
    }
    autoRaf = requestAnimationFrame(tick);
  }
  function go(n) {
    stopAuto();
    const start = tour.offsetTop;
    const range = Math.max(1, tour.offsetHeight - (cinema?.offsetHeight || innerHeight));
    const y = start + range * (n / 4 + 0.015);
    if (window.FDM.lenis && !motionMQ.matches) window.FDM.lenis.scrollTo(y, { duration: 0.85 });
    else window.scrollTo({ top: y, behavior: motionMQ.matches ? 'instant' : 'smooth' });
  }
  chapters.forEach((el, n) => {
    el.dataset.number = '0' + (n + 1);
    el.addEventListener('click', () => go(n));
    el.addEventListener('keydown', (ev) => {
      const dir = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      ev.preventDefault();
      const idx = clamp(n + dir, 0, 3);
      chapters[idx].focus();
      go(idx);
    });
  });
  toggleBtn?.addEventListener('click', () => (playing ? stopAuto() : startAuto(false)));
  window.addEventListener('fdm:start-tour', () => startAuto(true));
  window.addEventListener('fdm:stop-tour', stopAuto);
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(e, (ev) => {
      if (!ev.target.closest?.('.play-toggle,.take-tour') &&
        (e !== 'keydown' || ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Escape'].includes(ev.key))) stopAuto();
    }, { passive: true });
  }

  // ------------------------------------------------------------------
  // 26 DISTINCT VISUAL STORYTELLING ENGINES
  // ------------------------------------------------------------------
  if (!stageCanvas) return;

  const is2DMode = ['gads', 'email', 'graphic', 'video', 'aiauto', 'aichat', 'crm'].includes(mode);

  // Use Three.js 3D Engine for the 19 spatial 3D stages
  if (!is2DMode && THREE) {
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: stageCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch { renderer = null; }

    if (renderer) {
      const dprCap = smallMQ.matches ? 1.35 : 1.75;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 120);
      camera.position.set(0, 1.1, 9.4);

      scene.add(new THREE.AmbientLight(0xffffff, 0.45));
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(5, 7, 6);
      scene.add(key);
      const orangeLight = new THREE.PointLight(0xff7714, 3.2, 24);
      orangeLight.position.set(-3, 2.5, 4);
      scene.add(orangeLight);

      const root = new THREE.Group();
      scene.add(root);

      const mOrange = new THREE.MeshStandardMaterial({ color: 0xff7714, emissive: 0x662200, roughness: 0.3, metalness: 0.4 });
      const mWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25 });
      const mDark = new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.55, metalness: 0.6 });
      const mWire = new THREE.MeshBasicMaterial({ color: 0xff7714, wireframe: true, transparent: true, opacity: 0.45 });
      const mLineWhite = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 });
      const mLineOrange = new THREE.LineBasicMaterial({ color: 0xff7714, transparent: true, opacity: 0.75 });

      const actors = {};

      // ---- 1. DIGITAL MARKETING: 3D Funnel Particles & Target Rings ----
      if (mode === 'funnel') {
        actors.rings = [0, 1, 2, 3].map((i) => {
          const r = new THREE.Mesh(
            new THREE.TorusGeometry(2.3 - i * 0.48, 0.032, 12, 64),
            i === 3 ? mOrange : new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.26 + i * 0.14 })
          );
          r.position.y = 1.6 - i * 1.1;
          r.rotation.x = Math.PI / 2;
          root.add(r);
          return r;
        });
        actors.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), mOrange);
        actors.core.position.y = -1.9;
        root.add(actors.core);
        actors.particles = Array.from({ length: 42 }, (_, i) => {
          const sp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), i % 3 === 0 ? mOrange : mWhite);
          sp.userData = { phase: i / 42, angle: i * 1.7 };
          root.add(sp);
          return sp;
        });
      }

      // ---- 2. META ADS: 3D Floating Reel Cards + Targeting Reticle + Lead Pulses ----
      else if (mode === 'meta') {
        actors.cards = [-1, 0, 1].map((idx) => {
          const cardGroup = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.25, 0.08), mDark);
          const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.48, 2.28, 0.09)), idx === 0 ? mLineOrange : mLineWhite);
          const media = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35), idx === 0 ? mOrange : mWhite);
          media.position.set(0, 0.28, 0.05);
          cardGroup.add(body, frame, media);
          cardGroup.position.set(idx * 2.0, 0.2, -Math.abs(idx) * 0.9);
          root.add(cardGroup);
          return cardGroup;
        });
        actors.reticle = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.025, 8, 72), mLineOrange);
        actors.reticle.rotation.x = Math.PI / 2.2;
        root.add(actors.reticle);
        actors.leads = Array.from({ length: 14 }, (_, i) => {
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mOrange);
          p.userData = { p: i / 14 };
          root.add(p);
          return p;
        });
      }

      // ---- 4. SEO: 3D SERP Ranking Monolith Climb + Crawler Ring ----
      else if (mode === 'seo') {
        actors.bars = Array.from({ length: 7 }, (_, i) => {
          const isWinner = i === 3;
          const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 0.45), isWinner ? mOrange : mDark);
          b.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.22, 0.36, 0.47)), isWinner ? mLineOrange : mLineWhite));
          b.position.set(0, (3 - i) * 0.62, isWinner ? 0.5 : -0.2);
          root.add(b);
          return { mesh: b, isWinner, baseIdx: i };
        });
        actors.crawler = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.06, 48, 8), mWhite);
        root.add(actors.crawler);
      }

      // ---- 5. LOCAL SEO: 3D City Grid + Radar Sweep + Location Pins ----
      else if (mode === 'localseo') {
        const grid = new THREE.GridHelper(7.5, 14, 0xff7714, 0x26262b);
        grid.position.y = -1.2;
        root.add(grid);
        actors.pins = [[-1.6, 0.6], [0, -0.4], [1.7, 0.8], [-0.7, -1.5], [1.2, -1.2]].map(([px, pz], i) => {
          const g = new THREE.Group();
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 16), i === 1 ? mOrange : mWhite);
          cone.rotation.x = Math.PI;
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), i === 1 ? mOrange : mWhite);
          orb.position.y = 0.32;
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.44, 32), new THREE.MeshBasicMaterial({ color: 0xff7714, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = -0.35;
          g.add(cone, orb, ring);
          g.position.set(px, -0.85, pz);
          g.userData = { ring, phase: i * 0.9 };
          root.add(g);
          return g;
        });
        actors.sweep = new THREE.Mesh(new THREE.RingGeometry(0.1, 3.4, 48, 1, 0, Math.PI / 4), new THREE.MeshBasicMaterial({ color: 0xff7714, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
        actors.sweep.rotation.x = -Math.PI / 2;
        actors.sweep.position.y = -1.16;
        root.add(actors.sweep);
      }

      // ---- 6. SOCIAL MEDIA: 3D Content Calendar Matrix + Engagement Ripples ----
      else if (mode === 'social') {
        actors.tiles = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.95, 1.15, 0.08),
              (r + c) % 3 === 0 ? mOrange : mDark
            );
            m.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.97, 1.17, 0.09)), mLineWhite));
            m.position.set((c - 1.5) * 1.25, (1 - r) * 1.38, 0);
            m.userData = { idx: r * 4 + c };
            root.add(m);
            actors.tiles.push(m);
          }
        }
        actors.wave = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.02, 8, 72), mLineOrange);
        root.add(actors.wave);
      }

      // ---- 7. LEAD GENERATION: 3D Qualification Gates ----
      else if (mode === 'leads') {
        actors.gates = [-2.0, 0, 2.0].map((gx, i) => {
          const g = new THREE.Mesh(new THREE.TorusGeometry(1.15 - i * 0.18, 0.04, 12, 48), i === 2 ? mOrange : mWhite);
          g.position.x = gx;
          g.rotation.y = Math.PI / 2;
          root.add(g);
          return g;
        });
        actors.dots = Array.from({ length: 24 }, (_, i) => {
          const pass = i % 3 !== 0;
          const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), pass ? mOrange : mDark);
          d.userData = { t: i / 24, pass, yOff: (i % 5 - 2) * 0.28 };
          root.add(d);
          return d;
        });
      }

      // ---- 8. REAL ESTATE MARKETING: 3D Architectural Tower + Site Visit Path ----
      else if (mode === 'realestate') {
        actors.tower = new THREE.Group();
        actors.floors = [];
        for (let f = 0; f < 9; f++) {
          const w = f > 6 ? 1.5 : 2.1;
          const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, w), mDark);
          const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.02, 0.36, w + 0.02)), f % 2 === 0 ? mLineOrange : mLineWhite);
          floor.add(edge);
          floor.position.y = -1.7 + f * 0.44;
          actors.tower.add(floor);
          actors.floors.push(floor);
        }
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mOrange);
        beacon.position.y = 2.55;
        actors.tower.add(beacon);
        root.add(actors.tower);
        const plaza = new THREE.GridHelper(6.5, 10, 0xff7714, 0x26262a);
        plaza.position.y = -1.92;
        root.add(plaza);
      }

      // ---- 9. CONTENT MARKETING: 3D Topic Cluster Web ----
      else if (mode === 'content') {
        actors.hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), mOrange);
        root.add(actors.hub);
        actors.nodes = Array.from({ length: 12 }, (_, i) => {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 12);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const r = 2.55;
          const pos = new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
          const slab = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.08), i % 3 === 0 ? mOrange : mWhite);
          slab.position.copy(pos);
          slab.lookAt(0, 0, 0);
          const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
          root.add(slab, new THREE.Line(lineGeo, i % 3 === 0 ? mLineOrange : mLineWhite));
          return slab;
        });
      }

      // ---- 12. BRAND IDENTITY: 3D Geometric Compass Grid + Monogram ----
      else if (mode === 'brand') {
        actors.rings = [0, 1, 2, 3].map((i) => {
          const c = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.48, 0.025, 10, 80), i % 2 === 0 ? mOrange : mWhite);
          c.rotation.set(i * 0.35, i * 0.45, 0);
          root.add(c);
          return c;
        });
        actors.monogram = new THREE.Mesh(new THREE.TorusKnotGeometry(0.85, 0.16, 96, 16), mWhite);
        root.add(actors.monogram);
      }

      // ---- 14. MOTION GRAPHICS: 3D Keyframe Bezier Spline + Glossy Kinetic Torus Rig ----
      else if (mode === 'motion') {
        const pts = [];
        for (let i = 0; i <= 48; i++) {
          const t = (i / 48) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.sin(t) * 2.7, Math.sin(t * 2) * 1.15, Math.cos(t) * 1.4));
        }
        const spline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mLineOrange);
        root.add(spline);
        actors.pts = pts;
        actors.sculpt = new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.22, 128, 24), mOrange);
        actors.cage = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.035, 16, 96), mWhite);
        root.add(actors.sculpt, actors.cage);
        actors.runner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), mWhite);
        root.add(actors.runner);
      }

      // ---- 15. WEBSITE DEVELOPMENT: 3D Opening Laptop + Streaming Code + Wireframe -> Live UI ----
      else if (mode === 'webdev') {
        const screenCanvas = document.createElement('canvas');
        screenCanvas.width = 512;
        screenCanvas.height = 320;
        const sctx = screenCanvas.getContext('2d');
        const screenTex = new THREE.CanvasTexture(screenCanvas);
        actors.sctx = sctx;
        actors.screenTex = screenTex;

        const laptop = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 2.5), mDark);
        base.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.82, 0.15, 2.52)), mLineWhite));
        base.position.set(0, -0.95, 0.25);

        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, -0.88, -1.0);
        const lidBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 0.1), mDark);
        lidBack.position.set(0, 1.2, 0);
        lidBack.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.82, 2.42, 0.11)), mLineOrange));
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.52, 2.16), new THREE.MeshBasicMaterial({ map: screenTex }));
        screen.position.set(0, 1.2, 0.06);
        lidPivot.add(lidBack, screen);

        laptop.add(base, lidPivot);
        root.add(laptop);
        actors.laptop = laptop;
        actors.lidPivot = lidPivot;

        // Floating wireframe cards rising out of screen
        actors.holo = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.04), mWire);
        actors.holo.position.set(1.6, 0.85, 0.9);
        root.add(actors.holo);
      }

      // ---- 16. E-COMMERCE: 3D Storefront Pedestal + Variant Rings ----
      else if (mode === 'ecom') {
        const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.25, 40), mDark);
        dais.position.y = -1.45;
        root.add(dais);
        actors.product = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), mOrange);
        actors.product.position.y = 0.15;
        root.add(actors.product);
        actors.variants = [0, 1, 2, 3].map((i) => {
          const v = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), i === 0 ? mOrange : mWhite);
          v.userData = { a: (i / 4) * Math.PI * 2 };
          root.add(v);
          return v;
        });
      }

      // ---- 17. LANDING PAGES: 3D Stacked Viewport Layers -> CTA Laser ----
      else if (mode === 'landing') {
        actors.layers = [0, 1, 2, 3].map((i) => {
          const plane = new THREE.Mesh(new THREE.BoxGeometry(3.1 - i * 0.25, 1.9 - i * 0.15, 0.05), i === 3 ? mOrange : mDark);
          plane.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.12 - i * 0.25, 1.92 - i * 0.15, 0.06)), i === 3 ? mLineOrange : mLineWhite));
          plane.position.z = (i - 1.5) * 0.95;
          root.add(plane);
          return plane;
        });
      }

      // ---- 18. APP DEVELOPMENT: 3D Floating Smartphone + Exploded UI Layers ----
      else if (mode === 'appdev') {
        actors.phone = new THREE.Group();
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.65, 0.18), mDark);
        chassis.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.88, 3.68, 0.2)), mLineWhite));
        actors.phone.add(chassis);
        actors.uiLayers = [0, 1, 2].map((i) => {
          const ui = new THREE.Mesh(new THREE.BoxGeometry(1.62, 3.25, 0.04), i === 2 ? mOrange : new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.4 }));
          ui.position.z = 0.25 + i * 0.42;
          actors.phone.add(ui);
          return ui;
        });
        root.add(actors.phone);
      }

      // ---- 19. CUSTOM SOFTWARE: 3D Interlocking API Pipeline Modules ----
      else if (mode === 'software') {
        actors.cubes = [-1.8, 0, 1.8].map((x, i) => {
          const c = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), i === 1 ? mOrange : mDark);
          c.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.18, 1.18, 1.18)), mLineWhite));
          c.position.x = x;
          root.add(c);
          return c;
        });
        actors.bus = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 12), mOrange);
        actors.bus.rotation.z = Math.PI / 2;
        root.add(actors.bus);
      }

      // ---- 20. CYBERSECURITY: Smooth Orbital Security Shield Rings + Protected Core + Deflected Sparks ----
      else if (mode === 'cyber') {
        actors.shieldOuter = new THREE.Group();
        [0, 1, 2].forEach((r) => {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.95 + r * 0.25, 0.04, 16, 96),
            r === 1 ? mOrange : mWhite
          );
          ring.rotation.set(r * 0.85, r * 0.55, r * 0.4);
          actors.shieldOuter.add(ring);
        });
        actors.shieldInner = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 48), new THREE.MeshStandardMaterial({
          color: 0x18181c, roughness: 0.35, metalness: 0.7
        }));
        actors.shieldCore = new THREE.Mesh(new THREE.SphereGeometry(0.68, 32, 32), mOrange);
        actors.orbitLock = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.7, 72), new THREE.MeshBasicMaterial({
          color: 0xff7714, transparent: true, opacity: 0.6, side: THREE.DoubleSide
        }));
        actors.orbitLock.rotation.x = Math.PI / 2.6;
        root.add(actors.shieldOuter, actors.shieldInner, actors.shieldCore, actors.orbitLock);
        actors.threats = Array.from({ length: 12 }, (_, i) => {
          const th = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), i % 2 === 0 ? mOrange : mWhite);
          th.userData = { angle: (i / 12) * Math.PI * 2, phase: i * 0.6 };
          root.add(th);
          return th;
        });
      }

      // ---- 21. CLOUD & IT SUPPORT: 3D Cloud Vault + Redundant Node Sync ----
      else if (mode === 'cloud') {
        actors.vault = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), mOrange);
        actors.vault.position.y = 1.0;
        root.add(actors.vault);
        actors.workstations = Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2;
          const ws = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.75), mDark);
          ws.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.77, 0.52, 0.77)), mLineWhite));
          ws.position.set(Math.cos(a) * 2.5, -1.2, Math.sin(a) * 2.2);
          root.add(ws);
          root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([ws.position, actors.vault.position]), mLineOrange));
          return ws;
        });
      }

      // ---- 23. AI AGENTS: Smooth Neural Core Sphere + Atmospheric Shell + Knowledge Slabs ----
      else if (mode === 'aiagent') {
        const coronaC = document.createElement('canvas');
        coronaC.width = coronaC.height = 256;
        const coronaCtx = coronaC.getContext('2d');
        const coronaG = coronaCtx.createRadialGradient(128, 128, 14, 128, 128, 128);
        coronaG.addColorStop(0, 'rgba(255,148,66,0.85)');
        coronaG.addColorStop(0.35, 'rgba(255,119,20,0.42)');
        coronaG.addColorStop(0.7, 'rgba(255,119,20,0.08)');
        coronaG.addColorStop(1, 'rgba(0,0,0,0)');
        coronaCtx.fillStyle = coronaG;
        coronaCtx.fillRect(0, 0, 256, 256);
        const coronaTex = new THREE.CanvasTexture(coronaC);
        coronaTex.colorSpace = THREE.SRGBColorSpace;
        actors.core = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 48), mOrange);
        actors.shell = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: coronaTex, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
        );
        actors.shell.scale.set(3.8, 3.8, 1);
        root.add(actors.core, actors.shell);
        actors.slabs = [0, 1, 2, 3].map((i) => {
          const s = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.08), mDark);
          s.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.97, 1.22, 0.09)), mLineWhite));
          s.userData = { a: (i / 4) * Math.PI * 2 };
          root.add(s);
          return s;
        });
        actors.gateRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.045, 16, 96), mOrange);
        actors.gateRing.rotation.x = Math.PI / 2;
        root.add(actors.gateRing);
      }

      // ---- 25. AI INTEGRATION: 3D Software Stack Docking Neural Module ----
      else if (mode === 'aiint') {
        actors.topPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 2.2), mDark);
        actors.topPlate.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.22, 0.3, 2.22)), mLineWhite));
        actors.botPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 2.2), mDark);
        actors.botPlate.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.22, 0.3, 2.22)), mLineWhite));
        actors.chip = new THREE.Mesh(new THREE.OctahedronGeometry(0.82, 1), mOrange);
        root.add(actors.topPlate, actors.botPlate, actors.chip);
      }

      let visible = false, raf = 0;
      const clock = new THREE.Clock();

      function resize() {
        const w = stageBox.clientWidth, h = stageBox.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      addEventListener('resize', resize);

      function tick3D() {
        raf = 0;
        if (!visible || document.hidden) return;
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;
        boost = Math.max(0, boost - dt * 1.4);

        root.rotation.y += ((mx * 0.55) - root.rotation.y) * 0.08;
        root.rotation.x += ((-my * 0.35 + 0.12) - root.rotation.x) * 0.08;

        if (mode === 'funnel') {
          actors.rings.forEach((r, i) => {
            r.rotation.z = t * (0.3 + i * 0.15);
            const focus = Math.floor(progress * 4) === i ? 1.14 : 1;
            r.scale.setScalar(focus + boost * 0.12);
          });
          actors.core.rotation.y = t * 1.2;
          actors.particles.forEach((sp) => {
            const p = (sp.userData.phase + t * (0.28 + boost * 0.45)) % 1;
            const rad = (1 - p) * 2.1 + 0.15;
            const a = sp.userData.angle + p * 6.0;
            sp.position.set(Math.cos(a) * rad, 1.8 - p * 3.7, Math.sin(a) * rad);
          });
        } else if (mode === 'meta') {
          actors.cards.forEach((c, i) => {
            const a = (i - 1) * 0.65 + Math.sin(t * 0.5 + i) * 0.15;
            c.rotation.y = -a * 0.4 + progress * 0.8;
            c.position.y = 0.25 + Math.sin(t * 1.4 + i) * 0.12;
          });
          actors.reticle.rotation.z = t * 0.35;
          actors.leads.forEach((p) => {
            const q = (p.userData.p + t * (0.35 + boost * 0.4)) % 1;
            p.position.set(Math.sin(q * 6.28) * (2.2 * (1 - q)), -1.6 + q * 3.2, Math.cos(q * 6.28) * (2.2 * (1 - q)));
          });
        } else if (mode === 'seo') {
          actors.bars.forEach(({ mesh, isWinner, baseIdx }) => {
            const targetY = isWinner ? (-1.8 + progress * 3.7) : (2.0 - baseIdx * 0.56 - (progress > 0.4 ? 0.35 : 0));
            mesh.position.y += (targetY - mesh.position.y) * 0.1;
            mesh.scale.x = isWinner ? 1.08 + boost * 0.1 : 1;
          });
          actors.crawler.position.set(Math.cos(t * 1.4) * 2.1, -1.5 + progress * 3.2, 0.8);
          actors.crawler.rotation.set(t, t * 1.2, 0);
        } else if (mode === 'localseo') {
          actors.sweep.rotation.z = -t * (1.2 + boost * 2.0);
          actors.pins.forEach((p) => {
            const bounce = Math.abs(Math.sin(t * 1.8 + p.userData.phase)) * 0.22;
            p.position.y = -0.85 + bounce;
            const s = 0.8 + ((t + p.userData.phase) % 1) * 1.6;
            p.userData.ring.scale.setScalar(s);
            p.userData.ring.material.opacity = Math.max(0, 1 - s * 0.45);
          });
        } else if (mode === 'social') {
          const activeTile = Math.floor((progress * 11.9 + t * 0.8) % 12);
          actors.tiles.forEach((m, i) => {
            const hit = i === activeTile;
            m.position.z += ((hit ? 0.65 : 0) - m.position.z) * 0.12;
            m.rotation.y = Math.sin(t * 0.6 + i * 0.3) * 0.22;
          });
          const s = 0.6 + ((t * (0.6 + boost)) % 1) * 0.8;
          actors.wave.scale.setScalar(s);
        } else if (mode === 'leads') {
          actors.gates.forEach((g, i) => { g.rotation.x = t * (0.3 + i * 0.2); });
          actors.dots.forEach((d) => {
            const q = (d.userData.t + t * (0.28 + boost * 0.35)) % 1;
            const x = -3.4 + q * 6.8;
            const y = d.userData.pass ? Math.sin(q * 6.28) * 0.25 : d.userData.yOff - Math.max(0, q - 0.35) * 3.5;
            d.position.set(x, y, Math.cos(q * 6.28 + d.userData.yOff) * 0.4);
          });
        } else if (mode === 'realestate') {
          actors.tower.rotation.y = t * 0.32 + progress * 2.2;
          const litFloors = Math.floor((0.25 + progress * 0.75) * actors.floors.length);
          actors.floors.forEach((f, idx) => {
            f.material = idx <= litFloors ? (idx >= litFloors - 1 && toggleFlag ? mOrange : mWhite) : mDark;
          });
        } else if (mode === 'content') {
          actors.hub.rotation.y = t * 0.5;
          actors.nodes.forEach((n, i) => {
            n.position.y += Math.sin(t * 1.4 + i) * 0.002;
            n.scale.setScalar(Math.floor(progress * 11) >= i ? 1.15 : 0.8);
          });
        } else if (mode === 'brand') {
          actors.rings.forEach((r, i) => { r.rotation.x += dt * (0.35 + i * 0.12); r.rotation.y += dt * 0.28; });
          actors.monogram.rotation.set(t * 0.45, t * 0.65, 0);
          actors.monogram.material = toggleFlag || activeStep >= 2 ? mOrange : mWhite;
        } else if (mode === 'motion') {
          const idx = Math.floor(((t * 0.28 + progress) % 1) * (actors.pts.length - 1));
          actors.runner.position.copy(actors.pts[idx]);
          actors.sculpt.rotation.set(t * 0.8 + progress * 4, t * 1.1, 0);
          actors.cage.rotation.set(-t * 0.5, t * 0.4, 0);
          actors.sculpt.scale.setScalar(0.85 + Math.sin(t * 2.5) * 0.18 + boost * 0.22);
        } else if (mode === 'webdev') {
          // 3D Laptop hinges smoothly open based on scroll progress + toggle
          const openAngle = Math.PI * (0.48 - clamp(progress * 0.48)); // opens from closed/semi-open to crisp 105 deg
          actors.lidPivot.rotation.x = -0.35 + openAngle * 0.8;
          actors.laptop.rotation.y = -0.35 + Math.sin(t * 0.45) * 0.18 + mx * 0.3;
          actors.holo.position.y = 0.6 + Math.sin(t * 1.6) * 0.16;
          actors.holo.visible = activeStep === 1 || !toggleFlag;

          const sctx = actors.sctx;
          sctx.fillStyle = '#09090b';
          sctx.fillRect(0, 0, 512, 320);
          sctx.fillStyle = '#18181c';
          sctx.fillRect(0, 0, 512, 30);
          sctx.fillStyle = '#ff7714';
          sctx.fillRect(14, 11, 8, 8);
          sctx.fillStyle = '#ffffff';
          sctx.font = 'bold 13px monospace';
          sctx.fillText(toggleFlag || activeStep >= 3 ? 'LIVE SITE // RESPONSIVE' : ['01 SITEMAP TREE', '02 WIREFRAME GRID', '03 LIVE CODE STREAM', '04 LAUNCH READY'][activeStep] || 'DEV', 34, 20);

          if (!toggleFlag && activeStep <= 2) {
            // Live animated code + wireframe transformation
            const codeCols = ['#ff7714', '#ffffff', '#8f8f96'];
            const lines = Math.floor((t * 4) % 12) + 4;
            for (let i = 0; i < Math.min(11, lines); i++) {
              sctx.fillStyle = codeCols[i % 3];
              sctx.fillRect(24 + (i % 3) * 14, 52 + i * 20, 70 + ((i * 53) % 140), 7);
            }
            // Right wireframe block preview
            sctx.strokeStyle = '#ff7714';
            sctx.lineWidth = 2;
            sctx.strokeRect(295, 52, 190, 230);
            sctx.fillStyle = 'rgba(255,119,20,0.22)';
            sctx.fillRect(310, 68, 160, 60);
            sctx.strokeStyle = 'rgba(255,255,255,0.45)';
            sctx.strokeRect(310, 144, 74, 116);
            sctx.strokeRect(396, 144, 74, 116);
          } else {
            // Finished responsive UI preview on laptop screen
            sctx.fillStyle = '#000000';
            sctx.fillRect(20, 44, 340, 250);
            sctx.fillStyle = '#ff7714';
            sctx.fillRect(36, 70, 110, 12);
            sctx.fillStyle = '#ffffff';
            sctx.font = 'bold 26px sans-serif';
            sctx.fillText('GROW WORLDWIDE.', 36, 118);
            sctx.fillStyle = '#ff7714';
            sctx.beginPath();
            sctx.arc(290, 180, 44, 0, Math.PI * 2);
            sctx.fill();
            // Mobile mirror beside desktop
            sctx.strokeStyle = '#ff7714';
            sctx.strokeRect(380, 58, 108, 224);
            sctx.fillStyle = '#ff7714';
            sctx.fillRect(394, 82, 80, 10);
            sctx.fillStyle = '#ffffff';
            sctx.fillRect(394, 104, 80, 55);
          }
          actors.screenTex.needsUpdate = true;
        } else if (mode === 'ecom') {
          actors.product.rotation.set(t * 0.4, t * 0.85, 0);
          actors.variants.forEach((v, i) => {
            const a = v.userData.a + t * 0.65;
            v.position.set(Math.cos(a) * 2.2, Math.sin(t + i) * 0.3, Math.sin(a) * 1.4);
            v.rotation.y = t;
          });
        } else if (mode === 'landing') {
          actors.layers.forEach((l, i) => {
            const spread = 0.65 + Math.sin(t * 1.2) * 0.15 + boost * 0.4;
            l.position.z = (i - 1.5) * spread;
            l.position.y = Math.sin(t + i * 0.6) * 0.12;
          });
        } else if (mode === 'appdev') {
          actors.phone.rotation.y = Math.sin(t * 0.6) * 0.45 + mx * 0.6;
          actors.phone.rotation.x = -0.18 + my * 0.3;
          const explode = toggleFlag ? 0.85 : 0.28 + progress * 0.55;
          actors.uiLayers.forEach((ui, i) => {
            ui.position.z = 0.16 + i * explode;
          });
        } else if (mode === 'software') {
          actors.cubes.forEach((c, i) => {
            c.rotation.set(t * (0.4 + i * 0.2), t * 0.5, 0);
            c.position.y = Math.sin(t * 1.5 + i * 1.2) * 0.24;
          });
          actors.bus.scale.y = 1 + boost * 0.2;
        } else if (mode === 'cyber') {
          actors.shieldOuter.rotation.set(t * 0.22, t * 0.35, 0);
          actors.shieldInner.rotation.y = -t * 0.45;
          actors.shieldCore.rotation.set(t * 0.9, t * 0.7, 0);
          actors.orbitLock.rotation.z = t * 0.85;
          actors.threats.forEach((th) => {
            const cycle = ((t * (0.55 + boost * 0.45) + th.userData.phase) % 1);
            // Incoming spark bounces back cleanly at shield radius ~2.3
            const dist = cycle < 0.5 ? (4.2 - (cycle * 2) * 1.9) : (2.3 + ((cycle - 0.5) * 2) * 2.1);
            const a = th.userData.angle;
            th.position.set(Math.cos(a) * dist, Math.sin(a * 2 + th.userData.phase) * 0.9, Math.sin(a) * dist);
            th.rotation.set(t * 3, t * 2, 0);
          });
        } else if (mode === 'cloud') {
          actors.vault.rotation.y = t * 0.45;
          actors.vault.scale.setScalar(1 + Math.sin(t * 2) * 0.06 + boost * 0.18);
          actors.workstations.forEach((w, i) => { w.rotation.y = t * 0.5 + i; });
        } else if (mode === 'aiagent') {
          const pulse = 1 + Math.sin(t * 2.6) * 0.08 + boost * 0.18;
          actors.core.scale.setScalar(pulse);
          actors.shell.scale.set(3.7 * pulse, 3.7 * pulse, 1);
          actors.slabs.forEach((s) => {
            const a = s.userData.a + t * 0.42;
            s.position.set(Math.cos(a) * 2.3, Math.sin(t + a) * 0.32, Math.sin(a) * 2.3);
            s.lookAt(0, 0, 0);
          });
          actors.gateRing.material = toggleFlag ? mWhite : mOrange;
          actors.gateRing.scale.setScalar(1 + Math.sin(t * 3) * 0.03);
        } else if (mode === 'aiint') {
          const gap = toggleFlag ? 0.52 : 1.05 - progress * 0.45;
          actors.topPlate.position.y = gap;
          actors.botPlate.position.y = -gap;
          actors.chip.rotation.y = t * 0.9;
          actors.chip.scale.setScalar(0.85 + (1.1 - gap) * 0.45);
        }

        renderer.render(scene, camera);
        if (!motionMQ.matches) raf = requestAnimationFrame(tick3D);
      }

      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) { clock.getDelta(); raf = requestAnimationFrame(tick3D); }
      }).observe(stageBox);
      window.addEventListener('pagehide', () => { cancelAnimationFrame(raf); renderer.dispose(); }, { once: true });
      tick3D();
    }
    return;
  }

  // ------------------------------------------------------------------
  // Canvas 2D High-FPS Interactive Visual Engines (7 Specialized Stages)
  // ------------------------------------------------------------------
  const ctx = stageCanvas.getContext('2d');
  if (!ctx) return;
  let cw = 0, ch = 0, visible = false, raf2d = 0;

  function resize2D() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    cw = stageBox.clientWidth || 640;
    ch = stageBox.clientHeight || 480;
    stageCanvas.width = Math.round(cw * dpr);
    stageCanvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize2D();
  addEventListener('resize', resize2D);

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function render2D(now) {
    raf2d = 0;
    if (!visible || document.hidden) return;
    const t = now * 0.001;
    boost = Math.max(0, boost - 0.02);

    ctx.clearRect(0, 0, cw, ch);
    // Subtle precision coordinate grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 32; x < cw; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    for (let y = 32; y < ch; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }

    // 1. GOOGLE ADS: Search Intent Prism & Conversion Capture
    if (mode === 'gads') {
      const px = cw * 0.48, py = ch * 0.5;
      const queries = ['"agency near me"', '"hire marketing"', '"free template"', '"book call today"', '"seo pricing"'];
      queries.forEach((q, i) => {
        const y0 = ch * (0.22 + i * 0.14);
        const good = i !== 2;
        const p = ((t * 0.42 + i * 0.19) % 1);
        const bx = p * px;
        ctx.strokeStyle = good ? 'rgba(255,119,20,0.45)' : 'rgba(255,255,255,0.16)';
        ctx.beginPath(); ctx.moveTo(24, y0); ctx.lineTo(px - 28, py); ctx.stroke();

        ctx.fillStyle = good ? '#ff7714' : '#71717a';
        ctx.font = '11px Mono, monospace';
        ctx.fillText(q, 24, y0 - 8);

        ctx.beginPath();
        ctx.arc(24 + bx * 0.9, y0 + (py - y0) * p, good ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (good) {
          ctx.strokeStyle = '#ff7714';
          ctx.beginPath(); ctx.moveTo(px + 28, py); ctx.lineTo(cw - 48, py + (i - 2) * 26); ctx.stroke();
        }
      });
      ctx.fillStyle = '#141418'; ctx.strokeStyle = '#ff7714'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py - 54); ctx.lineTo(px + 44, py + 38); ctx.lineTo(px - 44, py + 38); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText('INTENT', px, py + 12); ctx.textAlign = 'left';
    }

    // 2. EMAIL MARKETING: Segmented Drip Sequences
    else if (mode === 'email') {
      const cols = [0.22, 0.5, 0.78];
      const names = ['WELCOME', 'EDUCATE', 'FOLLOW-UP'];
      cols.forEach((cx, i) => {
        const x = cw * cx, y = ch * 0.5;
        ctx.strokeStyle = i <= activeStep ? '#ff7714' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.5;
        roundRect(ctx, x - 56, y - 34, 112, 68, 14);
        ctx.fillStyle = '#121216'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText(names[i], x, y + 4);
      });
      ctx.textAlign = 'left';
      for (let p = 0; p < 8; p++) {
        const k = ((t * (0.38 + boost * 0.4) + p * 0.125) % 1);
        ctx.fillStyle = p % 2 === 0 ? '#ff7714' : '#ffffff';
        ctx.beginPath();
        ctx.arc(cw * 0.12 + k * cw * 0.76, ch * 0.5 + Math.sin(k * 9 + p) * 26, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. GRAPHIC DESIGN: Vector Bezier Paths, Typography Grid & Colour Swatches
    else if (mode === 'graphic') {
      const cx = cw * 0.5, cy = ch * 0.48;
      // Golden ratio circles & Bezier spline
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(cx - 40, cy, 88, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 46, cy - 12, 64, 0, Math.PI * 2); ctx.stroke();

      const bend = Math.sin(t * 1.4) * 65;
      ctx.strokeStyle = '#ff7714'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 120, cy + 50);
      ctx.bezierCurveTo(cx - 40, cy - 95 + bend, cx + 60, cy + 95 - bend, cx + 130, cy - 45);
      ctx.stroke();

      // Anchor tangent handles + nodes
      if (!toggleFlag) {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx - 120, cy + 50); ctx.lineTo(cx - 40, cy - 95 + bend);
        ctx.moveTo(cx + 130, cy - 45); ctx.lineTo(cx + 60, cy + 95 - bend);
        ctx.stroke();
        ctx.setLineDash([]);
        [[cx - 120, cy + 50], [cx - 40, cy - 95 + bend], [cx + 60, cy + 95 - bend], [cx + 130, cy - 45]].forEach(([hx, hy], idx) => {
          ctx.fillStyle = idx === 1 || idx === 2 ? '#ffffff' : '#ff7714';
          ctx.fillRect(hx - 4, hy - 4, 8, 8);
        });
      }

      // Colour Swatch Strip
      [['#000000', 'VOID'], ['#ff7714', 'ACCENT'], ['#ffffff', 'PURE'], ['#1a1a1f', 'CHARCOAL']].forEach(([hex, lbl], i) => {
        const sx = cw * 0.22 + i * 74, sy = ch * 0.74;
        ctx.fillStyle = hex; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
        roundRect(ctx, sx, sy, 56, 36, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a1a1aa'; ctx.font = '9px Mono, monospace';
        ctx.fillText(lbl, sx, sy + 50);
      });
    }

    // 4. VIDEO EDITING: Multi-track NLE Timeline, Razor Cuts & Colour Grading
    else if (mode === 'video') {
      const padX = 28, trackW = cw - 56;
      // Preview Monitor Frame
      const monW = Math.min(340, cw * 0.56), monH = monW * 0.52;
      const mx0 = (cw - monW) * 0.5, my0 = 56;
      roundRect(ctx, mx0, my0, monW, monH, 12);
      ctx.fillStyle = '#0c0c10'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.stroke();
      // Split Log-vs-Graded Cinema wipe
      const splitX = mx0 + monW * (0.5 + Math.sin(t * 0.9) * 0.32);
      ctx.save();
      ctx.beginPath(); ctx.rect(mx0, my0, splitX - mx0, monH); ctx.clip();
      ctx.fillStyle = '#26262a'; ctx.fillRect(mx0, my0, monW, monH);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.rect(splitX, my0, mx0 + monW - splitX, monH); ctx.clip();
      const g = ctx.createLinearGradient(mx0, my0, mx0 + monW, my0 + monH);
      g.addColorStop(0, '#140800'); g.addColorStop(0.55, '#ff7714'); g.addColorStop(1, '#050507');
      ctx.fillStyle = g; ctx.fillRect(mx0, my0, monW, monH);
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(splitX, my0); ctx.lineTo(splitX, my0 + monH); ctx.stroke();
      ctx.fillStyle = '#ff7714'; ctx.font = 'bold 10px Mono, monospace';
      ctx.fillText('LOG', mx0 + 12, my0 + 20);
      ctx.fillText('FDM LUT · REC.709', mx0 + monW - 128, my0 + 20);

      // Multi-Track Timeline (V2, V1, A1)
      const baseY = my0 + monH + 30;
      const tracks = [
        { label: 'V2', clips: [[0.08, 0.24], [0.42, 0.28], [0.76, 0.18]], color: '#ffffff' },
        { label: 'V1', clips: [[0.02, 0.35], [0.39, 0.33], [0.74, 0.24]], color: '#ff7714' },
        { label: 'A1', clips: [[0.02, 0.96]], color: '#27272d' }
      ];
      tracks.forEach((tr, r) => {
        const y = baseY + r * 36;
        ctx.fillStyle = '#8f8f96'; ctx.font = '10px Mono, monospace'; ctx.fillText(tr.label, padX, y + 18);
        tr.clips.forEach(([s, len]) => {
          const cx0 = padX + 26 + s * (trackW - 26);
          const cw0 = len * (trackW - 26);
          roundRect(ctx, cx0, y, cw0, 24, 5);
          ctx.fillStyle = tr.color; ctx.globalAlpha = r === 2 ? 0.75 : 0.88; ctx.fill(); ctx.globalAlpha = 1;
          if (r === 2) {
            ctx.fillStyle = '#ff7714';
            for (let wx = cx0 + 6; wx < cx0 + cw0 - 6; wx += 5) {
              const amp = 4 + Math.abs(Math.sin(wx * 0.13 + t * 2)) * 12;
              ctx.fillRect(wx, y + 12 - amp * 0.5, 2, amp);
            }
          }
        });
      });
      // Sweeping Orange Playhead
      const headX = padX + 26 + ((t * (0.24 + boost * 0.25)) % 1) * (trackW - 26);
      ctx.strokeStyle = '#ff7714'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(headX, baseY - 12); ctx.lineTo(headX, baseY + 110); ctx.stroke();
    }

    // 5. AI AUTOMATION: Interconnected Workflow Bus (Enquiry -> AI -> CRM -> Follow-up)
    else if (mode === 'aiauto') {
      const nodes = [
        { x: 0.18, y: 0.36, label: 'ENQUIRY' },
        { x: 0.44, y: 0.36, label: 'AI TRIAGE' },
        { x: 0.72, y: 0.36, label: 'CRM UPDATE' },
        { x: 0.44, y: 0.68, label: 'HUMAN REVIEW' },
        { x: 0.78, y: 0.68, label: 'FOLLOW-UP' }
      ];
      const edges = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]];
      edges.forEach(([a, b], idx) => {
        const ax = cw * nodes[a].x, ay = ch * nodes[a].y;
        const bx = cw * nodes[b].x, by = ch * nodes[b].y;
        ctx.strokeStyle = 'rgba(255,119,20,0.45)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        const k = (t * (0.55 + boost * 0.5) + idx * 0.21) % 1;
        ctx.fillStyle = '#ff7714';
        ctx.beginPath(); ctx.arc(ax + (bx - ax) * k, ay + (by - ay) * k, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      nodes.forEach((n, i) => {
        const x = cw * n.x, y = ch * n.y;
        roundRect(ctx, x - 54, y - 22, 108, 44, 10);
        ctx.fillStyle = '#121216'; ctx.fill();
        ctx.strokeStyle = i <= activeStep + 1 ? '#ff7714' : 'rgba(255,255,255,0.28)';
        ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText(n.label, x, y + 4);
      });
      ctx.textAlign = 'left';
    }

    // 6. AI CHATBOTS: Conversational Dialogue & Human Handover
    else if (mode === 'aichat') {
      const msgs = [
        { side: 0, text: 'Pricing & Ahmedabad visit?', y: 0.28 },
        { side: 1, text: 'Instant FAQ matched · Sending floor plan', y: 0.43 },
        { side: 0, text: 'Need custom commercial quote', y: 0.58 },
        { side: 1, text: 'Handing off to Fenil Specialist ->', y: 0.73, orange: true }
      ];
      msgs.forEach((m, idx) => {
        const vis = idx <= activeStep || (t * 0.7) % 4 > idx;
        if (!vis) return;
        const bx = m.side === 0 ? cw * 0.14 : cw * 0.34;
        const by = ch * m.y;
        roundRect(ctx, bx, by, cw * 0.52, 42, 14);
        ctx.fillStyle = m.orange ? '#ff7714' : '#16161b';
        ctx.fill();
        ctx.strokeStyle = m.orange ? '#ff7714' : 'rgba(255,255,255,0.18)';
        ctx.stroke();
        ctx.fillStyle = m.orange ? '#000000' : '#ffffff';
        ctx.font = '11px DM, sans-serif';
        ctx.fillText(m.text, bx + 14, by + 25);
      });
    }

    // 7. CRM AUTOMATION: 4-Stage Pipeline Lanes + Automated Reminders
    else if (mode === 'crm') {
      const cols = ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'];
      const colW = (cw - 80) / 4;
      cols.forEach((name, i) => {
        const x = 32 + i * (colW + 6);
        roundRect(ctx, x, 74, colW, ch - 138, 12);
        ctx.fillStyle = '#0d0d11'; ctx.fill();
        ctx.strokeStyle = i === activeStep ? '#ff7714' : 'rgba(255,255,255,0.14)';
        ctx.stroke();
        ctx.fillStyle = i === activeStep ? '#ff7714' : '#a1a1aa';
        ctx.font = 'bold 10px Mono, monospace';
        ctx.fillText(name, x + 12, 96);
      });
      for (let l = 0; l < 6; l++) {
        const prog = (t * (0.22 + boost * 0.3) + l * 0.17) % 1;
        const lx = 48 + prog * (cw - 110);
        const ly = 136 + (l % 4) * 52;
        roundRect(ctx, lx - 18, ly, 42, 24, 999);
        ctx.fillStyle = l % 2 === 0 ? '#ff7714' : '#ffffff';
        ctx.fill();
      }
    }

    if (!motionMQ.matches) raf2d = requestAnimationFrame(render2D);
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf2d) raf2d = requestAnimationFrame(render2D);
  }).observe(stageBox);
  if (motionMQ.matches) render2D(0);
})();
