process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { connectDB, getDB, closeDB } = require('../config/db');
const { ensureIndexes } = require('../models/indexes');
const { createApp } = require('../app');

const { resolveTestUri } = require('./testDb');

const uri = process.env.MONGO_URI_TEST && resolveTestUri();

describe('order integrity', { skip: !uri && 'set MONGO_URI_TEST' }, () => {
  let server; let base; let token; let admin; let productId;

  const api = async (method, path, body, auth = token) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(auth ? { authorization: `Bearer ${auth}` } : {}) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };
  const stock = async () => (await getDB().collection('products').findOne({ _id: productId })).stock;
  const register = async (email, phone) => api('POST', '/api/auth/register',
    { name: 'Test User', email, password: 'Passw0rd1', ...(phone ? { phone } : {}) }, null);
  const checkout = () => api('POST', '/api/orders',
    { mode: 'pickup', slot: 'today', paymentMethod: 'cod', storeId: 's1' });
  const newOrder = async () => {
    await api('POST', '/api/cart/items', { productId: String(productId), qty: 2 });
    return checkout();
  };

  before(async () => {
    await connectDB(uri);
    await getDB().dropDatabase();
    await ensureIndexes(getDB());
    await getDB().collection('stores').insertOne({ id: 's1', name: 'Shop' });
    productId = (await getDB().collection('products')
      .insertOne({ slug: 'rice', name: 'Rice', price: 100, stock: 10, storeId: 's1' })).insertedId;
    server = createApp().listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
    token = (await register('a@example.com')).data.token;
    admin = (await register('b@example.com', '9123456789')).data.token;
    await getDB().collection('users').updateOne({ email: 'b@example.com' }, { $set: { role: 'admin' } });
  });
  after(async () => { server.close(); await getDB().dropDatabase(); await closeDB(); });

  it('accepts several users without a phone, and numbers starting with 91', async () => {
    assert.equal((await register('c@example.com')).status, 201);
    assert.ok(token && admin);
  });

  it('restocks once when cancellations race', async () => {
    const { data } = await newOrder();
    assert.equal(await stock(), 8);
    const results = await Promise.all(Array.from({ length: 5 },
      () => api('POST', `/api/orders/${data.order.orderNumber}/cancel`)));
    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(await stock(), 10);
    const revive = await api('PATCH', `/api/orders/${data.order.orderNumber}/status`, { status: 'placed' }, admin);
    assert.equal(revive.status, 409);
  });

  it('creates one order when checkout is double-submitted', async () => {
    await api('POST', '/api/cart/items', { productId: String(productId), qty: 2 });
    const results = await Promise.all([checkout(), checkout()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
    assert.equal(await stock(), 8);
  });

  it('blocks skipping or reversing statuses', async () => {
    const { data } = await newOrder();
    const patch = (status) => api('PATCH', `/api/orders/${data.order.orderNumber}/status`, { status }, admin);
    assert.equal((await patch('delivered')).status, 409);
    for (const status of ['packed', 'out_for_delivery', 'delivered']) {
      assert.equal((await patch(status)).status, 200);
    }
    assert.equal((await patch('cancelled')).status, 409);
  });
});
