import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function loadEnv() {
  const env = {};
  try {
    const text = fs.readFileSync(path.join(ROOT, 'local', '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (key) env[key] = value;
    }
  } catch {
    // local/.env not present yet; fall back to the default target.
  }
  return env;
}

const API_TARGET = loadEnv().API_TARGET || 'https://staging.hitwicketsuperstars.com';
const target = new URL(API_TARGET);
const isHttps = target.protocol === 'https:';

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

function proxy(req, res, pathname, search) {
  const started = Date.now();
  const body = req.method === 'POST' || req.method === 'PUT' ? readBody(req) : Promise.resolve(Buffer.alloc(0));

  body.then((payload) => {
    const headers = { Accept: 'application/json' };
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
    if (req.headers['x-auth-token']) headers['x-auth-token'] = req.headers['x-auth-token'];

    const upstream = (isHttps ? https : http).request(
      `${target.origin}${pathname}${search}`,
      { method: req.method, headers },
      (upRes) => {
        const chunks = [];
        upRes.on('data', (chunk) => chunks.push(chunk));
        upRes.on('end', () => {
          const data = Buffer.concat(chunks);
          res.writeHead(upRes.statusCode || 502, {
            'Content-Type': upRes.headers['content-type'] || 'application/json',
          });
          res.end(data);
          console.log(`${req.method} ${pathname} -> ${upRes.statusCode} (${Date.now() - started}ms)`);
        });
      },
    );

    upstream.on('error', () => {
      if (!res.headersSent) res.writeHead(502);
      res.end('proxy error');
      console.log(`${req.method} ${pathname} -> 502 (${Date.now() - started}ms)`);
    });

    if (payload.length) upstream.write(payload);
    upstream.end();
  });
}

function serveStatic(res, pathname) {
  let p = decodeURIComponent(pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/events/babbar/')) {
    proxy(req, res, url.pathname, url.search);
  } else {
    serveStatic(res, url.pathname);
  }
});

server.listen(PORT, () => {
  console.log(`serving ${ROOT} on http://localhost:${PORT} -> ${API_TARGET}`);
});
