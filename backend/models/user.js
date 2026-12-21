const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

const collection = () => getDB().collection('users');

async function findById(id) {
  if (!ObjectId.isValid(id)) return null;
  return collection().findOne({ _id: new ObjectId(id) });
}

async function findByEmail(email) {
  return collection().findOne({ email });
}

async function findByPhone(phone) {
  return collection().findOne({ phone });
}

async function findByIdentifier(identifier) {
  const value = String(identifier || '').trim().toLowerCase();
  if (!value) return null;
  return collection().findOne({
    $or: [{ email: value }, { phone: value.replace(/^(\+91|91(?=\d{10}$))/, '') }],
  });
}

async function createUser(document) {
  const now = new Date();
  const user = {
    name: document.name,
    email: document.email,
    ...(document.phone ? { phone: document.phone } : {}),
    passwordHash: document.passwordHash,
    role: 'customer',
    dob: document.dob || '',
    gender: document.gender || '',
    addresses: [],
    storeIds: [],
    notificationPreferences: {
      soundEnabled: true,
      sound: 'chime',
      volume: 0.7,
      browserNotifications: true,
    },
    createdAt: now,
    updatedAt: now,
  };
  const result = await collection().insertOne(user);
  return { ...user, _id: result.insertedId };
}

async function updateUser(id, values) {
  const updates = { ...values, updatedAt: new Date() };
  const result = await collection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updates },
    { returnDocument: 'after' },
  );
  return result;
}

async function addOwnedStore(id, storeId, { promote = true } = {}) {
  const update = {
    $addToSet: { storeIds: storeId },
    $set: { updatedAt: new Date() },
  };
  if (promote) update.$set.role = 'seller';
  return collection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    update,
    { returnDocument: 'after' },
  );
}

async function updateNotificationPreferences(id, preferences) {
  return collection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        notificationPreferences: preferences,
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  );
}

module.exports = {
  findById,
  findByEmail,
  findByPhone,
  findByIdentifier,
  createUser,
  updateUser,
  addOwnedStore,
  updateNotificationPreferences,
};
