const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { escapeRegex } = require('../utils/validate');

const collection = () => getDB().collection('products');

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  rating_desc: { rating: -1, _id: -1 },
  name_asc: { name: 1, _id: 1 },
};

function buildFilter({ search, category, department, tag, featured, minPrice, maxPrice }) {
  const filter = {
    active: { $ne: false },
    archived: { $ne: true },
  };

  if (category) filter.categorySlug = category;
  if (department) filter.departmentSlug = department;
  if (tag) filter.tags = tag;
  if (featured === true) filter.featured = true;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }, { tags: pattern }];
  }

  return filter;
}

// Products of suspended shops must not appear in the storefront.
async function suspendedStoreIds() {
  const stores = await getDB().collection('stores')
    .find({ status: { $exists: true, $ne: 'active' } }, { projection: { id: 1 } }).toArray();
  return stores.map((store) => store.id);
}

async function isPurchasable(product) {
  if (!product || product.active === false || product.archived === true) return false;
  if (!product.storeId) return true;
  return !(await suspendedStoreIds()).includes(product.storeId);
}

async function listProducts(filters, { page, limit, skip }) {
  const filter = buildFilter(filters);
  const hidden = await suspendedStoreIds();
  if (hidden.length) filter.storeId = { $nin: hidden };
  const sort = SORT_OPTIONS[filters.sort] || SORT_OPTIONS.newest;

  const [items, total] = await Promise.all([
    collection().find(filter).sort(sort).skip(skip).limit(limit).toArray(),
    collection().countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 0,
  };
}

async function findByIdOrSlug(identifier) {
  if (ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)) {
    return collection().findOne({ _id: new ObjectId(identifier) });
  }
  return collection().findOne({ slug: identifier });
}

function identifierQuery(identifier) {
  if (ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)) {
    return { _id: new ObjectId(identifier) };
  }
  return { slug: identifier };
}

async function findSellerProduct(identifier, storeIds) {
  if (!storeIds.length) return null;
  return collection().findOne({
    ...identifierQuery(identifier),
    storeId: { $in: storeIds },
  });
}

async function listSellerProducts({ storeIds, search, status, category, skip, limit }) {
  if (!storeIds.length) return { items: [], total: 0 };
  const filter = { storeId: { $in: storeIds } };

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }, { tags: pattern }];
  }
  if (category) filter.categorySlug = category;
  if (status === 'active') {
    filter.active = { $ne: false };
    filter.archived = { $ne: true };
  } else if (status === 'inactive') {
    filter.active = false;
  } else if (status === 'low_stock') {
    filter.stock = { $gt: 0, $lte: 5 };
    filter.active = { $ne: false };
    filter.archived = { $ne: true };
  } else if (status === 'out_of_stock') {
    filter.stock = { $lte: 0 };
    filter.archived = { $ne: true };
  } else if (status === 'archived') {
    filter.archived = true;
  } else {
    filter.archived = { $ne: true };
  }

  const [items, total] = await Promise.all([
    collection().find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection().countDocuments(filter),
  ]);
  return { items, total };
}

async function updateSellerProduct(identifier, storeIds, values, expected = {}) {
  if (!storeIds.length) return null;
  return collection().findOneAndUpdate(
    { ...identifierQuery(identifier), storeId: { $in: storeIds }, ...expected },
    { $set: { ...values, updatedAt: new Date() } },
    { returnDocument: 'after' },
  );
}

async function archiveSellerProduct(identifier, storeIds) {
  if (!storeIds.length) return null;
  return collection().findOneAndUpdate(
    { ...identifierQuery(identifier), storeId: { $in: storeIds } },
    {
      $set: {
        active: false,
        archived: true,
        archivedAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  );
}

async function sellerLowStock(storeIds, { limit = 8, threshold = 5 } = {}) {
  if (!storeIds.length) return [];
  return collection()
    .find({
      storeId: { $in: storeIds },
      archived: { $ne: true },
      active: { $ne: false },
      stock: { $lte: threshold },
    })
    .sort({ stock: 1, name: 1 })
    .limit(limit)
    .toArray();
}

async function sellerProductStats(storeIds) {
  if (!storeIds.length) {
    return { listed: 0, active: 0, inactive: 0, lowStock: 0, outOfStock: 0 };
  }
  const base = { storeId: { $in: storeIds }, archived: { $ne: true } };
  const [listed, active, inactive, lowStock, outOfStock] = await Promise.all([
    collection().countDocuments(base),
    collection().countDocuments({ ...base, active: { $ne: false } }),
    collection().countDocuments({ ...base, active: false }),
    collection().countDocuments({ ...base, active: { $ne: false }, stock: { $gt: 0, $lte: 5 } }),
    collection().countDocuments({ ...base, active: { $ne: false }, stock: { $lte: 0 } }),
  ]);
  return { listed, active, inactive, lowStock, outOfStock };
}

async function findBySlug(slug) {
  return collection().findOne({ slug });
}

async function findManyByIds(ids, options) {
  const objectIds = ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
  if (!objectIds.length) return [];
  return collection().find({ _id: { $in: objectIds } }, options).toArray();
}

async function createProduct(document) {
  const now = new Date();
  const product = { ...document, createdAt: now, updatedAt: now };
  const result = await collection().insertOne(product);
  return { ...product, _id: result.insertedId };
}

async function updateProduct(identifier, values, expected = {}) {
  const query = ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)
    ? { _id: new ObjectId(identifier) }
    : { slug: identifier };

  return collection().findOneAndUpdate(
    { ...query, ...expected },
    { $set: { ...values, updatedAt: new Date() } },
    { returnDocument: 'after' },
  );
}

async function deleteProduct(identifier) {
  const query = ObjectId.isValid(identifier) && /^[a-f0-9]{24}$/i.test(identifier)
    ? { _id: new ObjectId(identifier) }
    : { slug: identifier };
  return collection().deleteOne(query);
}

async function decrementStock(productId, qty, options) {
  const result = await collection().updateOne(
    { _id: new ObjectId(productId), stock: { $gte: qty } },
    { $inc: { stock: -qty }, $set: { updatedAt: new Date() } },
    options,
  );
  return result.modifiedCount === 1;
}

async function incrementStock(productId, qty, options) {
  const result = await collection().updateOne(
    { _id: new ObjectId(productId) },
    { $inc: { stock: qty }, $set: { updatedAt: new Date() } },
    options,
  );
  if (!result.matchedCount) {
    console.warn(`[stock] Product ${productId} no longer exists; ${qty} unit(s) not restocked`);
  }
  return result;
}

async function countByCategory(slug) {
  return collection().countDocuments({ categorySlug: slug });
}

module.exports = {
  isPurchasable,
  listProducts,
  findByIdOrSlug,
  findSellerProduct,
  listSellerProducts,
  updateSellerProduct,
  archiveSellerProduct,
  sellerLowStock,
  sellerProductStats,
  findBySlug,
  findManyByIds,
  createProduct,
  updateProduct,
  deleteProduct,
  decrementStock,
  incrementStock,
  countByCategory,
  SORT_OPTIONS,
};
