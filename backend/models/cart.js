const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

const collection = () => getDB().collection('carts');

async function getCart(userId) {
  const id = new ObjectId(userId);
  return collection().findOne({ userId: id });
}

async function getOrCreateCart(userId) {
  const id = new ObjectId(userId);
  const existing = await collection().findOne({ userId: id });
  if (existing) return existing;

  const cart = { userId: id, items: [], createdAt: new Date(), updatedAt: new Date() };
  try {
    await collection().insertOne(cart);
    return cart;
  } catch (error) {
    if (error?.code === 11000) return collection().findOne({ userId: id });
    throw error;
  }
}

async function saveCart(userId, items) {
  const id = new ObjectId(userId);
  return collection().findOneAndUpdate(
    { userId: id },
    { $set: { items, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true, returnDocument: 'after' },
  );
}

async function clearCart(userId) {
  return saveCart(userId, []);
}

module.exports = { getCart, getOrCreateCart, saveCart, clearCart };
