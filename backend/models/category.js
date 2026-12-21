const { getDB } = require('../config/db');

const collection = () => getDB().collection('categories');

async function listCategories() {
  return collection().find({}).sort({ name: 1 }).toArray();
}

async function findBySlug(slug) {
  return collection().findOne({ slug });
}

async function createCategory(document) {
  const now = new Date();
  const category = { ...document, createdAt: now, updatedAt: now };
  const result = await collection().insertOne(category);
  return { ...category, _id: result.insertedId };
}

async function updateCategory(slug, values) {
  return collection().findOneAndUpdate(
    { slug },
    { $set: { ...values, updatedAt: new Date() } },
    { returnDocument: 'after' },
  );
}

async function deleteCategory(slug) {
  return collection().deleteOne({ slug });
}

async function countProducts(slug) {
  return getDB().collection('products').countDocuments({ categorySlug: slug });
}

module.exports = { listCategories, findBySlug, createCategory, updateCategory, deleteCategory, countProducts };
