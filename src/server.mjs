import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../dist');
const port = Number(process.env.PORT || process.argv[2] || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm'
};

function resolveFile(reqPath) {
  const cleanPath = decodeURIComponent(reqPath.split('?')[0]);
  const safePath = path.normalize(cleanPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let target = path.join(rootDir, safePath);
  if (!target.startsWith(rootDir)) return null;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target) && !path.extname(target)) {
    const htmlCandidate = target + '.html';
    const indexCandidate = path.join(target, 'index.html');
    if (fs.existsSync(indexCandidate)) target = indexCandidate;
    else if (fs.existsSync(htmlCandidate)) target = htmlCandidate;
  }
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) return null;
  return target;
}

const server = http.createServer((req, res) => {
  const filePath = resolveFile(req.url || '/');
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-cache');

  const sendStream = (opts) => {
    const stream = fs.createReadStream(filePath, opts);
    res.on('close', () => stream.destroy());
    stream.on('error', () => { if (!res.headersSent) res.writeHead(500); res.end(); });
    stream.pipe(res);
  };

  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      if (start >= total || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': end - start + 1,
        'Content-Type': type
      });
      if (req.method === 'HEAD') { res.end(); return; }
      sendStream({ start, end });
      return;
    }
  }

  res.writeHead(200, {
    'Content-Length': total,
    'Content-Type': type
  });
  if (req.method === 'HEAD') { res.end(); return; }
  sendStream();
});

server.keepAliveTimeout = 2000;
server.headersTimeout = 5000;
server.listen(port, '127.0.0.1', () => {
  console.log(`Fenil Digital Marketing running at http://127.0.0.1:${port}/`);
});
