import { readFileSync, existsSync } from 'node:fs'
import nodePath from 'node:path'
import { catalog } from './services.mjs'
import assert from 'node:assert/strict'

const text = (file) => readFileSync(file, 'utf8')
const titles = new Set()
const descriptions = new Set()
const stageModes = new Set()
const map = text('dist/sitemap.xml')
let links = 0
let steps = 0

for (const page of catalog) {
  const dir = page.slug ? 'dist/' + page.slug : 'dist'
  const file = dir + '/index.html'
  const html = text(file)
  titles.add(html.match(/<title>(.*?)<\/title>/)[1])
  descriptions.add(html.match(/<meta name="description" content="(.*?)"/)[1])
  assert.equal((html.match(/<h1/g) || []).length, 1, `h1 count mismatch on ${file}`)
  assert(!html.includes('telemetry-chip'), `unexpected telemetry-chip left on ${file}`)
  assert.equal((html.match(/class="frame /g) || []).length, 4, `frame count mismatch on ${file}`)
  assert.equal((html.match(/class="chapter"/g) || []).length, 4, `chapter count mismatch on ${file}`)
  if (page.slug) {
    assert(html.includes('<option selected>'), `missing selected option on ${file}`)
    const m = html.match(/data-stage="([^"]+)"/)
    assert(m, `missing unique service data-stage on ${file}`)
    stageModes.add(m[1])
  }
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal((data.provider || data).telephone, '+918200095497')
  assert.equal((data.provider || data).email, 'fdimond423@gmail.com')
  assert(map.includes(html.match(/<link rel="canonical" href="([^"]+)/)[1] + '</loc>'))
  for (const [, link] of html.matchAll(/(?:href|src|poster|data-src)="([^"]+)"/g)) {
    if (link.startsWith('#')) {
      assert(html.includes('id="' + link.slice(1) + '"'), `${file}: missing anchor ${link}`)
    } else if (!/^(https?:|tel:|mailto:|data:)/i.test(link)) {
      const clean = link.split('#')[0].split('?')[0]
      const target = link.startsWith('/')
        ? nodePath.join('dist', clean)
        : nodePath.resolve(dir, clean)
      const resolved = clean.endsWith('/') || !nodePath.extname(clean) ? nodePath.join(target, 'index.html') : target
      assert(existsSync(resolved), `${file}: missing target ${resolved} for ${link}`)
    }
    links++
  }
  steps += page.chapters.length
}

for (const [, rel] of text('dist/styles.css').matchAll(/url\(([^)]+)\)/g)) {
  if (!rel.startsWith('data:') && !rel.startsWith('"data:')) {
    assert(existsSync('dist/' + rel), `missing css asset ${rel}`)
  }
}

assert.equal(titles.size, catalog.length)
assert.equal(descriptions.size, catalog.length)
assert.equal(stageModes.size, catalog.length - 1, 'Every one of the 26 service pages must have a distinct stage mode!')
console.log({
  pages: catalog.length,
  distinctTitles: titles.size,
  distinctDescriptions: descriptions.size,
  distinctServiceStages: stageModes.size,
  steps,
  links
})
