process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
require('../config/env');
const { connectDB, getDB, closeDB } = require('../config/db');
const { ensureIndexes } = require('../models/indexes');
const { createApp } = require('../app');
const { resolveTestUri } = require('./testDb');

describe('storefront visibility', () => {
  let server; let base;
  const get = async (path) => {
    const res = await fetch(base + path);
    return { status: res.status, data: await res.json() };
  };

  before(async () => {
    await connectDB(resolveTestUri());
    await getDB().dropDatabase();
    await ensureIndexes(getDB());
    await getDB().collection('stores').insertMany([
      { id: 'open', name: 'Open' }, { id: 'shut', name: 'Shut', status: 'suspended' },
    ]);
    await getDB().collection('products').insertMany([
      { slug: 'visible', name: 'Visible', price: 5, stock: 5, storeId: 'open' },
      { slug: 'hidden', name: 'Hidden', price: 5, stock: 5, storeId: 'shut' },
      { slug: 'archived', name: 'Archived', price: 5, stock: 5, storeId: 'open', archived: true },
    ]);
    server = createApp().listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
  });
  after(async () => { server.close(); await getDB().dropDatabase(); await closeDB(); });

  it('lists only products from open shops', async () => {
    const { data } = await get('/api/products');
    assert.deepEqual(data.items.map((item) => item.slug), ['visible']);
  });

  it('returns 404 for suspended-shop and archived product pages', async () => {
    assert.equal((await get('/api/products/visible')).status, 200);
    assert.equal((await get('/api/products/hidden')).status, 404);
    assert.equal((await get('/api/products/archived')).status, 404);
  });
});
