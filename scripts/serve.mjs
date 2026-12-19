import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'www');
const port = +process.env.PORT || 5173;
const idleMin = process.env.IDLE_MINUTES === undefined ? 30 : +process.env.IDLE_MINUTES;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

let last = Date.now();
if (idleMin > 0) setInterval(() => { if (Date.now() - last > idleMin * 60000) { console.log('Sin peticiones: apagando.'); process.exit(0); } }, 30000).unref();

http.createServer(async (req, res) => {
  last = Date.now();
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (!path) path = 'index.html';
  try {
    const data = await readFile(join(root, path));
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end('no encontrado'); }
}).listen(port, () => console.log(`http://localhost:${port}`));
