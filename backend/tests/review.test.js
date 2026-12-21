process.env.NODE_ENV = 'test';

const { describe, it, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
require('../config/env');
const { connectDB, getDB, closeDB } = require('../config/db');
const { ensureIndexes } = require('../models/indexes');
const orderModel = require('../models/order');
const { createApp } = require('../app');
const { resolveTestUri } = require('./testDb');

describe('test database guard', () => {
  it('rejects a non-test database', () => {
    assert.throws(() => resolveTestUri({ MONGO_URI_TEST: 'mongodb://h/dailybasket' }), /Refusing/);
    assert.match(resolveTestUri({ MONGO_URI: 'mongodb://h/dailybasket' }), /dailybasket_test/);
  });
});

describe('second review', () => {
  let server; let base; let buyer; let admin; let seller;

  const api = async (method, path, body, token = buyer) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };
  const register = async (email) => (await api('POST', '/api/auth/register',
    { name: 'Test User', email, password: 'Passw0rd1' }, null)).data;
  const addProduct = async (slug, extra = { storeId: 's1' }) => (await getDB().collection('products')
    .insertOne({ slug, name: slug, price: 100, mrp: 100, stock: 10, ...extra })).insertedId;
  const product = (_id) => getDB().collection('products').findOne({ _id });
  const checkout = async (...ids) => {
    await api('DELETE', '/api/cart');
    for (const id of ids) await api('POST', '/api/cart/items', { productId: String(id), qty: 1 });
    return api('POST', '/api/orders', { mode: 'pickup', slot: 'today', paymentMethod: 'cod', storeId: 's1' });
  };

  before(async () => {
    await connectDB(resolveTestUri());
    await getDB().dropDatabase();
    await ensureIndexes(getDB());
    server = createApp().listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
    buyer = (await register('buyer@example.com')).token;
    admin = (await register('admin@example.com')).token;
    const owner = await register('seller@example.com');
    seller = owner.token;
    const users = getDB().collection('users');
    await users.updateOne({ email: 'admin@example.com' }, { $set: { role: 'admin' } });
    await users.updateOne({ email: 'seller@example.com' }, { $set: { role: 'seller' } });
    const { _id } = await users.findOne({ email: 'seller@example.com' });
    await getDB().collection('stores').insertMany([
      { id: 's1', name: 'One', ownerUserId: _id }, { id: 's2', name: 'Two' },
    ]);
  });
  after(async () => { server.close(); await getDB().dropDatabase(); await closeDB(); });

  it('does not let a stale seller or admin edit overwrite sold stock', async () => {
    const id = await addProduct('stale');
    await checkout(id); // stock 10 -> 9 while the edit form still shows 10
    for (const [path, token] of [[`/api/seller/products/${id}`, seller], [`/api/products/${id}`, admin]]) {
      assert.equal((await api('PATCH', path, { stock: 20 }, token)).status, 400);
      assert.equal((await api('PATCH', path, { stock: 20, expectedStock: 10 }, token)).status, 409);
    }
    assert.equal((await product(id)).stock, 9);
    assert.equal((await api('PATCH', `/api/seller/products/${id}`, { stock: 20, expectedStock: 9 }, seller)).status, 200);
    assert.equal((await product(id)).stock, 20);
  });

  it('rejects a product whose store does not exist, and uses the selected store as fallback', async () => {
    const ghost = await addProduct('ghost', { storeId: 'missing' });
    assert.equal((await checkout(ghost)).status, 400);
    assert.equal((await product(ghost)).stock, 10);
    const loose = await addProduct('loose', {});
    const res = await checkout(loose);
    assert.equal(res.status, 201);
    assert.equal(res.data.order.items[0].storeId, 's1');
  });

  it('cancels when a product was deleted, and logs the skipped restock', async () => {
    const gone = await addProduct('gone');
    const kept = await addProduct('kept');
    const { data } = await checkout(gone, kept);
    await getDB().collection('products').deleteOne({ _id: gone });
    const warn = mock.method(console, 'warn', () => {});
    const res = await api('POST', `/api/orders/${data.order.orderNumber}/cancel`);
    warn.mock.restore();
    assert.equal(res.status, 200);
    assert.equal((await product(kept)).stock, 10);
    assert.equal(warn.mock.callCount(), 1);
  });

  it('retries a duplicate order number without losing stock', async () => {
    const id = await addProduct('dup');
    const stub = mock.method(orderModel, 'createOrder');
    stub.mock.mockImplementationOnce(async () => {
      throw Object.assign(new Error('dup'), { code: 11000, keyPattern: { orderNumber: 1 } });
    });
    const res = await checkout(id);
    stub.mock.restore();
    assert.equal(res.status, 201);
    assert.equal((await product(id)).stock, 9);
  });

  it('does not let admin skip a slower shop to delivered', async () => {
    const { data } = await checkout(await addProduct('m1'), await addProduct('m2', { storeId: 's2' }));
    const number = data.order.orderNumber;
    for (const status of ['packed', 'out_for_delivery']) {
      await api('PATCH', `/api/seller/orders/${number}/status`, { status }, seller);
    }
    const res = await api('PATCH', `/api/orders/${number}/status`, { status: 'delivered' }, admin);
    assert.equal(res.status, 409);
  });

  it('keeps customers and sellers out of admin routes', async () => {
    for (const token of [buyer, seller]) {
      assert.equal((await api('GET', '/api/admin/shops', undefined, token)).status, 403);
      assert.equal((await api('PATCH', '/api/orders/x/status', { status: 'packed' }, token)).status, 403);
    }
  });

  it('rejects unsafe image links from admin product edits', async () => {
    const id = await addProduct('img');
    const res = await api('PATCH', `/api/products/${id}`, { imageUrl: 'javascript:alert(1)' }, admin);
    assert.equal(res.status, 400);
  });
});
