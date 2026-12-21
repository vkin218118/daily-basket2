const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { escapeRegex } = require('../utils/validate');

const collection = () => getDB().collection('orders');

async function createOrder(document, options) {
  const result = await collection().insertOne({ ...document }, options);
  return { ...document, _id: result.insertedId };
}

async function listOrders({ userId, status, skip, limit }) {
  const filter = {};
  if (userId) filter.userId = new ObjectId(userId);
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    collection().find(filter).sort({ placedAt: -1 }).skip(skip).limit(limit).toArray(),
    collection().countDocuments(filter),
  ]);
  return { items, total };
}

async function findByIdOrNumber(identifier, options) {
  if (ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)) {
    return collection().findOne({ _id: new ObjectId(identifier) }, options);
  }
  return collection().findOne({ orderNumber: identifier }, options);
}

async function updateById(_id, values, options) {
  return collection().findOneAndUpdate(
    { _id },
    { $set: { ...values, updatedAt: new Date() } },
    { ...options, returnDocument: 'after' },
  );
}

function sellerOrderFilter(storeIds) {
  return {
    $or: [
      { 'items.storeId': { $in: storeIds } },
      { storeIds: { $in: storeIds } },
    ],
  };
}

async function listSellerOrders({ storeIds, status, search, skip, limit }) {
  if (!storeIds.length) return { items: [], total: 0 };
  const filter = sellerOrderFilter(storeIds);
  if (status === 'return_requested') {
    filter.status = 'return_requested';
  } else if (status) {
    // Shop status can differ from the overall order status in a multi-shop order.
    filter.items = { $elemMatch: { storeId: { $in: storeIds }, fulfillmentStatus: status } };
  }
  if (search) {
    filter.orderNumber = { $regex: escapeRegex(search), $options: 'i' };
  }

  const [items, total] = await Promise.all([
    collection().find(filter).sort({ placedAt: -1 }).skip(skip).limit(limit).toArray(),
    collection().countDocuments(filter),
  ]);
  return { items, total };
}

async function findSellerOrder(identifier, storeIds, options) {
  if (!storeIds.length) return null;
  const query = ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)
    ? { _id: new ObjectId(identifier) }
    : { orderNumber: identifier };
  return collection().findOne({ $and: [query, sellerOrderFilter(storeIds)] }, options);
}

async function listOrdersForStores(storeIds, { since } = {}) {
  if (!storeIds.length) return [];
  const filter = sellerOrderFilter(storeIds);
  if (since) {
    filter.$and = [{ $or: [{ placedAt: { $gte: since } }, { deliveredAt: { $gte: since } }, { updatedAt: { $gte: since } }] }];
  }
  return collection().find(filter).sort({ placedAt: -1 }).limit(10000).toArray();
}

async function countSellerOrders(storeIds, { status, since } = {}) {
  if (!storeIds.length) return 0;
  const filter = sellerOrderFilter(storeIds);
  if (status) {
    const statuses = Array.isArray(status) ? status : [status];
    filter.status = { $in: statuses };
  }
  if (since) filter.placedAt = { $gte: since };
  return collection().countDocuments(filter);
}

async function recentSellerOrders(storeIds, limit = 5) {
  if (!storeIds.length) return [];
  return collection()
    .find(sellerOrderFilter(storeIds))
    .sort({ placedAt: -1 })
    .limit(limit)
    .toArray();
}

module.exports = {
  createOrder,
  listOrders,
  findByIdOrNumber,
  updateById,
  listSellerOrders,
  findSellerOrder,
  listOrdersForStores,
  countSellerOrders,
  recentSellerOrders,
};
