const { ObjectId } = require('mongodb');
const { getDB, withTransaction } = require('../config/db');
const orderModel = require('../models/order');
const productModel = require('../models/product');
const { serializeSellerOrder } = require('../utils/serializers');
const { TRANSITIONS } = require('../utils/orderStatus');
const { conflict, notFound } = require('../utils/errors');
const { oneOf, string, pagination } = require('../utils/validate');
const { resolveStoreIds } = require('../middleware/auth');
const {
  filterOwnItems,
  orderShopStatus,
  recomputeOrderStatus,
} = require('../utils/sellerScope');
const { shopStatusOf } = require('../services/sellerAnalytics');

const SELLER_UPDATABLE = ['packed', 'out_for_delivery', 'delivered', 'cancelled'];

async function customersForOrders(orders) {
  const ids = [...new Set(orders.map((order) => String(order.userId)).filter(ObjectId.isValid))];
  if (!ids.length) return new Map();
  const users = await getDB().collection('users').find(
    { _id: { $in: ids.map((id) => new ObjectId(id)) } },
    { projection: { name: 1, email: 1, phone: 1 } },
  ).toArray();
  return new Map(users.map((user) => [String(user._id), {
    name: user.name || 'Customer',
    email: user.email || '',
    phone: user.phone || '',
  }]));
}

function ownItemsOrNotFound(order, storeIds) {
  const items = filterOwnItems(order, storeIds);
  if (!items.length) throw notFound('Order not found');
  return items;
}

async function listOrders(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const { page, limit, skip } = pagination(req.query);
  const status = oneOf(req.query.status, 'status', [
    'placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled', 'return_requested',
  ]);
  const search = string(req.query.search, 'search', { max: 80 });

  const result = await orderModel.listSellerOrders({ storeIds, status, search, skip, limit });
  const customers = await customersForOrders(result.items);

  const orders = result.items.flatMap((order) => {
    const ownItems = filterOwnItems(order, storeIds);
    if (!ownItems.length) return [];
    return [serializeSellerOrder(order, ownItems, {
      customer: customers.get(String(order.userId)) || null,
      shopStatus: shopStatusOf(order, ownItems),
    })];
  });

  return res.status(200).json({
    success: true,
    orders,
    total: result.total,
    page,
    limit,
    pages: Math.ceil(result.total / limit) || 0,
  });
}

async function getOrder(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const order = await orderModel.findSellerOrder(req.params.idOrNumber, storeIds);
  if (!order) throw notFound('Order not found');
  const items = ownItemsOrNotFound(order, storeIds);
  const customers = await customersForOrders([order]);

  return res.status(200).json({
    success: true,
    order: serializeSellerOrder(order, items, {
      customer: customers.get(String(order.userId)) || null,
      shopStatus: shopStatusOf(order, items),
    }),
  });
}

async function updateStatus(req, res) {
  const storeIds = resolveStoreIds(req, req.query.storeId);
  const status = oneOf(req.body.status, 'status', SELLER_UPDATABLE, { required: true });
  const updated = await withTransaction(async (session) => {
    const order = await orderModel.findSellerOrder(req.params.idOrNumber, storeIds, { session });
    if (!order) throw notFound('Order not found');
    if (order.status === 'return_requested') {
      throw conflict('This order has a return request and cannot be updated');
    }

    const ownItems = ownItemsOrNotFound(order, storeIds);
    const current = orderShopStatus(order, ownItems);
    if (current === status) return order;

    if (!(TRANSITIONS[current] || []).includes(status)) {
      throw conflict(`Cannot move a ${current.replace(/_/g, ' ')} order to ${status.replace(/_/g, ' ')}`);
    }

    const now = new Date();
    const allowedStores = new Set(storeIds.map(String));
    const moved = [];
    const nextItems = (order.items || []).map((item) => {
      const itemStore = String(item.storeId || order.storeId || '');
      // Items already cancelled were restocked once and must not be revived.
      if (!allowedStores.has(itemStore) || item.fulfillmentStatus === 'cancelled') return item;
      moved.push(item);
      return { ...item, fulfillmentStatus: status, fulfillmentUpdatedAt: now };
    });

    if (status === 'cancelled') {
      for (const item of moved) {
        // eslint-disable-next-line no-await-in-loop
        await productModel.incrementStock(item.productId, item.qty, { session });
      }
    }

    const nextStatus = recomputeOrderStatus({ ...order, items: nextItems });
    const values = {
      items: nextItems,
      status: nextStatus,
      ...(nextStatus === 'delivered' && !order.deliveredAt ? { deliveredAt: now } : {}),
    };
    return orderModel.updateById(order._id, values, { session });
  });

  const updatedOwn = filterOwnItems(updated, storeIds);
  const customers = await customersForOrders([updated]);

  return res.status(200).json({
    success: true,
    order: serializeSellerOrder(updated, updatedOwn, {
      customer: customers.get(String(updated.userId)) || null,
      shopStatus: shopStatusOf(updated, updatedOwn),
    }),
  });
}

module.exports = { listOrders, getOrder, updateStatus };
