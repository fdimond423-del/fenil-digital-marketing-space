import fs from 'node:fs'
import { catalog, groups } from './services.mjs'
import { icon, logo, dial, bars } from './art.mjs'

const brand = 'Fenil Digital Marketing'
const founder = 'Fenil Limbachiya'
const phone = '+91 82000 95497'
const email = 'fdimond423@gmail.com'
const url = process.env.VERCEL
  ? 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'fenil-digital-marketing.vercel.app')
  : 'https://fdimond423-del.github.io/fenil-digital-marketing-space'
const path = (s) => (s.slug ? '/' + s.slug + '/' : '/')
const baseFor = (home) => (home ? './' : '../')
const group = (g) => catalog.filter((s) => s.group === g)
const title = (s) => (s.slug === 'seo' ? 'Search engine optimisation (SEO)' : s.title)
const titleLines = (s) =>
  ({
    '': 'Digital<br>Marketing',
    'digital-marketing': 'Digital<br>marketing',
    'meta-ads': 'Meta Ads',
    'google-ads': 'Google Ads',
    seo: 'Search engine<br>optimisation',
    'local-seo': 'Local SEO',
    'social-media-marketing': 'Social media<br>marketing',
    'real-estate-marketing': 'Real estate<br>marketing',
    'app-development': 'Mobile app<br>development',
    'ai-agents': 'AI agents',
    'cloud-it-support': 'Cloud & IT<br>support',
    'software-development': 'Custom<br>software',
    cybersecurity: 'Cybersecurity'
  }[s.slug] || s.title.replace(' ', '<br>'))

const fullName = (s) => (s.slug === 'seo' ? 'SEO' : s.title)
const contactLinks = `<a href="tel:+918200095497">${icon('call')}${phone}</a><a href="mailto:${email}">${icon('mail')}${email}</a>`
const contactCTA = `<button type="button" class="pill primary" data-talk>${icon('social')}Start a project</button>`
const fullLogo = (base = './') => `<a class="brand" href="${base}" data-slug="" aria-label="Fenil Digital Marketing home">${logo}</a>`

function serviceLinks(g, active, compact = false, base = './') {
  return group(g)
    .map(
      (s) =>
        `<a href="${base}${s.slug}/" data-slug="${s.slug}" data-service-title="${title(s)}" ${s === active ? 'aria-current="page"' : ''}>${compact ? '' : icon(s.icon)}<span>${compact ? fullName(s) : title(s)}</span>${compact ? '' : '<b>View tour ' + icon('play') + '</b>'}</a>`
    )
    .join('')
}

const introOverlay = `<div id="fdm-intro" aria-hidden="true">
<canvas class="intro-stars"></canvas>
<div class="intro-stage">
<div class="intro-orbit-glow"></div>
<svg class="intro-logo" viewBox="80 330 1140 440" xmlns="http://www.w3.org/2000/svg">
<g class="intro-reticle" fill="none">
  <ellipse cx="650" cy="550" rx="510" ry="155" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" stroke-dasharray="6 10" transform="rotate(-10 650 550)"/>
  <ellipse cx="650" cy="550" rx="430" ry="120" stroke="rgba(255,119,20,0.32)" stroke-width="1.5" transform="rotate(6 650 550)"/>
</g>
<g fill="#ffffff">
  <path class="intro-lf" d="M173 688l50-193q1-4 5-4h207q5 0 2 4l-34 37q-3 4-9 4H264l-37 153q-1 4-5 4h-45q-5 0-4-5Z"/>
  <path class="intro-ld" fill-rule="evenodd" d="M409 688l46-193q1-4 5-4h111c66 0 104 41 95 104-9 60-57 98-126 98H413q-5 0-4-5Z M470 647h73c38 0 63-21 70-56 6-36-11-55-51-55h-64Z"/>
  <path class="intro-lm" d="M661 688l39-193q1-4 5-4h40q5 0 7 4l68 109 110-110q3-3 8-3h44q5 0 2 4L807 679 738 565l-26 124q-1 4-5 4h-42q-5 0-4-5Z"/>
</g>
<g fill="#ff7714">
  <path class="intro-bar" d="M256 614l11-40q1-4 6-4h129q6 0 2 5l-32 35q-7 8-18 8h-94q-5 0-4-4Z"/>
  <path class="intro-trail" d="M751 473C900 388 1112 370 1128 473C1147 570 964 676 904 693h-5q-7 0-5-8l21-102 73-80-30 155C1054 578 1096 518 1080 477C1056 411 918 410 751 473Z M921 693l33-18-4 18Z"/>
</g>
</svg>
</div>
</div>`

