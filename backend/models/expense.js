const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

const collection = () => getDB().collection('expenses');

async function listExpenses(storeIds, { since } = {}) {
  if (!storeIds.length) return [];
  const filter = { storeId: { $in: storeIds } };
  if (since) filter.spentAt = { $gte: since };
  return collection().find(filter).sort({ spentAt: -1 }).toArray();
}

async function createExpense(document) {
  const expense = { ...document, createdAt: new Date() };
  await collection().insertOne(expense);
  return expense;
}

async function deleteExpense(ownerUserId, storeIds, expenseId) {
  if (!ObjectId.isValid(expenseId)) return null;
  return collection().findOneAndDelete({
    _id: new ObjectId(expenseId),
    ownerUserId: new ObjectId(ownerUserId),
    storeId: { $in: storeIds },
  });
}

module.exports = { listExpenses, createExpense, deleteExpense };
