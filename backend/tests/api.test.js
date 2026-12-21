process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const config = require('../config/env');
const { connectDB, getDB, closeDB } = require('../config/db');
const { ensureIndexes } = require('../models/indexes');
const { hashPassword } = require('../utils/passwords');
const { createApp } = require('../app');
const { resolveTestUri } = require('./testDb');

const TEST_URI = resolveTestUri();

let server;
let baseUrl;

async function api(method, route, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

describe('Daily Basket API', () => {
  const state = {
    adminToken: null,
    userToken: null,
    secondToken: null,
    productId: null,
    orderId: null,
  };

  before(async () => {
    await connectDB(TEST_URI);
    const db = getDB();
    await db.dropDatabase();
    await ensureIndexes(db);

    await db.collection('stores').insertOne({
      id: 'test-store',
      name: 'Daily Basket Test Store',
      area: 'Test Area',
      city: 'Bengaluru',
      address: '1 Test Road',
      pincode: '560001',
      distanceKm: 1,
      slots: ['Ready in 30 min'],
    });

    const passwordHash = await hashPassword('AdminPass123');
    await db.collection('users').insertOne({
      name: 'Test Admin',
      email: 'admin@dailybasket.test',
      passwordHash,
      role: 'admin',
      dob: '',
      gender: '',
      addresses: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const app = createApp();
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    const db = getDB();
    if (/test/i.test(new URL(TEST_URI).pathname)) {
      await db.dropDatabase();
    }
    await closeDB();
  });

  it('GET /api/health reports a real database connection', async () => {
    const { status, data } = await api('GET', '/api/health');
    assert.equal(status, 200);
    assert.equal(data.success, true);
    assert.equal(data.database, 'connected');
  });

  it('rejects NoSQL operator injection in the body', async () => {
    const { status } = await api('POST', '/api/auth/login', {
      body: { identifier: { $gt: '' }, password: 'Whatever123' },
    });
    assert.equal(status, 400);
  });

  it('rejects weak passwords during registration', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { name: 'Test User', email: 'user@example.com', password: 'short' },
    });
    assert.equal(status, 400);
    assert.equal(data.success, false);
  });

  it('registers a user and never returns the password hash', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: {
        name: 'Test User',
        email: 'User@Example.com',
        password: 'UserPass123',
        phone: '9876543210',
      },
    });

    assert.equal(status, 201);
    assert.ok(data.token);
    assert.equal(data.user.email, 'user@example.com');
    assert.equal(data.user.phone, '9876543210');
    assert.equal(data.user.role, 'customer');
    assert.equal(data.user.passwordHash, undefined);
    state.userToken = data.token;
  });

  it('blocks duplicate accounts', async () => {
    const { status } = await api('POST', '/api/auth/register', {
      body: { name: 'Another User', email: 'user@example.com', password: 'UserPass123' },
    });
    assert.equal(status, 409);
  });

  it('rejects a wrong password and accepts login by phone', async () => {
    const wrong = await api('POST', '/api/auth/login', {
      body: { identifier: 'user@example.com', password: 'WrongPass123' },
    });
    assert.equal(wrong.status, 401);

    const right = await api('POST', '/api/auth/login', {
      body: { identifier: '9876543210', password: 'UserPass123' },
    });
    assert.equal(right.status, 200);
    assert.ok(right.data.token);
  });

  it('returns the current profile without sensitive fields', async () => {
    const { status, data } = await api('GET', '/api/auth/me', { token: state.userToken });
    assert.equal(status, 200);
    assert.equal(data.user.email, 'user@example.com');
    assert.equal(data.user.passwordHash, undefined);
  });

  it('blocks customers from admin product routes', async () => {
    const { status } = await api('POST', '/api/products', {
      token: state.userToken,
      body: { name: 'Nope', brand: 'Nope', categorySlug: 'nope', unit: '1 pc', price: 1, mrp: 1 },
    });
    assert.equal(status, 403);
  });

  it('lets an admin create categories and products', async () => {
    const login = await api('POST', '/api/auth/login', {
      body: { identifier: 'admin@dailybasket.test', password: 'AdminPass123' },
    });
    assert.equal(login.status, 200);
    state.adminToken = login.data.token;

    const category = await api('POST', '/api/categories', {
      token: state.adminToken,
      body: {
        name: 'Test Produce',
        departmentSlug: 'produce',
        icon: 'carrot',
        blurb: 'Test category',
        tone: 'sage',
      },
    });
    assert.equal(category.status, 201);
    assert.equal(category.data.category.slug, 'test-produce');

    const product = await api('POST', '/api/products', {
      token: state.adminToken,
      body: {
        name: 'Test Carrots',
        brand: 'Test Farm',
        categorySlug: 'test-produce',
        unit: '500 g',
        price: 100,
        mrp: 120,
        stock: 5,
        icon: 'carrot',
        tone: 'sage',
        tags: ['featured'],
      },
    });
    assert.equal(product.status, 201);
    assert.equal(product.data.product.departmentSlug, 'produce');
    assert.equal(product.data.product.stock, 5);
    state.productId = product.data.product.id;
  });

  it('lists, searches and fetches products, and 404s unknown products', async () => {
    const list = await api('GET', '/api/products?search=carrot&category=test-produce');
    assert.equal(list.status, 200);
    assert.equal(list.data.total, 1);
    assert.equal(list.data.items[0].name, 'Test Carrots');

    const byId = await api('GET', `/api/products/${state.productId}`);
    assert.equal(byId.status, 200);
    assert.equal(byId.data.product.id, state.productId);

    const missing = await api('GET', '/api/products/does-not-exist');
    assert.equal(missing.status, 404);

    const categories = await api('GET', '/api/categories');
    assert.equal(categories.status, 200);
    assert.ok(categories.data.categories.some((entry) => entry.slug === 'test-produce'));
  });

  it('validates cart quantities and calculates subtotal from database prices', async () => {
    const tooMany = await api('POST', '/api/cart/items', {
      token: state.userToken,
      body: { productId: state.productId, qty: 99 },
    });
    assert.equal(tooMany.status, 400);

    const added = await api('POST', '/api/cart/items', {
      token: state.userToken,
      body: { productId: state.productId, qty: 2 },
    });
    assert.equal(added.status, 200);
    assert.equal(added.data.cart.itemCount, 2);
    assert.equal(added.data.cart.subtotal, 200);
    assert.equal(added.data.cart.items[0].product.price, 100);
  });

  it('creates an order from the server cart and decrements stock', async () => {
    const { status, data } = await api('POST', '/api/orders', {
      token: state.userToken,
      body: {
        mode: 'pickup',
        slot: 'Today 5-8 pm',
        paymentMethod: 'cod',
        storeId: 'test-store',
      },
    });

    assert.equal(status, 201);
    assert.equal(data.order.status, 'placed');
    assert.equal(data.order.subtotal, 200);
    assert.equal(data.order.deliveryFee, 0);
    assert.equal(data.order.handlingFee, 5);
    assert.equal(data.order.total, 205);
    assert.equal(data.order.items[0].price, 100);
    state.orderId = data.order.id;

    const product = await api('GET', `/api/products/${state.productId}`);
    assert.equal(product.data.product.stock, 3);

    const cart = await api('GET', '/api/cart', { token: state.userToken });
    assert.equal(cart.data.cart.itemCount, 0);
  });

  it("prevents another user from reading someone else's order", async () => {
    const second = await api('POST', '/api/auth/register', {
      body: { name: 'Second User', email: 'second@example.com', password: 'SecondPass123' },
    });
    assert.equal(second.status, 201);
    state.secondToken = second.data.token;

    const forbidden = await api('GET', `/api/orders/${state.orderId}`, { token: state.secondToken });
    assert.equal(forbidden.status, 403);
  });

  it('allows admin status updates and owner cancellation with restock', async () => {
    const packed = await api('PATCH', `/api/orders/${state.orderId}/status`, {
      token: state.adminToken,
      body: { status: 'packed' },
    });
    assert.equal(packed.status, 200);
    assert.equal(packed.data.order.status, 'packed');

    const cancelled = await api('POST', `/api/orders/${state.orderId}/cancel`, {
      token: state.userToken,
    });
    assert.equal(cancelled.status, 200);
    assert.equal(cancelled.data.order.status, 'cancelled');

    const product = await api('GET', `/api/products/${state.productId}`);
    assert.equal(product.data.product.stock, 5);
  });

  it('requires authentication for the cart', async () => {
    const { status } = await api('GET', '/api/cart');
    assert.equal(status, 401);
  });
});
