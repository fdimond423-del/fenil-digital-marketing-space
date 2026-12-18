'use strict';
(() => {
  const { one, many, clamp, motionMQ, smallMQ, finePointerMQ } = window.FDM || {};
  if (!one) return;

  const THREE = window.THREE;
  const odyssey = one('.odyssey');
  const detailHero = one('.hero.detail');

  // ------------------------------------------------------------------
  // Shared Three.js Space Scene Helper (used on Home Odyssey & Detail Hero)
  // ------------------------------------------------------------------
  function initSpaceCanvas(canvas, options = {}) {
    if (!canvas) return null;
    const isDetail = Boolean(options.isDetail);
    const accentHex = options.accent || '#ff7714';
    let renderer = null;

    if (THREE) {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: !smallMQ.matches,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch {
        renderer = null;
      }
    }

    // Fallback 2D canvas starfield if WebGL unavailable
    if (!renderer || !THREE) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      let w = 0, h = 0, pts = [], active = true, raf = 0;
      const resize = () => {
        const dpr = Math.min(1.5, devicePixelRatio || 1);
        w = canvas.clientWidth || innerWidth;
        h = canvas.clientHeight || innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pts = Array.from({ length: Math.floor((w * h) / 6800) }, () => ({
          x: Math.random() * w, y: Math.random() * h, z: 0.2 + Math.random() * 0.8, p: Math.random() * 6
        }));
      };
      const draw = (t) => {
        raf = 0;
        if (!active || document.hidden) return;
        ctx.clearRect(0, 0, w, h);
        for (const s of pts) {
          ctx.globalAlpha = 0.25 + 0.5 * s.z * (0.6 + 0.4 * Math.sin(t * 0.0015 + s.p));
          ctx.fillStyle = s.p > 5.3 ? accentHex : '#ffffff';
          ctx.beginPath();
          ctx.arc(s.x, (s.y + t * 0.008 * s.z) % h, 0.5 + s.z * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!motionMQ.matches) raf = requestAnimationFrame(draw);
      };
      resize();
      addEventListener('resize', resize);
      new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active && !raf) raf = requestAnimationFrame(draw); }).observe(canvas);
      raf = requestAnimationFrame(draw);
      return { setProgress() {}, setPointer() {} };
    }

    const dprCap = smallMQ.matches ? 1.35 : 1.75;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    renderer.setClearColor(0x000000, isDetail ? 0 : 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
    camera.position.set(0, 0, 14);

    // 1. Multi-depth 3D Starfield + Space Dust with GLSL Shader
    const starCount = smallMQ.matches ? 750 : 1850;
    const positions = new Float32Array(starCount * 3);
    const scales = new Float32Array(starCount);
    const tints = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 2] = -Math.random() * 72 + 6;
      scales[i] = 0.4 + Math.random() * 2.2;
      tints[i] = Math.random() < 0.16 ? 1.0 : 0.0;
      phases[i] = Math.random() * 6.283;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    starGeo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uWarp: { value: 0 },
        uDpr: { value: Math.min(devicePixelRatio || 1, dprCap) },
        uAccent: { value: new THREE.Color(accentHex) }
      },
      vertexShader: `
        attribute float aScale;
        attribute float aTint;
        attribute float aPhase;
        uniform float uTime;
        uniform float uWarp;
        uniform float uDpr;
        varying float vAlpha;
        varying float vTint;
        void main() {
          vec3 pos = position;
          pos.z = mod(pos.z + uTime * (0.28 + uWarp * 14.0), 74.0) - 68.0;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase);
          float depthFade = smoothstep(-70.0, -4.0, mv.z);
          vAlpha = twinkle * depthFade * (0.42 + 0.58 * clamp(aScale / 2.6, 0.0, 1.0));
          vTint = aTint;
          gl_PointSize = aScale * uDpr * (16.0 / max(1.5, -mv.z)) * (1.0 + uWarp * 1.4);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uAccent;
        varying float vAlpha;
        varying float vTint;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.0, d);
          vec3 col = mix(vec3(1.0), uAccent, vTint * 0.85);
          gl_FragColor = vec4(col, core * core * vAlpha);
        }
      `
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Procedural Orange Atmospheric Planet + Solar Rim Shader (Home hero only; detail uses real planet photo)
    let planetGroup = null;
    let planetMat = null;

    if (!isDetail) {
      planetGroup = new THREE.Group();
      planetGroup.position.set(3.8, -0.35, -8.5);

      planetMat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uOrange: { value: new THREE.Color('#ff7714') },
          uDeep: { value: new THREE.Color('#3b1200') },
          uBright: { value: new THREE.Color('#ffd09e') }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPos;
          varying vec3 vView;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPos = position;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uOrange;
          uniform vec3 uDeep;
          uniform vec3 uBright;
          varying vec3 vNormal;
          varying vec3 vPos;
          varying vec3 vView;

          float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
          float noise(vec3 p){
            vec3 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
              mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y),
              f.z
            );
          }
          float fbm(vec3 p){
            float v = 0.0, a = 0.5;
            for(int i=0;i<4;i++){ v += a * noise(p); p *= 2.05; a *= 0.5; }
            return v;
          }
          void main() {
            vec3 n = normalize(vNormal);
            vec3 v = normalize(vView);
            float rim = pow(1.0 - max(0.0, dot(n, v)), 2.6);
            float swirl = fbm(vPos * 1.15 + vec3(uTime * 0.045, -uTime * 0.025, uTime * 0.03));
            float bands = fbm(vPos * 2.4 + vec3(swirl * 1.4));
            vec3 col = mix(uDeep, uOrange, smoothstep(0.22, 0.78, bands));
            col = mix(col, uBright, rim * 0.85 + smoothstep(0.75, 0.96, swirl) * 0.25);
            gl_FragColor = vec4(col, 0.85);
          }
        `
      });
      const planet = new THREE.Mesh(new THREE.SphereGeometry(4.9, 48, 48), planetMat);
      planetGroup.add(planet);

      // Soft outer corona glow ring
      const coronaGeo = new THREE.RingGeometry(4.9, 6.2, 64);
      const coronaMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOrange: { value: new THREE.Color('#ff7714') } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform vec3 uOrange;
          varying vec2 vUv;
          void main(){
            float d = length(vUv - 0.5) * 2.0;
            float ring = smoothstep(1.0, 0.76, d) * smoothstep(0.68, 0.84, d);
            gl_FragColor = vec4(uOrange, ring * 0.42);
          }
        `
      });
      planetGroup.add(new THREE.Mesh(coronaGeo, coronaMat));
      scene.add(planetGroup);
    }

    let visible = true, raf = 0, mx = 0, my = 0, tmx = 0, tmy = 0, scrollP = 0;

    function resize() {
      const w = canvas.clientWidth || innerWidth;
      const h = canvas.clientHeight || innerHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    const clock = new THREE.Clock();
    function renderFrame() {
      raf = 0;
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;

      // Warp intensity peaks during visor penetration (0.18..0.38)
      const diveWarp = !isDetail ? Math.sin(clamp((scrollP - 0.12) / 0.26) * Math.PI) * 1.45 : 0;

      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uWarp.value = diveWarp;

      camera.position.x = mx * 0.85;
      camera.position.y = -my * 0.65;
      camera.position.z = 14 - (isDetail ? 0 : scrollP * 3.5);
      camera.lookAt(0, 0, -8);

      if (planetGroup && planetMat) {
        planetMat.uniforms.uTime.value = elapsed;
        planetGroup.rotation.y = elapsed * 0.03;
        const fadeOut = 1 - clamp((scrollP - 0.14) / 0.18);
        planetGroup.visible = !smallMQ.matches && fadeOut > 0.02;
        planetGroup.position.x = 3.8 + mx * 0.4;
        planetGroup.position.y = -0.35 - my * 0.25 - scrollP * 2.5;
        planetGroup.scale.setScalar(1 + scrollP * 1.2);
      }

      renderer.render(scene, camera);
      if (!motionMQ.matches) raf = requestAnimationFrame(renderFrame);
    }

    resize();
    addEventListener('resize', () => { resize(); if (!raf && visible) renderFrame(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(renderFrame);
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(renderFrame); });
    window.addEventListener('pagehide', () => { cancelAnimationFrame(raf); renderer.dispose(); }, { once: true });
    renderFrame();

    return {
      setProgress(p) { scrollP = p; },
      setPointer(nx, ny) { tmx = nx; tmy = ny; }
    };
  }

  // ------------------------------------------------------------------
  // Detail Pages: Lightweight Three.js Starfield + Real Planet Parallax
  // ------------------------------------------------------------------
  if (!odyssey && detailHero) {
    const heroCanvas = one('.hero-gl', detailHero);
    const planetImg = one('.detail-planet img', detailHero);
    const space = initSpaceCanvas(heroCanvas, {
      isDetail: true,
      accent: detailHero.dataset.accent || '#ff7714'
    });
    if (!motionMQ.matches) {
      let pmx = 0, pmy = 0, tpx = 0, tpy = 0, dRaf = 0;
      const tickDetailPlanet = (now) => {
        dRaf = 0;
        if (document.hidden) return;
        pmx += (tpx - pmx) * 0.06;
        pmy += (tpy - pmy) * 0.06;
        if (planetImg) {
          const driftY = Math.sin(now * 0.0007) * 8;
          planetImg.style.transform = `translate3d(${(pmx * -24).toFixed(1)}px,${(driftY + pmy * -16).toFixed(1)}px,0) scale(1.04)`;
        }
        dRaf = requestAnimationFrame(tickDetailPlanet);
      };
      if (finePointerMQ.matches) {
        window.addEventListener('pointermove', (ev) => {
          tpx = ev.clientX / innerWidth - 0.5;
          tpy = ev.clientY / innerHeight - 0.5;
          space?.setPointer(tpx, tpy);
        }, { passive: true });
      }
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !dRaf) dRaf = requestAnimationFrame(tickDetailPlanet);
      }).observe(detailHero);
      dRaf = requestAnimationFrame(tickDetailPlanet);
    }
    return;
  }

  if (!odyssey) return;

  // ------------------------------------------------------------------
  // HOME ODYSSEY: Astronaut Depth + Visor Reflection + Scroll Dive + Moon Scrub
  // ------------------------------------------------------------------
  const spaceCanvas = one('.space-gl', odyssey);
  let spaceScene = null;
  const bootSpaceScene = () => {
    if (spaceScene) return;
    spaceScene = initSpaceCanvas(spaceCanvas, { isDetail: false, accent: '#ff7714' });
    spaceScene?.setProgress(lastProgress);
    if (pointerX || pointerY) spaceScene?.setPointer(pointerX, pointerY);
  };
  if (document.documentElement.classList.contains('intro-skip')) {
    requestAnimationFrame(bootSpaceScene);
  } else {
    // Wait until loader has smoothly assembled the FDM logo before compiling hero WebGL shaders
    setTimeout(() => requestAnimationFrame(bootSpaceScene), 1050);
  }

  const astroRig = one('.astronaut-rig', odyssey);
  const astroCard = one('.astronaut-card', odyssey);
  const visorCanvas = one('.visor-gl', odyssey);
  const visorPortal = one('.visor-portal', odyssey);
  const heroLayer = one('.hero-layer', odyssey);
  const heroIntro = one('.intro', heroLayer);
  const heroBase = one('.hero-base', heroLayer);
  const tourLayer = one('.tour-layer', odyssey);
  const moonFlight = one('.moon-flight', odyssey);
  const scrubVideo = one('.scrub-video', moonFlight);
  const scrubCanvas = one('.scrub-canvas', moonFlight);
  const scrubCtx = scrubCanvas?.getContext('2d');

  const frames = many('.frame', tourLayer);
  const chapters = many('.chapter', tourLayer);
  const toggleBtn = one('.play-toggle', tourLayer);
  const skipBtn = one('.skip', tourLayer);

  // Moving Light Reflections on Astronaut Helmet Visor
  let visorCtx = visorCanvas?.getContext('2d') || null;
  let pointerX = 0, pointerY = 0, smoothPX = 0, smoothPY = 0;

  function sizeVisor() {
    if (!visorCanvas) return;
    visorCanvas.width = 320;
    visorCanvas.height = 380;
  }
  sizeVisor();

  let astroAnimId = 0;
  function animateAstronaut(now) {
    astroAnimId = 0;
    if (document.hidden || motionMQ.matches) return;
    smoothPX += (pointerX - smoothPX) * 0.075;
    smoothPY += (pointerY - smoothPY) * 0.075;

    const t = now * 0.001;
    const floatY = Math.sin(t * 0.85) * 9;
    const floatX = Math.cos(t * 0.52) * 4;
    const rotY = smoothPX * 8.5;
    const rotX = -smoothPY * 6.5;

    if (astroCard) {
      astroCard.style.transform = `perspective(1200px) translate3d(${(floatX + smoothPX * -16).toFixed(1)}px,${(floatY + smoothPY * -10).toFixed(1)}px,0) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    }

    if (visorCtx && visorCanvas) {
      const w = visorCanvas.width, h = visorCanvas.height;
      visorCtx.clearRect(0, 0, w, h);

      // Sweeping orbital reflection arc across curved helmet glass
      const sweep = ((t * 0.22 + smoothPX * 0.45) % 1.8) - 0.4;
      const gx = w * (0.28 + sweep * 0.52 + smoothPX * 0.25);
      const gy = h * (0.28 + smoothPY * 0.22);

      const glint = visorCtx.createLinearGradient(gx - 90, gy - 140, gx + 110, gy + 150);
      glint.addColorStop(0, 'rgba(255,255,255,0)');
      glint.addColorStop(0.42, 'rgba(255,148,66,0.14)');
      glint.addColorStop(0.5, 'rgba(255,255,255,0.42)');
      glint.addColorStop(0.58, 'rgba(255,119,20,0.22)');
      glint.addColorStop(1, 'rgba(255,119,20,0)');
      visorCtx.fillStyle = glint;
      visorCtx.fillRect(0, 0, w, h);

      // Horizon orange planet arc reflected along lower visor
      const arc = visorCtx.createRadialGradient(w * (0.52 + smoothPX * 0.14), h * 0.92, 16, w * 0.52, h * 0.78, w * 0.65);
      arc.addColorStop(0, 'rgba(255,119,20,0.34)');
      arc.addColorStop(0.55, 'rgba(255,160,90,0.12)');
      arc.addColorStop(1, 'rgba(0,0,0,0)');
      visorCtx.fillStyle = arc;
      visorCtx.fillRect(0, 0, w, h);
    }

    if (astroVisible) astroAnimId = requestAnimationFrame(animateAstronaut);
  }

  let astroVisible = true;
  if (finePointerMQ.matches && !motionMQ.matches) {
    window.addEventListener('pointermove', (ev) => {
      pointerX = ev.clientX / innerWidth - 0.5;
      pointerY = ev.clientY / innerHeight - 0.5;
      spaceScene?.setPointer(pointerX, pointerY);
    }, { passive: true });
  }
  new IntersectionObserver(([e]) => {
    astroVisible = e.isIntersecting;
    if (astroVisible && !astroAnimId && !motionMQ.matches) astroAnimId = requestAnimationFrame(animateAstronaut);
  }).observe(odyssey);
  if (!motionMQ.matches) astroAnimId = requestAnimationFrame(animateAstronaut);

  // ------------------------------------------------------------------
  // Scroll-Synced Video + Canvas Frame Cache (Reversible & 60 FPS Smooth!)
  // ------------------------------------------------------------------
  let videoLoading = false;
  let videoReady = false;
  let cachedFrames = [];
  let cacheBuilding = false;
  let lastFrameIdx = -1;
  let desiredTime = 0;

  function sizeScrubCanvas() {
    if (!scrubCanvas) return;
    const dpr = Math.min(devicePixelRatio || 1, smallMQ.matches ? 1.25 : 1.75);
    scrubCanvas.width = Math.round((moonFlight.clientWidth || innerWidth) * dpr);
    scrubCanvas.height = Math.round((moonFlight.clientHeight || innerHeight) * dpr);
    lastFrameIdx = -1;
  }
  sizeScrubCanvas();
  addEventListener('resize', sizeScrubCanvas);

  function drawCoverFrame(img) {
    if (!scrubCtx || !scrubCanvas) return;
    const cw = scrubCanvas.width, ch = scrubCanvas.height;
    const scale = Math.max(cw / img.width, ch / img.height);
    const dw = img.width * scale, dh = img.height * scale;
    const ox = (cw - dw) * 0.73; // keep focal point on moon at 73%
    const oy = (ch - dh) * 0.5;
    scrubCtx.drawImage(img, ox, oy, dw, dh);
  }

  async function buildFrameCache() {
    if (cacheBuilding || motionMQ.matches || !scrubVideo) return;
    cacheBuilding = true;
    try {
      const srcUrl = scrubVideo.currentSrc || one('source', scrubVideo)?.src;
      if (!srcUrl) return;
      const v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.src = srcUrl;
      await new Promise((res) => {
        if (v.readyState >= 2) return res();
        v.addEventListener('loadeddata', res, { once: true });
        v.addEventListener('error', res, { once: true });
        v.load();
      });
      if (!isFinite(v.duration) || !v.videoWidth) return;

      const count = smallMQ.matches ? 38 : 64;
      const maxW = smallMQ.matches ? 560 : 960;
      const sc = Math.min(1, maxW / v.videoWidth);
      const fw = Math.round(v.videoWidth * sc), fh = Math.round(v.videoHeight * sc);
      const out = [];

      for (let i = 0; i < count; i++) {
        await new Promise((res) => {
          const timer = setTimeout(res, 700);
          v.addEventListener('seeked', () => { clearTimeout(timer); res(); }, { once: true });
          v.currentTime = (i / (count - 1)) * (v.duration - 0.04);
        });
        const c = document.createElement('canvas');
        c.width = fw;
        c.height = fh;
        c.getContext('2d').drawImage(v, 0, 0, fw, fh);
        out.push(c);
      }
      cachedFrames = out;
      moonFlight.classList.add('has-frames');
      lastFrameIdx = -1;
      syncMoonTimeline(moonCurrentProgress);
    } catch {}
  }

  function loadScrubVideo() {
    if (videoLoading || motionMQ.matches || !scrubVideo) return;
    videoLoading = true;
    many('source', scrubVideo).forEach((el) => {
      if (!el.src && el.dataset.src) el.src = el.dataset.src;
    });
    scrubVideo.load();
  }

  function seekRawVideo() {
    if (!videoReady || !scrubVideo || scrubVideo.seeking || motionMQ.matches || !isFinite(scrubVideo.duration)) return;
    const t = desiredTime * (scrubVideo.duration - 0.05);
    if (Math.abs(scrubVideo.currentTime - t) > 0.03) scrubVideo.currentTime = t;
  }

  scrubVideo?.addEventListener('loadeddata', () => {
    videoReady = true;
    moonFlight?.classList.add('has-video');
    seekRawVideo();
    setTimeout(buildFrameCache, 350);
  }, { once: true });
  scrubVideo?.addEventListener('seeked', seekRawVideo);

  let moonCurrentProgress = 0;
  let activeChapter = -1;

  function syncMoonTimeline(mp) {
    moonCurrentProgress = mp;
    if (cachedFrames.length) {
      const idx = Math.round(mp * (cachedFrames.length - 1));
      if (idx !== lastFrameIdx) {
        drawCoverFrame(cachedFrames[idx]);
        lastFrameIdx = idx;
      }
    } else {
      desiredTime = mp;
      seekRawVideo();
    }

    const j = Math.min(3, Math.floor(mp * 4));
    if (j !== activeChapter) {
      frames.forEach((el, n) => {
        el.classList.toggle('active', j === n);
        el.setAttribute('aria-hidden', String(j !== n));
      });
      chapters.forEach((el, n) => {
        el.classList.toggle('active', j === n);
        el.setAttribute('aria-pressed', String(j === n));
      });
      if (skipBtn) skipBtn.textContent = j === 3 ? 'Continue to Services' : 'Skip tour';
      activeChapter = j;
    }
    chapters.forEach((el, n) => {
      el.style.setProperty('--progress', clamp(mp * 4 - n, n === j ? 0.05 : 0).toFixed(3));
    });
  }

  // ------------------------------------------------------------------
  // Master Bidirectional Scroll Curve across .odyssey
  // ------------------------------------------------------------------
  let lastProgress = 0;
  function updateOdyssey() {
    const total = Math.max(1, odyssey.offsetHeight - innerHeight);
    const top = -odyssey.getBoundingClientRect().top;
    const p = clamp(top / total);
    lastProgress = p;

    spaceScene?.setProgress(p);

    if (p > 0.04) loadScrubVideo();

    // 1) Hero UI departs cleanly (p: 0 -> 0.14)
    const heroExit = motionMQ.matches ? (p > 0.2 ? 1 : 0) : clamp(p / 0.14);
    if (heroIntro) {
      heroIntro.style.opacity = (1 - heroExit).toFixed(3);
      heroIntro.style.transform = motionMQ.matches ? 'none' : `translate3d(0,${(-heroExit * 68).toFixed(1)}px,0) scale(${(1 - heroExit * 0.04).toFixed(4)})`;
    }
    if (heroBase) heroBase.style.opacity = clamp(1 - heroExit * 2.2).toFixed(3);
    heroLayer?.classList.toggle('is-away', heroExit > 0.65);

    // 2) Camera pushes toward astronaut & dives through helmet reflection (p: 0 -> 0.30)
    const zoomPhase = clamp(p / 0.29);
    const easedZoom = zoomPhase * zoomPhase * (1.8 - 0.8 * zoomPhase);
    const astroScale = motionMQ.matches ? 1 : 1 + easedZoom * 2.45;
    const astroAlpha = 1 - clamp((p - 0.21) / 0.09);
    if (astroRig) {
      astroRig.style.opacity = astroAlpha.toFixed(3);
      astroRig.style.transform = motionMQ.matches ? 'none' : `scale(${astroScale.toFixed(4)})`;
      astroRig.style.visibility = astroAlpha > 0.01 ? 'visible' : 'hidden';
    }

    // Visor optical iris bloom peaking cleanly at p = 0.23 and vanishing by p = 0.32
    if (visorPortal) {
      const portalBell = Math.sin(clamp((p - 0.15) / 0.16) * Math.PI);
      visorPortal.style.opacity = motionMQ.matches ? '0' : (portalBell * 0.78).toFixed(3);
      visorPortal.style.transform = `scale(${(0.7 + portalBell * 0.9).toFixed(3)})`;
    }

    // 3) Outer Space & Moon Flight enters seamlessly (p: 0.24 -> 0.35)
    const moonEnter = clamp((p - 0.24) / 0.11);
    const moonOutroScale = 1 + clamp((p - 0.92) / 0.08) * 0.12;
    if (moonFlight) {
      moonFlight.style.opacity = moonEnter.toFixed(3);
      moonFlight.style.transform = motionMQ.matches ? 'none' : `scale(${moonOutroScale.toFixed(4)})`;
    }

    // Tour UI fades in cleanly AFTER visor portal dissolves (p: 0.32 -> 0.38)
    const tourEnter = clamp((p - 0.32) / 0.06);
    if (tourLayer) {
      tourLayer.style.opacity = tourEnter.toFixed(3);
      tourLayer.classList.toggle('is-active', tourEnter > 0.2);
    }

    // 4) Sync Moon video & 4 Tour Chapters (p: 0.32 -> 0.96)
    const moonProgress = clamp((p - 0.32) / 0.64);
    syncMoonTimeline(moonProgress);
  }

  window.FDM.onScroll(updateOdyssey);
  addEventListener('resize', updateOdyssey);
  updateOdyssey();

  // ------------------------------------------------------------------
  // Auto-Glide Playback + Chapter Navigation (Never locks user scroll!)
  // ------------------------------------------------------------------
  let autoPlaying = false;
  let autoRaf = 0;

  function stopAutoTour() {
    if (!autoPlaying) return;
    autoPlaying = false;
    cancelAnimationFrame(autoRaf);
    tourLayer?.classList.remove('playing');
    toggleBtn?.setAttribute('aria-label', 'Play tour');
  }

  function tourOffsetFor(moonProgress) {
    const start = odyssey.offsetTop;
    const total = Math.max(1, odyssey.offsetHeight - innerHeight);
    return start + total * (0.32 + moonProgress * 0.64);
  }

  function startAutoTour(fromStart = false) {
    loadScrubVideo();
    autoPlaying = true;
    tourLayer?.classList.add('playing');
    toggleBtn?.setAttribute('aria-label', 'Pause tour');

    const startMP = fromStart || moonCurrentProgress >= 0.985 ? 0 : moonCurrentProgress;
    const startY = window.scrollY;
    const enterY = tourOffsetFor(startMP);
    const endY = tourOffsetFor(1);
    const remainingDuration = Math.max(1800, (1 - startMP) * 19000);
    const needIntroScroll = Math.abs(startY - enterY) > 120 && fromStart;
    const leadMs = needIntroScroll ? 1100 : 0;
    const t0 = performance.now();

    function step(now) {
      if (!autoPlaying) return;
      const elapsed = now - t0;
      if (elapsed < leadMs) {
        const k = elapsed / leadMs;
        const ease = 1 - Math.pow(1 - k, 3);
        window.scrollTo(0, startY + (enterY - startY) * ease);
      } else {
        const tp = clamp((elapsed - leadMs) / remainingDuration);
        window.scrollTo(0, enterY + (endY - enterY) * tp);
        if (tp >= 1) {
          stopAutoTour();
          toggleBtn?.setAttribute('aria-label', 'Replay tour');
          return;
        }
      }
      autoRaf = requestAnimationFrame(step);
    }
    autoRaf = requestAnimationFrame(step);
  }

  function goToChapter(n) {
    stopAutoTour();
    const y = tourOffsetFor(n / 4 + 0.015);
    if (window.FDM.lenis && !motionMQ.matches) {
      window.FDM.lenis.scrollTo(y, { duration: 0.9 });
    } else {
      window.scrollTo({ top: y, behavior: motionMQ.matches ? 'instant' : 'smooth' });
    }
  }

  chapters.forEach((el, n) => {
    el.dataset.number = '0' + (n + 1);
    el.addEventListener('click', () => goToChapter(n));
    el.addEventListener('keydown', (ev) => {
      const dir = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      ev.preventDefault();
      const idx = clamp(n + dir, 0, 3);
      chapters[idx].focus();
      goToChapter(idx);
    });
  });

  toggleBtn?.addEventListener('click', () => (autoPlaying ? stopAutoTour() : startAutoTour(false)));
  window.addEventListener('fdm:start-tour', () => startAutoTour(true));
  window.addEventListener('fdm:stop-tour', stopAutoTour);
  for (const evName of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(evName, (ev) => {
      if (!ev.target.closest?.('.play-toggle,.take-tour') &&
        (evName !== 'keydown' || ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Escape'].includes(ev.key))) {
        stopAutoTour();
      }
    }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAutoTour(); });
})();
