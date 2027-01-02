import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createWeb } from '../src/serve.js';
import { request } from 'node:http';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const listen = (server) =>
  new Promise((resolve) => server.listen(0, () => resolve(`http://localhost:${server.address().port}`)));

test('serves the site and forwards the API', async () => {
  const api = createServer((req, res) => res.end(JSON.stringify({ asked: req.url })));
  const web = createWeb({ root: 'public', apiUpstream: await listen(api) });
  const base = await listen(web);
  assert.match(await (await fetch(base)).text(), /Vivero/);
  assert.equal((await (await fetch(`${base}/api/plants?x=1`)).json()).asked, '/api/plants?x=1');
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  api.closeAllConnections();
  await new Promise((resolve) => api.close(resolve));
  assert.equal((await fetch(`${base}/api/plants`)).status, 502);
  web.closeAllConnections();
  web.close();
});

// fetch() normalises the path before sending it; request() sends it as written.
const rawGet = (base, path) =>
  new Promise((resolve, reject) => {
    request(base, { path }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    })
      .on('error', reject)
      .end();
  });

const stop = (server) => {
  server.closeAllConnections();
  server.close();
};

test('does not serve files outside root', async (t) => {
  const web = createWeb({ root: 'public' });
  t.after(() => stop(web));
  const base = await listen(web);
  for (const path of ['/..%2fpackage.json', '/../package.json', '/%2e%2e/package.json', '/..%5cpackage.json']) {
    assert.deepEqual(await rawGet(base, path), { status: 404, body: 'not found' }, path);
  }
});

test('does not serve a file requested with a trailing slash', async (t) => {
  const web = createWeb({ root: 'public' });
  t.after(() => stop(web));
  assert.equal((await rawGet(await listen(web), '/index.html/')).status, 404);
});

test('forwards manipulated paths only to the configured API', async (t) => {
  const asked = [];
  const strayed = [];
  const api = createServer((req, res) => res.end(String(asked.push(req.url))));
  const other = createServer((req, res) => res.end(String(strayed.push(req.url))));
  t.after(() => [api, other].forEach(stop));
  const web = createWeb({ root: 'public', apiUpstream: await listen(api) });
  t.after(() => stop(web));
  const base = await listen(web);
  const { host } = new URL(await listen(other));

  for (const [path, forwarded] of [
    [`//${host}/api/x`, '/api/x'],
    [`http://${host}/api/x`, '/api/x'],
    ['//evil.example/api/x', '/api/x'],
    ['/api/..%2f..%2fx', '/api/..%2f..%2fx'],
  ]) {
    asked.length = 0;
    assert.equal((await rawGet(base, path)).status, 200, path);
    assert.deepEqual(asked, [forwarded], path);
  }
  assert.deepEqual(strayed, []);
});

test('serves files in folders of root, also with repeated slashes', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'vivero-'));
  t.after(() => rmSync(root, { recursive: true }));
  mkdirSync(join(root, 'assets'));
  writeFileSync(join(root, 'assets', 'a.css'), 'a{}');
  const web = createWeb({ root });
  t.after(() => stop(web));
  const base = await listen(web);
  for (const path of ['/assets/a.css', '/.//assets//a.css']) {
    assert.deepEqual(await rawGet(base, path), { status: 200, body: 'a{}' }, path);
  }
  assert.equal((await fetch(`${base}/assets/a.css`)).headers.get('content-type'), 'text/css; charset=utf-8');
  assert.equal((await rawGet(base, '/assets')).status, 404);
});

test('answers 404 when root does not exist', async (t) => {
  const web = createWeb({ root: 'no-such-folder' });
  t.after(() => stop(web));
  assert.equal((await rawGet(await listen(web), '/')).status, 404);
});
