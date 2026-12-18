'use strict';
(() => {
  const { one, many, clamp, motionMQ, smallMQ, setCursor, navigate } = window.FDM || {};
  const THREE = window.THREE;
  const stage = one('.solar-stage');
  if (!stage || !one || !THREE) return;

  const canvas = one('.solar-canvas', stage);
  const dataEl = one('#fdm-universe-data');
  const card = one('.planet-card', stage);
  const cardOrbit = one('.planet-card__orbit', card);
  const cardTitle = one('.planet-card__title', card);
  const cardDesc = one('.planet-card__desc', card);
  const cardGo = one('.planet-card__go', card);
  const tabs = many('.orbit-tab', stage.closest('.universe-section'));

  let items = [];
  try {
    items = JSON.parse(dataEl?.textContent || '[]');
  } catch {
    items = [];
  }
  if (!items.length) return;

  // Map slug -> href from DOM links so both localhost and portable relative links work
  const hrefMap = new Map();
  many('.directory a[data-slug], #all-links a[data-slug]').forEach((a) => {
    hrefMap.set(a.dataset.slug, a.getAttribute('href'));
  });
  const currentSlug = document.body.dataset.slug || '';

  // Lazy-boot the 3D Solar System when #services enters within 700px of viewport
  // so initial Hero + Intro painting runs instantaneously at 60 FPS!
  let booted = false;
  const lazyIO = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !booted) {
      booted = true;
      lazyIO.disconnect();
      bootSolarSystem();
    }
  }, { rootMargin: '700px 0px' });
  lazyIO.observe(stage);

  function bootSolarSystem() {
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  const dprCap = smallMQ.matches ? 1.35 : 1.75;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 260);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const sunLight = new THREE.PointLight(0xff8a30, 3.8, 90, 1.1);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.75);
  rimLight.position.set(-14, 18, 12);
  scene.add(rimLight);

  // Starfield backdrop
  const starCount = smallMQ.matches ? 550 : 1200;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 38 + Math.random() * 60;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.65 })));

  // Root system tilted slightly for sculptural cinematic composition
  const system = new THREE.Group();
  system.rotation.x = 0.22;
  scene.add(system);

  // Central Digital Marketing Sun
  const sunInfo = items.find((i) => i.slug === 'digital-marketing') || items[0];
  const sunMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uA: { value: new THREE.Color('#ff7714') },
      uB: { value: new THREE.Color('#ffffff') },
      uC: { value: new THREE.Color('#662200') }
    },
    vertexShader: `
      varying vec3 vNormal; varying vec3 vPos; varying vec3 vView;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime; uniform vec3 uA, uB, uC;
      varying vec3 vNormal, vPos, vView;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p){
        vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(
          mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
      }
      void main() {
        float n = noise(vPos * 1.9 + vec3(uTime * 0.28, -uTime * 0.16, uTime * 0.2));
        float n2 = noise(vPos * 3.8 - vec3(uTime * 0.32));
        float rim = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vView))), 2.1);
        vec3 col = mix(uC, uA, smoothstep(0.25, 0.78, n * 0.7 + n2 * 0.3));
        col = mix(col, uB, rim * 0.78 + smoothstep(0.72, 0.94, n) * 0.4);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(2.15, 42, 42), sunMat);
  sunMesh.userData = { item: sunInfo, baseScale: 1, isSun: true };
  system.add(sunMesh);

  // Soft Gaussian Radial Corona Generator (eliminates hard RingGeometry edges)
  function makeCoronaTexture(hex = '#ff7714', centerAlpha = 0.75) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
    g.addColorStop(0, `rgba(255,255,255,${(centerAlpha * 0.65).toFixed(2)})`);
    g.addColorStop(0.24, `${hex}${Math.round(centerAlpha * 255).toString(16).padStart(2, '0')}`);
    g.addColorStop(0.55, `${hex}38`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Soft Radial Stellar Corona behind Digital Marketing Sun
  const sunCorona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeCoronaTexture('#ff7714', 0.85),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  sunCorona.scale.set(8.6, 8.6, 1);
  system.add(sunCorona);

  // Procedural Photorealistic Planet Albedo + Bump Relief Generator (Cratered, Volcanic, Banded, Basalt)
  function makePlanetMaps(tintHex, seed) {
    const w = 512, h = 256;
    const colCanvas = document.createElement('canvas');
    colCanvas.width = w; colCanvas.height = h;
    const ctx = colCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = w; bumpCanvas.height = h;
    const bctx = bumpCanvas.getContext('2d');

    // Base mineral / atmospheric gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    const isLight = tintHex.toLowerCase() === '#ffffff' || tintHex.toLowerCase() === '#e5e5e7' || tintHex.toLowerCase() === '#e4e4e7';
    const isOrange = tintHex.toLowerCase().startsWith('#ff');
    g.addColorStop(0, isLight ? '#55555d' : '#121216');
    g.addColorStop(0.28, isOrange ? '#662804' : isLight ? '#a1a1aa' : '#26262c');
    g.addColorStop(0.5, isOrange ? tintHex : isLight ? '#e4e4e7' : '#3a3a42');
    g.addColorStop(0.75, isOrange ? '#4b1a02' : isLight ? '#8f8f98' : '#222228');
    g.addColorStop(1, '#0e0e11');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Deterministic seeded PRNG for realistic craters & cloud bands
    let s = (seed + 13) * 9301 + 49297;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

    // Atmospheric latitude bands & dust storms
    for (let i = 0; i < 48; i++) {
      const y = rand() * h;
      const bh = 2 + rand() * 14;
      ctx.globalAlpha = 0.08 + rand() * 0.16;
      ctx.fillStyle = i % 3 === 0 ? tintHex : (i % 2 === 0 ? '#ffffff' : '#08080a');
      ctx.fillRect(0, y, w, bh);
    }

    // Photorealistic impact craters with sunlit rims & deep shadow interiors
    for (let i = 0; i < 65; i++) {
      const cx = rand() * w;
      const cy = 24 + rand() * (h - 48);
      const r = 3 + rand() * 20;

      // Shadow bowl
      const cg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
      cg.addColorStop(0, 'rgba(0,0,0,0.58)');
      cg.addColorStop(0.72, 'rgba(20,20,24,0.35)');
      cg.addColorStop(0.92, isOrange ? 'rgba(255,140,54,0.32)' : 'rgba(255,255,255,0.22)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Matching bump crater
      const bg = bctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
      bg.addColorStop(0, '#383838');
      bg.addColorStop(0.8, '#666666');
      bg.addColorStop(0.95, '#d8d8d8');
      bg.addColorStop(1, '#808080');
      bctx.fillStyle = bg;
      bctx.beginPath();
      bctx.arc(cx, cy, r, 0, Math.PI * 2);
      bctx.fill();
    }

    // Subtle volcanic orange fissures for orange/ember planets
    if (isOrange) {
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = '#ff9d4d';
      ctx.lineWidth = 1.4;
      for (let f = 0; f < 10; f++) {
        let fx = rand() * w, fy = 30 + rand() * (h - 60);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        for (let k = 0; k < 5; k++) {
          fx += (rand() - 0.3) * 32;
          fy += (rand() - 0.5) * 18;
          ctx.lineTo(fx, fy);
        }
        ctx.stroke();
      }
    }

    const map = new THREE.CanvasTexture(colCanvas);
    map.wrapS = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    return { map, bumpMap };
  }

  function makeRingTexture(tintHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 16;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const dist = x / 255;
      const band = Math.sin(dist * 34) * 0.5 + 0.5;
      const edge = Math.sin(dist * Math.PI);
      ctx.fillStyle = x % 7 === 0 ? tintHex : '#ffffff';
      ctx.globalAlpha = edge * (0.15 + band * 0.55);
      ctx.fillRect(x, 0, 1, 16);
    }
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  // Orbit Configurations (4 groups matching FDM's 4 service orbits)
  const orbitConfigs = {
    1: { radius: 6.4, speed: 0.14, tiltX: 0.08, tiltZ: -0.06 },
    2: { radius: 9.8, speed: -0.105, tiltX: -0.10, tiltZ: 0.08 },
    3: { radius: 13.4, speed: 0.082, tiltX: 0.11, tiltZ: 0.07 },
    4: { radius: 17.0, speed: -0.065, tiltX: -0.08, tiltZ: -0.10 }
  };

  const orbitGroups = new Map();
  const orbitRings = new Map();
  const planets = [];
  const hitMeshes = [];

  for (const [orbitId, cfg] of Object.entries(orbitConfigs)) {
    const g = new THREE.Group();
    g.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    system.add(g);
    orbitGroups.set(Number(orbitId), g);

    const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.022, 8, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    g.add(ringMesh);
    orbitRings.set(Number(orbitId), ringMat);
  }

  // Place all 25 remaining orbiting service planets (Digital Marketing is Sun!)
  const orbitingServices = items.filter((i) => i.slug !== 'digital-marketing');
  const byOrbit = new Map([[1, []], [2, []], [3, []], [4, []]]);
  for (const s of orbitingServices) {
    const o = byOrbit.has(s.orbit) ? s.orbit : 1;
    byOrbit.get(o).push(s);
  }

  byOrbit.forEach((list, orbitId) => {
    const cfg = orbitConfigs[orbitId];
    const g = orbitGroups.get(orbitId);
    list.forEach((svc, idx) => {
      const angle = (idx / list.length) * Math.PI * 2 + orbitId * 0.65;
      const radiusSize = orbitId === 1 ? 0.56 : orbitId === 2 ? 0.64 : orbitId === 3 ? 0.62 : 0.68;
      const planetHolder = new THREE.Group();

      const { map, bumpMap } = makePlanetMaps(svc.tint || '#ff7714', idx + orbitId * 11);
      const mat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 0.055,
        roughness: orbitId === 3 ? 0.52 : 0.68,
        metalness: orbitId === 3 ? 0.25 : 0.08,
        emissive: new THREE.Color(svc.tint || '#ff7714'),
        emissiveIntensity: svc.slug === currentSlug ? 0.35 : 0.08
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radiusSize, 48, 48), mat);
      planetHolder.add(mesh);

      // Soft radial atmospheric bloom (zero hard edge or wireframe)
      const isOrangeTint = (svc.tint || '#ff7714').toLowerCase().startsWith('#ff');
      const atmoSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeCoronaTexture(isOrangeTint ? '#ff7714' : '#ffffff', svc.slug === currentSlug ? 0.55 : 0.28),
          transparent: true,
          opacity: svc.slug === currentSlug ? 0.65 : 0.34,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      atmoSprite.scale.setScalar(radiusSize * 3.15);
      planetHolder.add(atmoSprite);

      if (svc.ring || svc.slug === currentSlug) {
        const pRing = new THREE.Mesh(
          new THREE.RingGeometry(radiusSize * 1.38, radiusSize * 2.02, 64),
          new THREE.MeshBasicMaterial({
            map: makeRingTexture(svc.tint || '#ff7714'),
            color: svc.slug === currentSlug ? 0xff7714 : 0xffffff,
            transparent: true,
            opacity: svc.slug === currentSlug ? 0.92 : 0.68,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        pRing.rotation.x = Math.PI * 0.41;
        planetHolder.add(pRing);
      }

      // Invisible generous hit target for effortless mouse & touch selection
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(radiusSize * 1.95, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      planetHolder.add(hit);

      planetHolder.position.set(
        Math.cos(angle) * cfg.radius,
        Math.sin(angle * 2) * 0.25,
        Math.sin(angle) * cfg.radius
      );
      g.add(planetHolder);

      const entry = {
        item: svc,
        orbitId,
        radius: cfg.radius,
        angle,
        speed: cfg.speed,
        holder: planetHolder,
        mesh,
        hit,
        hoverScale: 1
      };
      hit.userData = { entry };
      planets.push(entry);
      hitMeshes.push(hit);
    });
  });

  // Sun hit proxy
  const sunHit = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 14), new THREE.MeshBasicMaterial({ visible: false }));
  const sunEntry = { item: sunInfo, orbitId: 0, holder: sunMesh, mesh: sunMesh, hit: sunHit, isSun: true, hoverScale: 1 };
  sunHit.userData = { entry: sunEntry };
  system.add(sunHit);
  hitMeshes.push(sunHit);

  // Floating 2D Screen-Projected Labels for Selected/Hovered + Prominent Planets
  const labelOverlay = document.createElement('div');
  labelOverlay.className = 'solar-labels';
  labelOverlay.style.cssText = 'position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;';
  stage.append(labelOverlay);

  const shortNames = {
    'digital-marketing': 'Digital Mktg',
    'meta-ads': 'Meta Ads',
    'google-ads': 'Google Ads',
    'seo': 'SEO',
    'local-seo': 'Local SEO',
    'social-media-marketing': 'Social Media',
    'lead-generation': 'Lead Gen',
    'real-estate-marketing': 'Real Estate',
    'content-marketing': 'Content',
    'email-marketing': 'Email Mktg',
    'graphic-design': 'Graphic Design',
    'branding': 'Branding',
    'video-editing': 'Video Edit',
    'motion-graphics': 'Motion GFX',
    'website-development': 'Web Dev',
    'ecommerce-development': 'E-Commerce',
    'landing-pages': 'Landing Pages',
    'app-development': 'Mobile Apps',
    'software-development': 'Software',
    'cybersecurity': 'Cybersecurity',
    'cloud-it-support': 'Cloud IT',
    'ai-automation': 'AI Auto',
    'ai-agents': 'AI Agents',
    'ai-chatbots': 'Chatbots',
    'ai-integration': 'AI Integ.',
    'crm-automation': 'CRM Auto'
  };

  const labelPool = planets.map((p) => {
    const el = document.createElement('div');
    el.textContent = shortNames[p.item.slug] || p.item.title;
    el.style.cssText =
      'position:absolute;top:0;left:0;transform:translate(-50%,-155%);padding:4px 9px;border-radius:999px;' +
      'background:rgba(10,10,12,0.82);border:1px solid rgba(255,255,255,0.16);color:#e4e4e7;' +
      'font:400 10px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;' +
      'transition:border-color .2s,color .2s,opacity .2s;';
    labelOverlay.append(el);
    return { entry: p, el };
  });

  // Interaction State (Hover, Click-to-Warp, Orbit Filters, Drag Camera)
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(-9, -9);
  let hovered = null;
  let activeOrbitFilter = 0; // 0 = all
  let camYaw = 0.25, camPitch = 0.56, camDist = smallMQ.matches ? 37 : 29;
  let targetYaw = camYaw, targetPitch = camPitch, targetDist = camDist;
  let dragging = false, moved = false, dragX = 0, dragY = 0;
  let warpingTo = null;
  let warpT = 0;

  function showCard(entry) {
    if (!entry || !card) return;
    card.classList.remove('is-hidden');
    cardOrbit.textContent = entry.item.label || ('Orbit 0' + entry.orbitId);
    cardTitle.textContent = entry.item.title;
    cardDesc.textContent = entry.item.tagline || entry.item.intro;
    const href = hrefMap.get(entry.item.slug) || '#services';
    cardGo.setAttribute('href', href);
    cardGo.dataset.serviceTitle = entry.item.title;
  }

  // Initialize card with Digital Marketing Sun or current active service
  const initialEntry = planets.find((p) => p.item.slug === currentSlug) || sunEntry;
  showCard(initialEntry);

  function launchPlanet(entry) {
    if (!entry || warpingTo) return;
    const href = hrefMap.get(entry.item.slug);
    if (!href) return;
    if (motionMQ.matches) {
      location.href = href;
      return;
    }
    warpingTo = entry;
    warpT = 0;
    setTimeout(() => navigate(href, entry.item.title), 360);
  }

  canvas.addEventListener('pointerdown', (ev) => {
    dragging = true;
    moved = false;
    dragX = ev.clientX;
    dragY = ev.clientY;
  });

  window.addEventListener('pointermove', (ev) => {
    const r = canvas.getBoundingClientRect();
    if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
      ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    } else if (!dragging) {
      ndc.set(-9, -9);
    }

    if (dragging) {
      const dx = ev.clientX - dragX;
      const dy = ev.clientY - dragY;
      if (Math.hypot(dx, dy) > 4) moved = true;
      dragX = ev.clientX;
      dragY = ev.clientY;
      targetYaw -= dx * 0.0055;
      targetPitch = clamp(targetPitch + dy * 0.0045, 0.14, 1.18);
    }
  }, { passive: true });

  window.addEventListener('pointerup', (ev) => {
    if (!dragging) return;
    dragging = false;
    if (!moved) {
      const r = canvas.getBoundingClientRect();
      ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData?.entry) {
        const picked = hits[0].object.userData.entry;
        showCard(picked);
        launchPlanet(picked);
      }
    }
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const o = Number(tab.dataset.orbit || 0);
      activeOrbitFilter = o;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      if (o === 0) {
        targetDist = smallMQ.matches ? 37 : 29;
        targetPitch = 0.56;
        showCard(sunEntry);
      } else {
        targetDist = smallMQ.matches ? 26 + o * 3.5 : 19 + o * 3.2;
        targetPitch = 0.72;
        const first = planets.find((p) => p.orbitId === o);
        if (first) showCard(first);
      }
    });
  });

  let visible = false, raf = 0;
  const clock = new THREE.Clock();
  const worldVec = new THREE.Vector3();

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  function frame() {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    sunMat.uniforms.uTime.value = t;
    sunMesh.rotation.y += dt * 0.16;

    // Raycast hover detection
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    const nextHover = hits.length ? hits[0].object.userData?.entry : null;
    if (nextHover !== hovered) {
      hovered = nextHover;
      if (hovered) {
        showCard(hovered);
        setCursor?.(true, 'OPEN');
        canvas.style.cursor = 'pointer';
      } else {
        setCursor?.(true, 'DRAG');
        canvas.style.cursor = 'grab';
      }
    }

    // Slow orbital spin on hover for easy click targeting
    const orbitTimeScale = hovered || motionMQ.matches ? 0.18 : 1.0;

    // Update orbital positions
    for (const p of planets) {
      if (!motionMQ.matches) {
        p.angle += p.speed * dt * orbitTimeScale;
        p.holder.position.x = Math.cos(p.angle) * p.radius;
        p.holder.position.z = Math.sin(p.angle) * p.radius;
        p.holder.position.y = Math.sin(p.angle * 2 + p.orbitId) * 0.25;
        p.mesh.rotation.y += dt * 0.45;
      }

      const inFilter = activeOrbitFilter === 0 || activeOrbitFilter === p.orbitId;
      const isTarget = hovered === p || p.item.slug === currentSlug;
      const targetScale = isTarget ? 1.42 : inFilter ? 1.0 : 0.62;
      p.hoverScale += (targetScale - p.hoverScale) * Math.min(1, dt * 8);
      p.holder.scale.setScalar(p.hoverScale);
      p.mesh.material.emissiveIntensity = isTarget ? 0.85 : inFilter ? 0.22 : 0.05;
    }

    // Highlight active orbit rings
    orbitRings.forEach((mat, oId) => {
      const lit = (hovered && hovered.orbitId === oId) || activeOrbitFilter === oId;
      mat.color.setHex(lit ? 0xff7714 : 0xffffff);
      mat.opacity = lit ? 0.65 : activeOrbitFilter === 0 ? 0.14 : 0.05;
    });

    // Camera smooth orbit or click-to-warp zoom
    if (warpingTo) {
      warpT = Math.min(1, warpT + dt * 2.2);
      warpingTo.holder.getWorldPosition(worldVec);
      camera.position.lerp(worldVec, 0.16);
      camera.lookAt(worldVec);
    } else {
      if (!dragging && !motionMQ.matches && !hovered) targetYaw += dt * 0.055;
      camYaw += (targetYaw - camYaw) * Math.min(1, dt * 5);
      camPitch += (targetPitch - camPitch) * Math.min(1, dt * 5);
      camDist += (targetDist - camDist) * Math.min(1, dt * 5);

      camera.position.set(
        Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        Math.sin(camPitch) * camDist,
        Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      camera.lookAt(0, 0, 0);
    }

    renderer.render(scene, camera);

    // Project key labels onto 2D overlay with screen-space de-overlap culling
    const W = stage.clientWidth, H = stage.clientHeight;
    const placed = [];
    for (const lbl of labelPool) {
      const p = lbl.entry;
      const isFocused = hovered === p || p.item.slug === currentSlug || activeOrbitFilter === p.orbitId || (!smallMQ.matches && (p.orbitId === 1 || p.item.slug === 'cybersecurity' || p.item.slug === 'ai-agents' || p.item.slug === 'website-development'));
      if (!isFocused) {
        lbl.el.style.opacity = '0';
        continue;
      }
      p.holder.getWorldPosition(worldVec);
      worldVec.project(camera);
      if (worldVec.z > 1 || worldVec.z < -1) {
        lbl.el.style.opacity = '0';
        continue;
      }
      const sx = (worldVec.x * 0.5 + 0.5) * W;
      const sy = (-worldVec.y * 0.5 + 0.5) * H;
      const active = hovered === p || p.item.slug === currentSlug;
      if (!active && placed.some(([px, py]) => Math.abs(px - sx) < 92 && Math.abs(py - sy) < 28)) {
        lbl.el.style.opacity = '0';
        continue;
      }
      placed.push([sx, sy]);
      lbl.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -155%)`;
      lbl.el.style.opacity = active ? '1' : '0.84';
      lbl.el.style.borderColor = active ? '#ff7714' : 'rgba(255,255,255,0.2)';
      lbl.el.style.color = active ? '#ff7714' : '#e4e4e7';
    }

    if (!motionMQ.matches) raf = requestAnimationFrame(frame);
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { clock.getDelta(); raf = requestAnimationFrame(frame); }
  }, { threshold: 0.05 }).observe(stage);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(raf); renderer.dispose(); }, { once: true });
  }
})();