const chromeOverlays = `
<div class="page-grain" aria-hidden="true"></div>
<div class="scroll-progress" aria-hidden="true"><i></i></div>
<div class="fdm-cursor" aria-hidden="true"><span class="fdm-cursor__ring"><i class="fdm-cursor__dot"></i></span><span class="fdm-cursor__label"></span></div>
<div id="warp-curtain" aria-hidden="true"><span class="warp-ring"></span><span class="warp-label">Entering Orbit</span></div>`

const nav = (s, home, base) => `<header><div class="wrap bar">${fullLogo(base)}
<nav aria-label="Main" id="navigation">
<a href="${base}" data-slug="" ${home ? 'class="current"' : ''}>Home</a>
<button class="nav-services ${home ? '' : 'current'}" aria-expanded="false" aria-controls="all-links">Services ${icon('down')}</button>
<div id="all-links" hidden><div class="wrap mega">${groups.map((g, i) => `<div><div class="group-name">${g}</div>${serviceLinks(i, s, true, base)}</div>`).join('')}</div></div>
<a href="#tour">Process</a><a href="#about">About</a><a href="#contact" class="mobile-contact">Contact</a>
</nav>
<div class="actions"><button class="pill talk" type="button" data-talk>Let’s Talk${icon('social')}</button><button class="menuToggle" aria-expanded="false" aria-controls="navigation" aria-label="Toggle navigation">${icon('menu')}${icon('close')}</button></div>
</div></header>`

function homeOdyssey(s, base) {
  return `<section class="odyssey" id="home" aria-label="Fenil Digital Marketing Interactive Space Experience">
<div class="odyssey-stage">
<canvas class="space-gl" aria-hidden="true"></canvas>
<div class="astronaut-rig">
  <div class="astronaut-card">
    <img src="${base}assets/explorer.webp" alt="Astronaut in a suit bearing the FDM emblem, lit by an orange planet" width="1536" height="1024" fetchpriority="high">
    <canvas class="visor-gl" aria-hidden="true"></canvas>
    <i class="helmet-flare" aria-hidden="true"></i>
  </div>
</div>
<div class="visor-portal" aria-hidden="true"></div>
<div class="moon-flight" aria-hidden="true">
  <img class="moon-flight__poster" src="${base}assets/moon0.webp" alt="">
  <video class="scrub-video" muted playsinline preload="none" disablepictureinpicture poster="${base}assets/moon0.webp"><source data-src="${base}assets/orbit.mp4" type="video/mp4"><source data-src="${base}assets/orbit.webm" type="video/webm"></video>
  <canvas class="scrub-canvas"></canvas>
</div>
<div class="hero-vignette" aria-hidden="true"></div>

<div class="hero-layer">
  <div class="wrap intro">
    <div class="overline">${bars}${brand}</div>
    <h1 data-words>${titleLines(s)}<em>.</em></h1>
    <p>${s.intro}</p>
    <div class="hero-buttons">
      <a class="pill primary take-tour" href="#tour">${icon('play')}Start Virtual Tour</a>
      <a href="#services" class="pill secondary">Explore Services</a>
    </div>
  </div>
  <div class="hero-base wrap">
    <a class="scroll-cue" href="#tour"><i class="mouse"></i> Scroll to launch</a>
  </div>
</div>

<div class="tour-layer" aria-label="Virtual tour of ${fullName(s)}">
  <div class="wrap stage">
    <div class="tour-caption"><div class="overline">${bars}Virtual tour</div><div class="subtitle">Example project · Real estate campaign</div></div>
    <div class="frames" aria-live="polite">
      ${s.chapters
        .map(
          (c, i) => `<article class="frame ${i === 0 ? 'active' : ''}" aria-hidden="${i !== 0}">
        <div class="explain"><h2>${c.heading}<em>.</em></h2><p>${c.copy}</p></div>
        ${dial(c.graphic, c.note, i)}
      </article>`
        )
        .join('')}
    </div>
    <div class="transport">
      <button class="play-toggle" aria-label="Play tour">${icon('play')}${icon('pause')}</button>
      <div class="tracks-nav">${s.chapters.map((c, i) => `<button type="button" class="chapter" aria-label="Tour step ${i + 1}, ${c.label}"><i></i><span>${c.label}</span></button>`).join('')}</div>
      <a class="skip" href="#services">Skip tour</a>
    </div>
  </div>
</div>
</div>
<div id="tour" class="tour-anchor" aria-hidden="true"></div>
</section>`
}

