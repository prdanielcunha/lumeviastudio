import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4'
};

function sendFile(req, res, data, type) {
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
  if (type === 'video/mp4') headers['Accept-Ranges'] = 'bytes';
  const range = type === 'video/mp4' && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (range) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
    if (start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${data.length}` });
      return res.end();
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Content-Length': end - start + 1 });
    return res.end(data.subarray(start, end + 1));
  }
  res.writeHead(200, { ...headers, 'Content-Length': data.length });
  res.end(data);
}

http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const local = path.startsWith('/local-studio/');
    const root = resolve(local ? 'studio' : 'public');
    let rel = local ? path.slice(14) : path.slice(1);
    if (/^c\/[0-9a-f-]{36}\/?$/.test(rel)) rel = 'c/index.html';
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    const file = resolve(root, rel);
    if (!file.startsWith(root + sep)) throw Error();
    sendFile(req, res, await readFile(file), types[extname(file)] || 'application/octet-stream');
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}).listen(Number(process.env.PORT) || 4173, '127.0.0.1', () => console.log('http://localhost:4173'));
