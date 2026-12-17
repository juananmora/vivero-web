import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createWeb } from '../src/serve.js';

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