function detailHero(s, base) {
  const width = Math.max(...titleLines(s).split('<br>').map((a) => a.length))
  const planetKey = ['marketing', 'design', 'web', 'ai'][s.group] || 'marketing'
  return `<section class="hero detail" id="home" data-accent="${s.tint || '#ff7714'}">
<div class="detail-planet" aria-hidden="true"><img src="${base}assets/planets/planet-${planetKey}.jpg" alt="" width="1620" height="1080" fetchpriority="high"></div>
<canvas class="hero-gl" aria-hidden="true"></canvas>
<div class="wrap intro">
  <div class="overline">${bars}<a href="${base}#services">${groups[s.group]}</a></div>
  <h1 data-words style="--size:${Math.min(8.1, 82 / width)}vw;--small:${Math.min(13.8, 144 / width)}vw">${titleLines(s)}<em>.</em></h1>
  <p>${s.intro}</p>
  <div class="hero-buttons">
    <a class="pill primary take-tour" href="#tour">${icon('play')}Start Virtual Tour</a>
    <button data-talk class="pill secondary" type="button">Get a Quote</button>
  </div>
</div>
<div class="hero-base wrap">
  <a class="scroll-cue" href="#tour"><i class="mouse"></i> Scroll to launch</a>
</div>
</section>`
}

