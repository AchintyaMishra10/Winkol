import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { api } from '../api.mjs';
import worker from '../dist/server/index.js';

const base = 'https://winkol.test';
const get = path => worker.fetch(new Request(base + path));
const post = (path, body) => worker.fetch(new Request(base + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
}));
const catalogResponse = await get('/api/catalog');
const catalog = await catalogResponse.json();
const { categories, products, cities } = catalog;
const address = { city: 'Bengaluru', pin: '560001' };

test('serves the source storefront and uses the same catalog in the Worker', async () => {
  const response = await get('/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(await response.text(), await readFile(new URL('../index.html', import.meta.url), 'utf8'));
  assert.equal(catalogResponse.status, 200);
  assert.equal(catalogResponse.headers.get('cache-control'), 'no-store');
  const directResponse = await api(new Request(base + '/api/catalog'), '/api/catalog');
  assert.deepEqual(await directResponse.json(), catalog);
  assert.equal(catalog.mode, 'demo');
});

test('every catalog item has a unique ID, a category, and valid display data', () => {
  assert.equal(categories.length, 12);
  assert.equal(new Set(categories.map(category => category.name)).size, categories.length);
  const names = new Set(categories.map(category => category.name));
  assert.equal(new Set(products.map(item => item.id)).size, products.length);
  for (const item of products) {
    assert.ok(item.id && item.name && item.size, JSON.stringify(item));
    assert.ok(names.has(item.category), item.id);
    if (item.price === null) {
      assert.equal(item.priceType, null, item.id);
    } else {
      assert.ok(Number.isFinite(item.price) && item.price > 0, item.id);
      assert.ok(['reference', 'sample'].includes(item.priceType), item.id);
    }
    if (!['Cigarettes', 'Snacks', 'Ice'].includes(item.category)) assert.ok(item.image, item.id);
  }
  for (const name of names) assert.ok(products.some(item => item.category === name), name);
  assert.equal(products.find(item => item.id === 'Beer-1').name, 'Kingfisher Premium Lager Beer');
  assert.ok(products.some(item => item.name === 'Bro Code Crafted Brut'));
  assert.ok(products.some(item => item.id === 'Cigarettes-4'));
});

test('every tracked WebP is linked and served with its original bytes', async () => {
  const folder = new URL('../drinks/', import.meta.url);
  const filenames = await readdir(folder);
  const paths = new Set(products.flatMap(item => item.image ? [item.image] : []));
  assert.deepEqual([...paths].sort(), filenames.map(name => '/drinks/' + name).sort());
  for (const path of ['/hero.webp', ...paths]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), 'image/webp', path);
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', path);
    assert.deepEqual(data, await readFile(new URL('..' + path, import.meta.url)), path);
  }
});

test('all demo PIN codes resolve and a valid out-of-area PIN is reported', async () => {
  const coverage = {
    Bengaluru: ['560001', '560034', '560038', '560066', '560095', '560102'],
    Mysuru: ['570001', '570002', '570004'],
    Mangaluru: ['575001', '575002', '575003'],
    Hubballi: ['580020', '580021', '580023'],
  };
  assert.deepEqual(cities.map(city => city.name), Object.keys(coverage));
  for (const [city, pins] of Object.entries(coverage)) {
    for (const pin of pins) {
      const response = await post('/api/location', { city, pin });
      assert.equal(response.status, 200);
      assert.deepEqual((({ city, pin, covered }) => ({ city, pin, covered }))(await response.json()), {
        city, pin, covered: true,
      });
    }
  }
  const outside = await post('/api/location', { ...address, pin: '110001' });
  assert.equal(outside.status, 200);
  assert.equal((await outside.json()).covered, false);
});

test('location rejects invalid city and PIN combinations', async () => {
  for (const input of [null, {}, { ...address, city: 'Delhi' }, { ...address, pin: 'abc' },
    { ...address, pin: 560001 }, { ...address, pin: '060001' }, { ...address, pin: '5600011' }]) {
    const response = await post('/api/location', input);
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /city.*PIN code/);
  }
});

test('simulated checkout accepts every item and the documented quantity limit', async () => {
  const items = Object.fromEntries(products.map(item => [item.id, 1]));
  items['Beer-1'] = 20;
  const response = await post('/api/checkout', { ...address, items });
  assert.equal(response.status, 200);
  const order = await response.json();
  assert.equal(order.quantity, products.length + 19);
  assert.match(order.reference, /^DEMO-[A-F0-9]{8}$/);
  assert.equal(order.mode, 'demo');
  assert.equal(order.delivery, false);
});

test('checkout rejects invalid quantities, unknown IDs and out-of-area orders', async () => {
  for (const items of [null, [], {}, { missing: 1 }, { 'Beer-1': 0 }, { 'Beer-1': -1 },
    { 'Beer-1': 1.5 }, { 'Beer-1': 21 }, { 'Beer-1': '1' }]) {
    const response = await post('/api/checkout', { ...address, items });
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  }
  assert.equal((await post('/api/checkout', { ...address, pin: '110001', items: { 'Beer-1': 1 } })).status, 400);
});

test('handles unsupported methods, malformed JSON and missing routes', async () => {
  assert.equal((await post('/api/catalog', {})).status, 405);
  for (const path of ['/api/location', '/api/checkout']) {
    assert.equal((await get(path)).status, 405);
    const invalid = await worker.fetch(new Request(base + path, { method: 'POST', body: '{' }));
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).error, 'Invalid request.');
  }
  for (const path of ['/missing', '/api/missing', '/drinks/missing.webp']) {
    assert.equal((await get(path)).status, 404);
  }
});
