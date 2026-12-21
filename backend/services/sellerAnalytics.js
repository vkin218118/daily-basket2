const {
  allocateDiscount,
  filterOwnItems,
  itemStatus,
  orderShopStatus,
  ownSubtotal,
  round,
} = require('../utils/sellerScope');

const PERIODS = ['today', '7d', '30d', '90d', 'month', 'all'];
const GRANULARITIES = ['daily', 'weekly', 'monthly'];

const PERIOD_LABELS = {
  today: 'Today',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  month: 'This month',
  all: 'All time',
};

function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function periodStart(period) {
  const now = new Date();
  if (period === 'all') return null;
  if (period === 'today') return startOfDay(now);
  if (period === 'month') return new Date(now.getFullYear(), now.getMonth(), 1);
  const days = { '7d': 7, '30d': 30, '90d': 90 }[period] || 30;
  const start = startOfDay(now);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

function itemEventDate(item, order) {
  return new Date(item.fulfillmentUpdatedAt || order.deliveredAt || order.updatedAt || order.placedAt);
}

function shopStatusOf(order, ownItems) {
  if (order.status === 'return_requested') return 'return_requested';
  return orderShopStatus(order, ownItems);
}

function summarize({ orders, storeIds, productCostMap, expenses = [], period = '30d' }) {
  const start = periodStart(period);
  const now = new Date();
  const summary = {
    period,
    periodLabel: PERIOD_LABELS[period] || PERIOD_LABELS['30d'],
    from: start ? start.toISOString() : null,
    to: now.toISOString(),
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    pendingOrders: 0,
    grossSales: 0,
    discounts: 0,
    refunds: 0,
    netSales: 0,
    cogs: 0,
    expenses: 0,
    estimatedGrossProfit: null,
    netProfit: null,
    costDataComplete: true,
    missingCostItems: 0,
    deliveredItems: 0,
    counts: {
      placed: 0,
      packed: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
      return_requested: 0,
    },
  };

  const missingCostProducts = new Set();

  for (const order of orders) {
    const ownItems = filterOwnItems(order, storeIds);
    if (!ownItems.length) continue;

    const placedAt = new Date(order.placedAt || order.createdAt);
    const status = shopStatusOf(order, ownItems);
    const inPeriod = !start || placedAt >= start;

    if (inPeriod) {
      summary.totalOrders += 1;
      if (status === 'delivered') summary.completedOrders += 1;
      else if (status === 'cancelled') summary.cancelledOrders += 1;
      else if (status !== 'return_requested') summary.pendingOrders += 1;
      if (summary.counts[status] !== undefined) summary.counts[status] += 1;
    }

    const ownValue = ownSubtotal(ownItems);
    const ownDiscount = allocateDiscount(order, order.discount, ownValue);

    for (const item of ownItems) {
      const lineValue = round((Number(item.price) || 0) * (Number(item.qty) || 0));
      const lineDiscount = ownValue > 0 ? round((ownDiscount * lineValue) / ownValue) : 0;
      const statusForItem = itemStatus(item, order);
      const eventDate = itemEventDate(item, order);
      const inEventPeriod = !start || eventDate >= start;

      if (order.status === 'return_requested' && inEventPeriod) {
        summary.refunds = round(summary.refunds + Math.max(0, lineValue - lineDiscount));
        continue;
      }
      if (statusForItem !== 'delivered' || !inEventPeriod) continue;

      summary.grossSales = round(summary.grossSales + lineValue);
      summary.discounts = round(summary.discounts + lineDiscount);
      summary.deliveredItems += Number(item.qty) || 0;

      const cost = productCostMap.get(String(item.productId));
      if (typeof cost === 'number' && Number.isFinite(cost)) {
        summary.cogs = round(summary.cogs + cost * item.qty);
      } else {
        summary.missingCostItems += 1;
        missingCostProducts.add(String(item.productId));
      }
    }

  }

  summary.netSales = round(summary.grossSales - summary.discounts);
  summary.expenses = round(expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0));
  summary.costDataComplete = summary.missingCostItems === 0;
  summary.missingCostProductIds = [...missingCostProducts];

  if (summary.costDataComplete) {
    summary.estimatedGrossProfit = round(summary.netSales - summary.cogs);
    summary.netProfit = round(summary.estimatedGrossProfit - summary.expenses);
  }

  return summary;
}

