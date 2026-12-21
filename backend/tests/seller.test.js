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
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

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
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

async function upload(token, buffer, contentType) {
  const response = await fetch(`${baseUrl}/api/seller/uploads`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': contentType,
    },
    body: buffer,
  });
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

describe('Shop owner portal API', () => {
  const state = {
    sellerToken: null,
    seller2Token: null,
    customerToken: null,
    shop1: null,
    shop2: null,
    product1: null,
    product2: null,
    order1: null,
    multiOrder: null,
    imageUrl: null,
  };

  before(async () => {
    await connectDB(TEST_URI);
    const db = getDB();
    await db.dropDatabase();
    await ensureIndexes(db);

    await db.collection('categories').insertOne({
      slug: 'seller-produce',
      name: 'Seller Produce',
      departmentSlug: 'produce',
      icon: 'carrot',
      blurb: 'Test category',
      tone: 'sage',
    });

    const passwordHash = await hashPassword('AdminPass123');
    await db.collection('users').insertOne({
      name: 'Test Admin',
      email: 'admin@dailybasket.test',
      passwordHash,
      role: 'admin',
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
    if (/test/i.test(new URL(TEST_URI).pathname)) await db.dropDatabase();
    await closeDB();
  });

  it('keeps customer registration working', async () => {
    const result = await api('POST', '/api/auth/register', {
      body: { name: 'Portal Customer', email: 'portal@example.com', password: 'Customer123', phone: '9000000001' },
    });
    assert.equal(result.status, 201);
    assert.equal(result.data.user.role, 'customer');
    state.customerToken = result.data.token;
  });

  it('onboards two shop owners without granting admin access', async () => {
    const first = await api('POST', '/api/auth/register', {
      body: { name: 'Seller One', email: 'seller1@example.com', password: 'SellerPass123', phone: '9000000002' },
    });
    assert.equal(first.status, 201);
    state.sellerToken = first.data.token;

    const shop1 = await api('POST', '/api/seller/apply', {
      token: state.sellerToken,
      body: {
        name: 'Green Corner',
        description: 'Fresh produce from the neighbourhood.',
        phone: '9000000002',
        email: 'seller1@example.com',
        area: 'Indiranagar',
        city: 'Bengaluru',
        address: '12 Test Street',
        pincode: '560038',
        openingHours: '8 am - 9 pm',
      },
    });
    assert.equal(shop1.status, 201);
    assert.equal(shop1.data.shop.status, 'active');
    assert.equal(shop1.data.user.role, 'seller');
    assert.notEqual(shop1.data.user.role, 'admin');
    state.shop1 = shop1.data.shop;

    const second = await api('POST', '/api/auth/register', {
      body: { name: 'Seller Two', email: 'seller2@example.com', password: 'SellerPass123', phone: '9000000003' },
    });
    state.seller2Token = second.data.token;
    const shop2 = await api('POST', '/api/seller/apply', {
      token: state.seller2Token,
      body: {
        name: 'Second Pantry',
        area: 'Koramangala',
        city: 'Bengaluru',
        address: '44 Test Street',
        pincode: '560034',
        phone: '9000000003',
      },
    });
    assert.equal(shop2.status, 201);
    state.shop2 = shop2.data.shop;
  });

  it('rejects invalid and oversized product images', async () => {
    const invalid = await upload(state.sellerToken, Buffer.from('not an image'), 'text/plain');
    assert.equal(invalid.status, 415);

    const fakePng = await upload(state.sellerToken, Buffer.from('not really a png'), 'image/png');
    assert.equal(fakePng.status, 415);

    const oversized = await upload(state.sellerToken, Buffer.alloc(config.maxUploadBytes + 1024, 1), 'image/png');
    assert.equal(oversized.status, 413);
  });

  it('uploads a valid image and creates a product with private cost', async () => {
    const uploaded = await upload(state.sellerToken, PNG, 'image/png');
    assert.equal(uploaded.status, 201);
    assert.match(uploaded.data.url, /^\/uploads\/.+\.png$/);
    state.imageUrl = uploaded.data.url;

    const created = await api('POST', '/api/seller/products', {
      token: state.sellerToken,
      body: {
        name: 'Owner Test Carrots',
        brand: 'Green Corner',
        categorySlug: 'seller-produce',
        unit: '500 g',
        price: 100,
        mrp: 120,
        stock: 12,
        cost: 40,
        imageUrl: state.imageUrl,
        description: 'Test carrots',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.product.cost, 40);
    assert.equal(created.data.product.storeId, state.shop1.id);
    assert.equal(created.data.product.imageUrl, state.imageUrl);
    state.product1 = created.data.product;

    const publicList = await api('GET', '/api/products?category=seller-produce');
    assert.equal(publicList.status, 200);
    const publicProduct = publicList.data.items.find((item) => item.id === state.product1.id);
    assert.ok(publicProduct);
    assert.equal(publicProduct.cost, undefined);
    assert.equal(publicProduct.storeId, state.shop1.id);
    assert.equal(publicProduct.imageUrl, state.imageUrl);

    const secondProduct = await api('POST', '/api/seller/products', {
      token: state.seller2Token,
      body: {
        name: 'Second Shop Lentils',
        brand: 'Second Pantry',
        categorySlug: 'seller-produce',
        unit: '1 kg',
        price: 100,
        mrp: 100,
        stock: 5,
      },
    });
    assert.equal(secondProduct.status, 201);
    assert.equal(secondProduct.data.product.cost, undefined);
    state.product2 = secondProduct.data.product;
  });

  it('prevents owners from editing or reading another owner product', async () => {
    const crossRead = await api('GET', `/api/seller/products/${state.product1.id}`, {
      token: state.seller2Token,
    });
    assert.equal(crossRead.status, 404);

    const crossEdit = await api('PATCH', `/api/seller/products/${state.product1.id}`, {
      token: state.seller2Token,
      body: { price: 1 },
    });
    assert.equal(crossEdit.status, 404);

    const reverse = await api('PATCH', `/api/seller/products/${state.product2.id}`, {
      token: state.sellerToken,
      body: { price: 1 },
    });
    assert.equal(reverse.status, 404);
  });

  it('creates a customer order and notifies only the owning shop once', async () => {
    const added = await api('POST', '/api/cart/items', {
      token: state.customerToken,
      body: { productId: state.product1.id, qty: 1 },
    });
    assert.equal(added.status, 200);

    const order = await api('POST', '/api/orders', {
      token: state.customerToken,
      body: { mode: 'pickup', slot: 'Today 5-8 pm', paymentMethod: 'cod', storeId: state.shop1.id },
    });
    assert.equal(order.status, 201);
    assert.equal(order.data.order.status, 'placed');
    assert.equal(order.data.order.items[0].storeId, state.shop1.id);
    assert.equal(order.data.order.items[0].fulfillmentStatus, 'placed');
    state.order1 = order.data.order;

    const notifications = await api('GET', '/api/seller/notifications', { token: state.sellerToken });
    assert.equal(notifications.status, 200);
    assert.equal(notifications.data.unreadCount, 1);
    assert.equal(notifications.data.items.length, 1);
    assert.equal(notifications.data.items[0].orderNumber, state.order1.orderNumber);

    const notificationsAgain = await api('GET', '/api/seller/notifications', { token: state.sellerToken });
    assert.equal(notificationsAgain.data.items.length, 1, 'polling must not duplicate the alert');

    const otherShop = await api('GET', '/api/seller/notifications', { token: state.seller2Token });
    assert.equal(otherShop.data.unreadCount, 0);
  });

  it('enforces shop isolation for orders and finance', async () => {
    const own = await api('GET', `/api/seller/orders/${state.order1.orderNumber}`, { token: state.sellerToken });
    assert.equal(own.status, 200);
    assert.equal(own.data.order.items.length, 1);

    const other = await api('GET', `/api/seller/orders/${state.order1.orderNumber}`, { token: state.seller2Token });
    assert.equal(other.status, 404);

    const otherFinance = await api('GET', '/api/seller/finance?period=30d', { token: state.seller2Token });
    assert.equal(otherFinance.status, 200);
    assert.equal(otherFinance.data.summary.grossSales, 0);
    assert.equal(otherFinance.data.summary.totalOrders, 0);
  });

  it('updates only the owner share of a multi-shop order', async () => {
    await api('POST', '/api/cart/items', {
      token: state.customerToken,
      body: { productId: state.product1.id, qty: 1 },
    });
    await api('POST', '/api/cart/items', {
      token: state.customerToken,
      body: { productId: state.product2.id, qty: 1 },
    });
    const order = await api('POST', '/api/orders', {
      token: state.customerToken,
      body: { mode: 'pickup', slot: 'Today 6-8 pm', paymentMethod: 'cod', storeId: state.shop1.id },
    });
    assert.equal(order.status, 201);
    state.multiOrder = order.data.order;

    const seller2View = await api('GET', `/api/seller/orders/${state.multiOrder.orderNumber}`, {
      token: state.seller2Token,
    });
    assert.equal(seller2View.status, 200);
    assert.equal(seller2View.data.order.items.length, 1);
    assert.equal(seller2View.data.order.items[0].productId, state.product2.id);
    assert.equal(seller2View.data.order.subtotal, 100);

    const advance = await api('PATCH', `/api/seller/orders/${state.multiOrder.orderNumber}/status`, {
      token: state.sellerToken,
      body: { status: 'packed' },
    });
    assert.equal(advance.status, 200);
    assert.equal(advance.data.order.shopStatus, 'packed');

    const seller2Order = await api('GET', `/api/seller/orders/${state.multiOrder.orderNumber}`, {
      token: state.seller2Token,
    });
    assert.equal(seller2Order.data.order.shopStatus, 'placed');
    assert.equal(seller2Order.data.order.items[0].fulfillmentStatus, 'placed');
  });

  it('computes revenue, COGS and net profit from delivered orders only', async () => {
    let finance = await api('GET', '/api/seller/finance?period=30d', { token: state.sellerToken });
    assert.equal(finance.status, 200);
    assert.equal(finance.data.summary.grossSales, 0, 'placed orders are not revenue');

    for (const status of ['packed', 'out_for_delivery', 'delivered']) {
      const updated = await api('PATCH', `/api/seller/orders/${state.order1.orderNumber}/status`, {
        token: state.sellerToken,
        body: { status },
      });
      assert.equal(updated.status, 200);
    }

    finance = await api('GET', '/api/seller/finance?period=30d', { token: state.sellerToken });
    assert.equal(finance.status, 200);
    assert.equal(finance.data.summary.grossSales, 100);
    assert.equal(finance.data.summary.cogs, 40);
    assert.equal(finance.data.summary.estimatedGrossProfit, 60);
    assert.equal(finance.data.summary.netProfit, 60);
    assert.equal(finance.data.summary.costDataComplete, true);

    const expense = await api('POST', '/api/seller/expenses', {
      token: state.sellerToken,
      body: { storeId: state.shop1.id, title: 'Packaging', category: 'Supplies', amount: 10 },
    });
    assert.equal(expense.status, 201);

    finance = await api('GET', '/api/seller/finance?period=30d', { token: state.sellerToken });
    assert.equal(finance.data.summary.expenses, 10);
    assert.equal(finance.data.summary.netProfit, 50);

    const dashboard = await api('GET', '/api/seller/dashboard', { token: state.sellerToken });
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.data.metrics.products.listed, 1);
    assert.ok(dashboard.data.metrics.totalOrders >= 2);
    assert.equal(dashboard.data.recentOrders.length >= 1, true);
  });

  it('does not invent profit when delivered products have no cost', async () => {
    await api('POST', '/api/cart/items', {
      token: state.customerToken,
      body: { productId: state.product2.id, qty: 1 },
    });
    const order = await api('POST', '/api/orders', {
      token: state.customerToken,
      body: { mode: 'pickup', slot: 'Today 7-9 pm', paymentMethod: 'cod', storeId: state.shop2.id },
    });
    assert.equal(order.status, 201);

    for (const status of ['packed', 'out_for_delivery', 'delivered']) {
      const updated = await api('PATCH', `/api/seller/orders/${order.data.order.orderNumber}/status`, {
        token: state.seller2Token,
        body: { status },
      });
      assert.equal(updated.status, 200);
    }

    const finance = await api('GET', '/api/seller/finance?period=30d', { token: state.seller2Token });
    assert.equal(finance.status, 200);
    assert.equal(finance.data.summary.grossSales, 100);
    assert.equal(finance.data.summary.costDataComplete, false);
    assert.equal(finance.data.summary.estimatedGrossProfit, null);
    assert.equal(finance.data.summary.netProfit, null);
    assert.equal(finance.data.summary.missingCostItems, 1);
  });

  it('persists notification preferences and alert settings', async () => {
    const initial = await api('GET', '/api/seller/notification-preferences', { token: state.sellerToken });
    assert.equal(initial.status, 200);
    assert.equal(initial.data.preferences.sound, 'chime');

    const updated = await api('PATCH', '/api/seller/notification-preferences', {
      token: state.sellerToken,
      body: { soundEnabled: true, sound: 'bell', volume: 0.35, browserNotifications: false },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.preferences.sound, 'bell');
    assert.equal(updated.data.preferences.volume, 0.35);
    assert.equal(updated.data.preferences.browserNotifications, false);

    const reload = await api('GET', '/api/seller/notification-preferences', { token: state.sellerToken });
    assert.equal(reload.data.preferences.sound, 'bell');
    assert.equal(reload.data.preferences.volume, 0.35);
  });

  it('allows admins to suspend a shop and blocks seller APIs afterwards', async () => {
    const login = await api('POST', '/api/auth/login', {
      body: { identifier: 'admin@dailybasket.test', password: 'AdminPass123' },
    });
    assert.equal(login.status, 200);

    const suspended = await api('PATCH', `/api/admin/shops/${state.shop2.id}/status`, {
      token: login.data.token,
      body: { status: 'suspended' },
    });
    assert.equal(suspended.status, 200);
    assert.equal(suspended.data.shop.status, 'suspended');

    const blocked = await api('GET', '/api/seller/dashboard', { token: state.seller2Token });
    assert.equal(blocked.status, 403);

    const restored = await api('PATCH', `/api/admin/shops/${state.shop2.id}/status`, {
      token: login.data.token,
      body: { status: 'active' },
    });
    assert.equal(restored.status, 200);
  });

  it('rejects customer access to seller APIs', async () => {
    const result = await api('GET', '/api/seller/dashboard', { token: state.customerToken });
    assert.equal(result.status, 403);
  });
});
