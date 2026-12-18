import fs from 'node:fs'
import { catalog } from './services.mjs'

for (const page of catalog) {
  const dir = page.slug ? page.slug + '/' : ''
  const prefix = dir ? '../' : './'
  const file = 'dist/' + dir + 'index.html'
  const html = fs.readFileSync(file, 'utf8').replace(/(href|src|poster|data-src)="\/([^"]*)"/g, (_, attr, dest) => {
    const [p, hash] = dest.split('#')
    const end = p === '' || p.endsWith('/') ? 'index.html' : ''
    return attr + '="' + prefix + p + end + (hash ? '#' + hash : '') + '"'
  })
  fs.writeFileSync(file, html)
}

console.log('Portable links rewritten for offline/disk usage.')