function seriesStart(granularity) {
  const now = new Date();
  const start = startOfDay(now);
  if (granularity === 'weekly') {
    start.setDate(start.getDate() - 7 * 7);
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return start;
  }
  if (granularity === 'monthly') {
    return new Date(now.getFullYear(), now.getMonth() - 5, 1);
  }
  start.setDate(start.getDate() - 13);
  return start;
}

function bucketKey(date, granularity) {
  const value = new Date(date);
  if (granularity === 'monthly') {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`;
  }
  if (granularity === 'weekly') {
    const start = startOfDay(value);
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return start.toISOString().slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

function bucketLabel(key, granularity) {
  if (granularity === 'monthly') {
    const [year, month] = key.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  }
  const date = new Date(`${key}T00:00:00`);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function emptyBuckets(granularity) {
  const start = seriesStart(granularity);
  const buckets = [];
  const cursor = new Date(start);
  const end = startOfDay(new Date());
  if (granularity === 'monthly') {
    const first = new Date(end.getFullYear(), end.getMonth() - 5, 1);
    cursor.setTime(first.getTime());
    while (cursor <= end) {
      const key = bucketKey(cursor, granularity);
      buckets.push({ key, label: bucketLabel(key, granularity), sales: 0, orders: 0 });
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return buckets;
  }
  if (granularity === 'weekly') {
    while (cursor <= end) {
      const key = bucketKey(cursor, granularity);
      if (!buckets.some((bucket) => bucket.key === key)) {
        buckets.push({ key, label: bucketLabel(key, granularity), sales: 0, orders: 0 });
      }
      cursor.setDate(cursor.getDate() + 7);
    }
    return buckets;
  }
  while (cursor <= end) {
    const key = bucketKey(cursor, granularity);
    buckets.push({ key, label: bucketLabel(key, granularity), sales: 0, orders: 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return buckets;
}

function buildSeries(orders, storeIds, { granularity = 'daily' } = {}) {
  const buckets = emptyBuckets(granularity);
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
  const seenOrders = new Set();

  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'return_requested') continue;
    const ownItems = filterOwnItems(order, storeIds);
    for (const item of ownItems) {
      if (itemStatus(item, order) !== 'delivered') continue;
      const key = bucketKey(itemEventDate(item, order), granularity);
      const bucket = byKey.get(key);
      if (!bucket) continue;
      bucket.sales = round(bucket.sales + (Number(item.price) || 0) * (Number(item.qty) || 0));
      if (!seenOrders.has(`${key}:${order.orderNumber}`)) {
        seenOrders.add(`${key}:${order.orderNumber}`);
        bucket.orders += 1;
      }
    }
  }

  return buckets;
}

function buildTopProducts(orders, storeIds, { limit = 5 } = {}) {
  const stats = new Map();
  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'return_requested') continue;
    for (const item of filterOwnItems(order, storeIds)) {
      if (itemStatus(item, order) !== 'delivered') continue;
      const key = String(item.productId);
      const current = stats.get(key) || {
        productId: key,
        name: item.name,
        unit: item.unit,
        qty: 0,
        revenue: 0,
      };
      current.qty += Number(item.qty) || 0;
      current.revenue = round(current.revenue + (Number(item.price) || 0) * (Number(item.qty) || 0));
      stats.set(key, current);
    }
  }
  return [...stats.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

module.exports = {
  PERIODS,
  GRANULARITIES,
  PERIOD_LABELS,
  startOfDay,
  periodStart,
  summarize,
  buildSeries,
  buildTopProducts,
  shopStatusOf,
};
