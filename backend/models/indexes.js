async function ensureIndexes(db) {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true, sparse: true }),
    db.collection('users').createIndex({ phone: 1 }, { unique: true, sparse: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('products').createIndex({ slug: 1 }, { unique: true }),
    db.collection('products').createIndex({ categorySlug: 1 }),
    db.collection('products').createIndex({ departmentSlug: 1 }),
    db.collection('products').createIndex({ featured: 1 }),
    db.collection('products').createIndex({ storeId: 1, createdAt: -1 }),
    db.collection('products').createIndex({ storeId: 1, active: 1, archived: 1 }),
    db.collection('carts').createIndex({ userId: 1 }, { unique: true }),
    db.collection('orders').createIndex({ orderNumber: 1 }, { unique: true }),
    db.collection('orders').createIndex({ userId: 1, placedAt: -1 }),
    db.collection('orders').createIndex({ 'items.storeId': 1, placedAt: -1 }),
    db.collection('stores').createIndex({ id: 1 }, { unique: true }),
    db.collection('stores').createIndex({ ownerUserId: 1, status: 1 }),
    db.collection('notifications').createIndex({ userId: 1, createdAt: -1 }),
    db.collection('notifications').createIndex({ dedupeKey: 1 }, { unique: true, sparse: true }),
    db.collection('expenses').createIndex({ storeId: 1, spentAt: -1 }),
  ]);
}

module.exports = { ensureIndexes };
