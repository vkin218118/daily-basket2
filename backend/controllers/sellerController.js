const crypto = require('crypto');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const storeModel = require('../models/store');
const productModel = require('../models/product');
const orderModel = require('../models/order');
const expenseModel = require('../models/expense');
const userModel = require('../models/user');
const {
  serializeSellerStore,
  serializeSellerProduct,
  serializeUser,
} = require('../utils/serializers');
const { badRequest, forbidden, notFound } = require('../utils/errors');
const {
  string,
  email,
  phone,
  money,
  oneOf,
  pagination,
  slugify,
} = require('../utils/validate');
const { resolveStoreIds } = require('../middleware/auth');
const { assertImageRefs } = require('../utils/imageRefs');
const {
  PERIODS,
  PERIOD_LABELS,
  periodStart,
  summarize,
  buildSeries,
  buildTopProducts,
  shopStatusOf,
} = require('../services/sellerAnalytics');
const {
  filterOwnItems,
  itemStatus,
  ownSubtotal,
  round,
} = require('../utils/sellerScope');

async function me(req, res) {
  const shops = req.user.role === 'admin'
    ? await storeModel.listByOwner(req.user._id, { includeInactive: true })
    : await storeModel.listByOwner(req.user._id, { includeInactive: true });
  return res.status(200).json({
    success: true,
    user: serializeUser(req.user),
    shops: shops.map(serializeSellerStore),
    activeShops: shops.filter((shop) => !shop.status || shop.status === 'active').map(serializeSellerStore),
    notificationPreferences: {
      soundEnabled: true,
      sound: 'chime',
      volume: 0.7,
      browserNotifications: true,
      ...(req.user.notificationPreferences || {}),
    },
  });
}

async function uniqueStoreId(name) {
  const base = slugify(name) || 'shop';
  let id = `shop-${base}-${crypto.randomBytes(3).toString('hex')}`;
  let counter = 1;
  while (await storeModel.findStoreAny(id)) {
    id = `shop-${base}-${crypto.randomBytes(3).toString('hex')}-${counter}`;
    counter += 1;
  }
  return id;
}

async function apply(req, res) {
  const name = string(req.body.name, 'name', { min: 2, max: 120, required: true });
  const description = string(req.body.description, 'description', { max: 1000 }) || '';
  const contactPhone = phone(req.body.phone);
  const contactEmail = email(req.body.email);
  const area = string(req.body.area, 'area', { min: 2, max: 80, required: true });
  const city = string(req.body.city, 'city', { min: 2, max: 80, required: true });
  const address = string(req.body.address, 'address', { min: 5, max: 240, required: true });
  const pincode = string(req.body.pincode, 'pincode', { max: 6, required: true });
  const openingHours = string(req.body.openingHours, 'openingHours', { max: 200 }) || '';
  const logoUrl = string(req.body.logoUrl, 'logoUrl', { max: 500 }) || '';
  const coverUrl = string(req.body.coverUrl, 'coverUrl', { max: 500 }) || '';

  if (!/^\d{6}$/.test(pincode)) throw badRequest('pincode must be 6 digits');
  assertImageRefs({ logoUrl, coverUrl });

  const id = await uniqueStoreId(name);
  const store = await storeModel.createStore({
    id,
    name,
    description,
    area,
    city,
    address,
    pincode,
    phone: contactPhone || '',
    email: contactEmail || '',
    openingHours,
    logoUrl,
    coverUrl,
    distanceKm: 0,
    slots: [],
    status: 'active',
    ownerUserId: new ObjectId(req.user._id),
  });

  const promote = req.user.role !== 'admin';
  const updatedUser = await userModel.addOwnedStore(req.user._id, id, { promote });

  return res.status(201).json({
    success: true,
    message: 'Your shop is ready. You can start adding products now.',
    shop: serializeSellerStore(store),
    user: serializeUser(updatedUser),
  });
}

