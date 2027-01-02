import { createReadStream, existsSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, posix, relative, resolve, sep } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const text = (res, status, body) => res.writeHead(status, { 'Content-Type': 'text/plain' }).end(body);

// The files are listed once, so the path that is opened never comes from a request.
const indexFiles = (root) => {
  const rootAbs = resolve(root);
  if (!existsSync(rootAbs)) return new Map();
  const files = readdirSync(rootAbs, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  return new Map(files.map((file) => [`/${relative(rootAbs, file).split(sep).join('/')}`, file]));
};

/** Serves the built site and forwards /api/* to the API, so the browser needs one address. */
export const createWeb = ({ root = 'dist', apiUpstream = 'http://localhost:3000' } = {}) => {
  const files = indexFiles(root);
  return createServer(async (req, res) => {
    const { pathname, search } = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') return text(res, 405, 'method not allowed');
    if (pathname.startsWith('/api/')) {
      try {
        const target = new URL(apiUpstream);
        target.pathname = pathname;
        target.search = search;
        const upstream = await fetch(target);
        res.writeHead(upstream.status, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(await upstream.text());
      } catch {
        return text(res, 502, 'the API does not answer');
      }
    }
    // normalize() collapses repeated slashes and keeps a trailing one, so /index.html/ stays a miss.
    const file = files.get(posix.normalize(pathname === '/' ? '/index.html' : pathname));
    if (!file) return text(res, 404, 'not found');
    res.writeHead(200, { 'Content-Type': `${types[extname(file)] ?? 'text/plain'}; charset=utf-8` });
    return createReadStream(file).pipe(res);
  });
};
