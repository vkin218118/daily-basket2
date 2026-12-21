const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

const collection = () => getDB().collection('stores');

const ACTIVE_STORE_FILTER = {
  $or: [{ status: { $exists: false } }, { status: 'active' }],
};

async function listStores() {
  return collection()
    .find(ACTIVE_STORE_FILTER)
    .sort({ city: 1, area: 1 })
    .toArray();
}

async function findStore(id) {
  return collection().findOne({ id, ...ACTIVE_STORE_FILTER });
}

async function findStoreAny(id) {
  return collection().findOne({ id });
}

async function listStoresByIds(ids) {
  if (!ids.length) return [];
  return collection().find({ id: { $in: ids } }).toArray();
}

async function listByOwner(ownerUserId, { includeInactive = false } = {}) {
  const filter = { ownerUserId: new ObjectId(ownerUserId) };
  if (!includeInactive) Object.assign(filter, ACTIVE_STORE_FILTER);
  return collection().find(filter).sort({ createdAt: 1 }).toArray();
}

async function findByOwnerAndId(ownerUserId, storeId) {
  return collection().findOne({
    id: storeId,
    ownerUserId: new ObjectId(ownerUserId),
    ...ACTIVE_STORE_FILTER,
  });
}

async function createStore(document) {
  const now = new Date();
  const store = { ...document, createdAt: now, updatedAt: now };
  await collection().insertOne(store);
  return store;
}

async function updateStore(storeId, values, ownerUserId) {
  const query = { id: storeId };
  if (ownerUserId) query.ownerUserId = new ObjectId(ownerUserId);
  const result = await collection().findOneAndUpdate(
    query,
    { $set: { ...values, updatedAt: new Date() } },
    { returnDocument: 'after' },
  );
  return result;
}

async function listForAdmin(status) {
  const filter = status ? { status } : {};
  return collection().find(filter).sort({ createdAt: -1 }).toArray();
}

module.exports = {
  ACTIVE_STORE_FILTER,
  listStores,
  findStore,
  findStoreAny,
  listStoresByIds,
  listByOwner,
  findByOwnerAndId,
  createStore,
  updateStore,
  listForAdmin,
};
