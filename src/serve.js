import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = 'dist';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const port = Number(process.env.PORT ?? 8080);

createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = join(root, normalize(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(`${root}/`) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': `${types[extname(file)] ?? 'text/plain'}; charset=utf-8` });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`vivero-web on :${port}`));
