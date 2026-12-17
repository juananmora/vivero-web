import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const text = (res, status, body) => res.writeHead(status, { 'Content-Type': 'text/plain' }).end(body);

/** Serves the built site and forwards /api/* to the API, so the browser needs one address. */
export const createWeb = ({ root = 'dist', apiUpstream = 'http://localhost:3000' } = {}) =>
  createServer(async (req, res) => {
    const { pathname, search } = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') return text(res, 405, 'method not allowed');
    if (pathname.startsWith('/api/')) {
      try {
        const upstream = await fetch(`${apiUpstream}${pathname}${search}`);
        res.writeHead(upstream.status, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(await upstream.text());
      } catch {
        return text(res, 502, 'the API does not answer');
      }
    }
    const file = join(root, normalize(pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(`${normalize(root)}/`) || !existsSync(file)) return text(res, 404, 'not found');
    res.writeHead(200, { 'Content-Type': `${types[extname(file)] ?? 'text/plain'}; charset=utf-8` });
    return createReadStream(file).pipe(res);
  });