async function updateShop(req, res) {
  const shop = (req.allShops || []).find((entry) => entry.id === req.params.storeId);
  if (!shop) throw notFound('Shop not found');

  const values = {};
  if (req.body.name !== undefined) values.name = string(req.body.name, 'name', { min: 2, max: 120, required: true });
  if (req.body.description !== undefined) values.description = string(req.body.description, 'description', { max: 1000 }) || '';
  if (req.body.phone !== undefined) values.phone = phone(req.body.phone) || '';
  if (req.body.email !== undefined) values.email = email(req.body.email) || '';
  if (req.body.area !== undefined) values.area = string(req.body.area, 'area', { min: 2, max: 80, required: true });
  if (req.body.city !== undefined) values.city = string(req.body.city, 'city', { min: 2, max: 80, required: true });
  if (req.body.address !== undefined) values.address = string(req.body.address, 'address', { min: 5, max: 240, required: true });
  if (req.body.pincode !== undefined) {
    values.pincode = string(req.body.pincode, 'pincode', { max: 6, required: true });
    if (!/^\d{6}$/.test(values.pincode)) throw badRequest('pincode must be 6 digits');
  }
  if (req.body.openingHours !== undefined) values.openingHours = string(req.body.openingHours, 'openingHours', { max: 200 }) || '';
  if (req.body.logoUrl !== undefined) values.logoUrl = string(req.body.logoUrl, 'logoUrl', { max: 500 }) || '';
  if (req.body.coverUrl !== undefined) values.coverUrl = string(req.body.coverUrl, 'coverUrl', { max: 500 }) || '';

  if (!Object.keys(values).length) throw badRequest('No supported shop fields were provided');
  assertImageRefs(values);

  const updated = await storeModel.updateStore(shop.id, values, req.user._id);
  if (!updated) throw notFound('Shop not found');
  if (values.name) {
    await getDB().collection('products').updateMany(
      { storeId: shop.id },
      { $set: { storeName: updated.name, updatedAt: new Date() } },
    );
  }
  return res.status(200).json({ success: true, shop: serializeSellerStore(updated) });
}

async function productCostMap(orders) {
  const ids = new Set();
  for (const order of orders) {
    for (const item of order.items || []) ids.add(String(item.productId));
  }
  const valid = [...ids].filter(ObjectId.isValid).map((id) => new ObjectId(id));
  if (!valid.length) return new Map();
  const products = await getDB().collection('products').find(
    { _id: { $in: valid } },
    { projection: { cost: 1 } },
  ).toArray();
  return new Map(products.map((product) => [String(product._id), product.cost]));
}

function serializeRecentOrder(order, storeIds) {
  const items = filterOwnItems(order, storeIds);
  if (!items.length) return null;
  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    placedAt: order.placedAt,
    status: shopStatusOf(order, items),
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
    subtotal: ownSubtotal(items),
    customerName: order.address?.recipient || 'Customer',
    storeId: items[0]?.storeId || order.storeId,
  };
}

async function dashboard(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const granularity = oneOf(req.query.granularity, 'granularity', ['daily', 'weekly', 'monthly']) || 'daily';
  const allOrders = await orderModel.listOrdersForStores(storeIds);
  const costs = await productCostMap(allOrders);
  const productStats = await productModel.sellerProductStats(storeIds);
  const lowStock = await productModel.sellerLowStock(storeIds, { limit: 8 });
  const recentRaw = await orderModel.recentSellerOrders(storeIds, 8);

  const summaryAll = summarize({ orders: allOrders, storeIds, productCostMap: costs, period: 'all' });
  const summary30 = summarize({ orders: allOrders, storeIds, productCostMap: costs, period: '30d' });
  const summaryToday = summarize({ orders: allOrders, storeIds, productCostMap: costs, period: 'today' });

  const placedToday = allOrders.filter((order) => {
    const items = filterOwnItems(order, storeIds);
    if (!items.length) return false;
    const placed = new Date(order.placedAt || order.createdAt);
    return placed >= periodStart('today');
  }).length;

  return res.status(200).json({
    success: true,
    shops: req.shops.map(serializeSellerStore),
    metrics: {
      todayOrders: placedToday,
      todaySales: summaryToday.netSales,
      totalOrders: summaryAll.totalOrders,
      completedOrders: summaryAll.completedOrders,
      pendingOrders: summaryAll.pendingOrders,
      cancelledOrders: summaryAll.cancelledOrders,
      grossSales: summary30.netSales,
      grossSales30d: summary30.netSales,
      estimatedGrossProfit30d: summary30.estimatedGrossProfit,
      costDataComplete30d: summary30.costDataComplete,
      missingCostItems30d: summary30.missingCostItems,
      products: productStats,
    },
    counts: summaryAll.counts,
    salesChart: buildSeries(allOrders, storeIds, { granularity }),
    recentOrders: recentRaw.map((order) => serializeRecentOrder(order, storeIds)).filter(Boolean).slice(0, 6),
    lowStock: lowStock.map(serializeSellerProduct),
    topProducts: buildTopProducts(allOrders, storeIds, { limit: 5 }),
    calculationNote: 'Sales include delivered items only. Cancelled and returned items are excluded. Profit is shown only when every delivered item has a unit cost.',
  });
}

