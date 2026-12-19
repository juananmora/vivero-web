import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogTitle, escapeHtml, formatPrice, loadPlants, plantCard } from '../src/catalog.js';

const plant = { id: 'x', name: '<Aloe>', species: 'Aloe', light: 'sol', watering: 'bajo', price: 7.2 };

test('formats the price in euros', () => assert.equal(formatPrice(7.2), '7,20 €'));

test('escapes what comes from the API', () => {
  assert.equal(escapeHtml(`<a b="c">'&`), '&lt;a b=&quot;c&quot;&gt;&#39;&amp;');
  assert.ok(plantCard(plant).includes('&lt;Aloe&gt;'));
  assert.ok(plantCard({ ...plant, light: 'luna' }).includes('luna'));
});

test('reads the plants from the API', async () => {
  const fetchImpl = async (url) => {
    assert.equal(url, 'http://api/api/plants');
    return { ok: true, json: async () => ({ plants: [plant] }) };
  };
  assert.deepEqual(await loadPlants('http://api', fetchImpl), [plant]);
  await assert.rejects(loadPlants('http://api', async () => ({ ok: false, status: 500 })), /500/);
});

test('shows the plant count next to the catalogue title', () => {
  assert.equal(catalogTitle(12), 'Catálogo (12 plantas)');
  assert.equal(catalogTitle(1), 'Catálogo (1 planta)');
  assert.equal(catalogTitle(0), 'Catálogo (sin plantas)');
});
