const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { serializeNotification } = require('../utils/serializers');

const collection = () => getDB().collection('notifications');

async function createForNewOrder(order, storeIds, orderItems, stores) {
  if (!storeIds.length) return [];
  const db = getDB();
  const owners = await db.collection('stores').find({
    id: { $in: storeIds },
    ownerUserId: { $exists: true },
  }).toArray();
  if (!owners.length) return [];

  const totalsByStore = new Map();
  for (const item of orderItems) {
    const storeId = String(item.storeId || order.storeId || '');
    totalsByStore.set(storeId, (totalsByStore.get(storeId) || 0) + item.price * item.qty);
  }
  const storeNames = new Map((stores || []).map((store) => [store.id, store.name]));

  const now = new Date();
  const documents = owners.map((store) => ({
    userId: new ObjectId(store.ownerUserId),
    storeId: store.id,
    type: 'new_order',
    title: 'New order received',
    message: `${order.orderNumber} · ₹${Math.round((totalsByStore.get(store.id) || 0) * 100) / 100} at ${storeNames.get(store.id) || store.name}`,
    orderNumber: order.orderNumber,
    orderId: String(order._id),
    amount: Math.round((totalsByStore.get(store.id) || 0) * 100) / 100,
    dedupeKey: `${order.orderNumber}:${store.id}:new_order`,
    readAt: null,
    createdAt: now,
  }));

  try {
    await collection().insertMany(documents, { ordered: false });
  } catch (error) {
    // Duplicate notifications are expected when an order is retried.
    if (error?.code !== 11000) throw error;
  }
  return documents.length;
}

async function listForUser(userId, { limit = 20 } = {}) {
  const [items, unreadCount] = await Promise.all([
    collection().find({ userId: new ObjectId(userId) }).sort({ createdAt: -1 }).limit(limit).toArray(),
    collection().countDocuments({ userId: new ObjectId(userId), readAt: null }),
  ]);
  return { items: items.map(serializeNotification), unreadCount };
}

async function unreadCount(userId) {
  return collection().countDocuments({ userId: new ObjectId(userId), readAt: null });
}

async function markRead(userId, notificationId) {
  if (!ObjectId.isValid(notificationId)) return null;
  return collection().findOneAndUpdate(
    { _id: new ObjectId(notificationId), userId: new ObjectId(userId) },
    { $set: { readAt: new Date() } },
    { returnDocument: 'after' },
  );
}

async function markAllRead(userId) {
  return collection().updateMany(
    { userId: new ObjectId(userId), readAt: null },
    { $set: { readAt: new Date() } },
  );
}

module.exports = {
  createForNewOrder,
  listForUser,
  unreadCount,
  markRead,
  markAllRead,
};