function periodExpenses(expenses, period) {
  const start = periodStart(period);
  return start ? expenses.filter((expense) => new Date(expense.spentAt) >= start) : expenses;
}

async function finance(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const period = oneOf(req.query.period, 'period', PERIODS) || '30d';
  const allOrders = await orderModel.listOrdersForStores(storeIds);
  const costs = await productCostMap(allOrders);
  const allExpenses = await expenseModel.listExpenses(storeIds);
  const expenses = periodExpenses(allExpenses, period);

  const summary = summarize({ orders: allOrders, storeIds, productCostMap: costs, expenses, period });
  const granularity = period === 'today' || period === '7d' ? 'daily' : 'daily';

  return res.status(200).json({
    success: true,
    summary,
    period: {
      key: period,
      label: PERIOD_LABELS[period],
      from: summary.from,
      to: summary.to,
    },
    salesChart: buildSeries(allOrders, storeIds, { granularity }),
    topProducts: buildTopProducts(allOrders, storeIds, { limit: 8 }),
    expenses: expenses.map((expense) => ({ ...expense, id: String(expense._id), _id: undefined })),
    calculation: {
      revenue: 'Delivered item value minus the shop share of order discounts. Cancelled orders are excluded.',
      refunds: 'Return-requested items are shown as estimated refunds and excluded from net sales.',
      cogs: 'Unit cost × delivered quantity, using the private cost saved on each product.',
      profit: 'Estimated gross profit = net sales − COGS. Net profit = gross profit − recorded shop expenses.',
      missingCost: 'If any delivered item has no unit cost, profit is marked unavailable instead of being estimated.',
    },
  });
}

async function listExpenses(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const period = oneOf(req.query.period, 'period', PERIODS) || '30d';
  const all = await expenseModel.listExpenses(storeIds);
  const filtered = periodExpenses(all, period);
  return res.status(200).json({
    success: true,
    expenses: filtered.map((expense) => ({ ...expense, id: String(expense._id), _id: undefined })),
    total: round(filtered.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0)),
  });
}

async function createExpense(req, res) {
  const storeIds = resolveStoreIds(req, req.body.storeId);
  const storeId = req.body.storeId || storeIds[0];
  const title = string(req.body.title, 'title', { min: 2, max: 120, required: true });
  const category = string(req.body.category, 'category', { max: 60 }) || 'Other';
  const amount = money(req.body.amount, 'amount', { required: true, min: 0.01 });
  const note = string(req.body.note, 'note', { max: 500 }) || '';
  const spentAtValue = string(req.body.spentAt, 'spentAt', { max: 10 });
  let spentAt = new Date();
  if (spentAtValue) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(spentAtValue)) throw badRequest('spentAt must use YYYY-MM-DD');
    spentAt = new Date(`${spentAtValue}T00:00:00`);
    if (Number.isNaN(spentAt.getTime())) throw badRequest('spentAt is not a valid date');
  }

  const expense = await expenseModel.createExpense({
    storeId,
    ownerUserId: new ObjectId(req.user._id),
    title,
    category,
    amount,
    note,
    spentAt,
  });
  return res.status(201).json({
    success: true,
    expense: { ...expense, id: String(expense._id), _id: undefined },
  });
}

async function deleteExpense(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const deleted = await expenseModel.deleteExpense(req.user._id, storeIds, req.params.expenseId);
  if (!deleted) throw notFound('Expense not found');
  return res.status(200).json({ success: true, message: 'Expense removed' });
}

module.exports = {
  me,
  apply,
  updateShop,
  dashboard,
  finance,
  listExpenses,
  createExpense,
  deleteExpense,
};