function serviceTour(s) {
  const notesJson = JSON.stringify(s.chapters.map((c) => c.note)).replace(/'/g, '&#39;')
  return `<section id="tour" class="service-tour" data-stage="${s.style}" data-notes='${notesJson}' aria-label="Virtual tour of ${fullName(s)}">
<div class="cinema">
  <div class="wrap stage">
    <div class="tour-caption"><div class="overline">${bars}Interactive Process</div><div class="subtitle">${fullName(s)}</div></div>
    <div class="frames" aria-live="polite">
      ${s.chapters
        .map(
          (c, i) => `<article class="frame ${i === 0 ? 'active' : ''}" aria-hidden="${i !== 0}">
        <div class="explain"><h2>${c.heading}<em>.</em></h2><p>${c.copy}</p></div>
        <div class="frame-spacer" aria-hidden="true"></div>
      </article>`
        )
        .join('')}
    </div>
    <div class="transport">
      <button class="play-toggle" aria-label="Play tour">${icon('play')}${icon('pause')}</button>
      <div class="tracks-nav">${s.chapters.map((c, i) => `<button type="button" class="chapter" aria-label="Tour step ${i + 1}, ${c.label}"><i></i><span>${c.label}</span></button>`).join('')}</div>
      <a class="skip" href="#included">Skip tour</a>
    </div>
  </div>
  <div class="service-visual-stage">
    <div class="service-stage-box">
      <canvas class="stage-canvas" aria-hidden="true"></canvas>
      <div class="stage-hud">
        <div class="stage-hud__top">
          <span class="stage-hud__pill"><i></i><b>${s.title}</b></span>
          <span class="stage-hud__step">01 / 04</span>
        </div>
        <div class="stage-hud__bottom">
          <span class="stage-hud__caption">${s.chapters[0].note}</span>
          <button type="button" class="stage-hud__action">Interact</button>
        </div>
      </div>
    </div>
  </div>
</div>
</section>`
}

function scope(s) {
  return `<section class="scope" id="included"><div class="wrap split"><div data-reveal><div class="overline">${bars}${fullName(s)}</div><h2>What’s included<em>.</em></h2>${contactCTA}</div><ul data-reveal>${s.deliverables.map((item) => `<li>${icon('layers')}${item}</li>`).join('')}</ul></div></section>`
}

function universeAndDirectory(s, home, base) {
  const universePayload = JSON.stringify(
    catalog
      .filter((item) => item.slug !== '')
      .map((item) => ({
        slug: item.slug,
        title: title(item),
        orbit: item.orbit,
        label: item.label,
        tint: item.tint,
        ring: item.ring,
        tagline: item.tagline,
        intro: item.intro
      }))
  )

  return `<section class="universe-section" id="services" aria-label="Interactive Service Universe">
  <div class="wrap universe-head" data-reveal>
    <div>
      <div class="overline">${bars}Interactive 3D Solar System</div>
      <h2>Service universe<em>.</em></h2>
      <div class="universe-filters" role="group" aria-label="Filter service orbits">
        <button type="button" class="orbit-tab" data-orbit="0" aria-pressed="true">All Orbits (26)</button>
        <button type="button" class="orbit-tab" data-orbit="1" aria-pressed="false">01 Digital Marketing</button>
        <button type="button" class="orbit-tab" data-orbit="2" aria-pressed="false">02 Design &amp; Video</button>
        <button type="button" class="orbit-tab" data-orbit="3" aria-pressed="false">03 Web &amp; Security</button>
        <button type="button" class="orbit-tab" data-orbit="4" aria-pressed="false">04 AI &amp; Automation</button>
      </div>
    </div>
    <p class="universe-sub">Digital Marketing radiates at the core. Drag to tilt the solar system, hover any planet to inspect its telemetry, and click to launch straight into its dedicated experience.</p>
  </div>

  <div class="solar-stage" data-cursor="EXPLORE">
    <canvas class="solar-canvas" aria-label="Interactive 3D service solar system"></canvas>
    <div class="solar-hint"><b>3D Orbit</b> · Drag to tilt · Hover planet · Click to enter</div>
    <div class="planet-card">
      <div class="planet-card__orbit">Core Sun</div>
      <div class="planet-card__title">Digital marketing</div>
      <p class="planet-card__desc">Bring search, social media, paid ads and email into one plan built around the customers you want to reach.</p>
      <a class="planet-card__go" href="${base}digital-marketing/" data-slug="digital-marketing">Launch service tour →</a>
    </div>
  </div>
  <script id="fdm-universe-data" type="application/json">${universePayload}</script>

  <div class="services">
    <div class="wrap split">
      <div class="lead" data-reveal>
        <div class="overline">${bars}Accessible Service Index</div>
        <h2>${home ? 'All 26' : 'Explore'} services<em>.</em></h2>
        <p>Prefer a direct directory? Choose any discipline below to launch its tailored experience and deliverables.</p>
      </div>
      <div class="directory" data-reveal>
        ${groups.map((name, i) => `<details ${(home ? i === 0 : i === s.group) ? 'open' : ''}><summary>${name}${icon('plus')}</summary><div class="links">${serviceLinks(i, s, false, base)}</div></details>`).join('')}
      </div>
    </div>
  </div>
</section>`
}

const about = `<section id="about" class="about"><div class="wrap split"><div data-reveal><div class="overline">${bars}About FDM</div><h2>Fenil Digital Marketing<em>.</em></h2>
<p>I’m Fenil Limbachiya, founder of Fenil Digital Marketing. Based in Ahmedabad, India, I work with businesses worldwide on marketing, design and technology.</p>
<p>We start with a question about your business. What should happen after someone finds you? That answer shapes the ads we run, the sites we build and the follow-up we automate.</p>
<div class="location">${icon('globe')}Ahmedabad, Gujarat, India · Working worldwide</div></div>
<div class="signature" data-reveal>${logo}</div></div></section>`

const footer = (base = './') => `<footer id="contact"><div class="wrap"><div class="reach" data-reveal><h2>Let’s talk<em>.</em></h2>${contactCTA}</div>
<div class="contact-links" data-reveal>${contactLinks}<a href="https://wa.me/918200095497" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a></div>
<div class="foot">${fullLogo(base)}<span>© 2026 Fenil Digital Marketing · Ahmedabad, Gujarat, India</span><div class="foot-actions"><button type="button" class="replay-intro">Replay intro</button><a href="#home">Back to top</a></div></div></div></footer>`

function dialog(s) {
  return `<dialog aria-labelledby="dialogtitle"><button class="dismiss" aria-label="Close">${icon('close')}</button><div class="overline">${bars}Fenil Digital Marketing</div><h2 id="dialogtitle">Let’s talk<em>.</em></h2>
<form><label for="service">What do you need?</label><div class="select-wrap"><select id="service"><option value="">Help choosing a service</option>${groups.map((groupName, i) => `<optgroup label="${groupName}">${group(i).map((it) => `<option ${it === s ? 'selected' : ''}>${title(it)}</option>`).join('')}</optgroup>`).join('')}</select>${icon('down')}</div><label for="brief">Tell Fenil about your project <small>(optional)</small></label>
<textarea id="brief" placeholder="Your goals, timeline or questions…" maxlength="700" rows="3"></textarea>
<button class="pill primary" type="submit">${icon('whatsapp')}Continue on WhatsApp</button><p class="hint">Review your message in WhatsApp before sending.</p>
</form><div class="direct">${contactLinks}</div></dialog>`
}

for (const s of catalog) {
  const home = !s.slug
  const base = baseFor(home)
  const out = 'dist' + path(s)
  const label = home ? 'Fenil Digital Marketing | Digital Marketing & IT Services' : title(s) + ' | ' + brand
  fs.mkdirSync(out, { recursive: true })
  const org = {
    '@type': 'Organization',
    name: brand,
    url,
    founder: { '@type': 'Person', name: founder },
    telephone: '+918200095497',
    email,
    areaServed: 'Worldwide',
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' }
  }
  const schema = {
    '@context': 'https://schema.org',
    ...(home ? org : { '@type': 'Service', name: title(s), serviceType: title(s), provider: org, areaServed: 'Worldwide', description: s.intro })
  }

  fs.writeFileSync(
    out + 'index.html',
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${label}</title>
<meta name="theme-color" content="#000000">
<meta name="description" content="${s.intro}">
<meta property="og:title" content="${label}">
<meta property="og:description" content="${s.intro}">
<meta property="og:type" content="website">
<meta property="og:image" content="${url}/assets/explorer.webp">
<meta property="og:url" content="${url + path(s)}">
<link rel="canonical" href="${url + path(s)}">
<link rel="icon" href="${base}assets/icon.svg" type="image/svg+xml">
<link rel="preload" as="font" href="${base}assets/Inter_700Bold.woff" type="font/woff" crossorigin>
<style>html,body{background:#000000;color:#ffffff}</style>
<script>(function(){try{var p=location.search.indexOf('intro=1')!==-1;var s=sessionStorage.getItem('fdm_intro_seen')==='1';var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if((!p&&s)||r)document.documentElement.classList.add('intro-skip');}catch(e){document.documentElement.classList.add('intro-skip');}})();</script>
<link rel="stylesheet" href="${base}styles.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script src="${base}vendor/three.min.js" defer></script>
<script src="${base}vendor/gsap.min.js" defer></script>
<script src="${base}vendor/ScrollTrigger.min.js" defer></script>
<script src="${base}vendor/lenis.min.js" defer></script>
<script src="${base}js/core.js" defer></script>
<script src="${base}js/hero-journey.js" defer></script>
<script src="${base}js/service-universe.js" defer></script>
<script src="${base}js/service-stages.js" defer></script>
</head>
<body data-slug="${s.slug}">
<a class="skiplink" href="#main">Skip to content</a>
${introOverlay}
${chromeOverlays}
${nav(s, home, base)}
<main id="main">
${home ? homeOdyssey(s, base) : detailHero(s, base) + serviceTour(s) + scope(s)}
${universeAndDirectory(s, home, base)}
${about}
</main>
${footer(base)}
${dialog(s)}
</body>
</html>`
  )
}

fs.writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    catalog.map((s) => '<url><loc>' + url + path(s) + '</loc></url>').join('') +
    '</urlset>'
)
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + url + '/sitemap.xml\n')
fs.writeFileSync('dist/.nojekyll', '')
fs.writeFileSync(
  'dist/404.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Orbit Not Found | ${brand}</title><style>html,body{margin:0;height:100%;background:#000;color:#fff;font-family:system-ui,-apple-system,sans-serif;display:grid;place-items:center;text-align:center}.box{max-width:460px;padding:32px}.k{color:#ff7714;font:400 12px/1 monospace;letter-spacing:.18em;text-transform:uppercase}h1{font-size:clamp(2.2rem,5vw,3.4rem);margin:14px 0}p{color:#b4b4bd;line-height:1.6}a{display:inline-block;margin-top:22px;padding:14px 28px;border-radius:999px;background:#ff7714;color:#000;font-weight:700;text-decoration:none}</style></head><body><div class="box"><div class="k">404 · Off Course</div><h1>Sector not found.</h1><p>Return to the Fenil Digital Marketing mission hub to explore our 26 interactive services.</p><a id="home-link" href="/">Return to Mission Hub</a></div><script>if(location.pathname.indexOf('/fenil-digital-marketing-space')===0)document.getElementById('home-link').href='/fenil-digital-marketing-space/';</script></body></html>`
)
fs.writeFileSync(
  'dist/assets/icon.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="black"/><path d="M9 38l7-29h25l-5 7H22l-5 22Z" fill="white"/><path d="M23 21h13l-5 6H21Z" fill="#ff7714"/></svg>'
)
console.log(`Built ${catalog.length} pages cleanly.`)
