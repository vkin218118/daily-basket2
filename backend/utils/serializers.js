function serializeProduct(product) {
  if (!product) return null;
  // Unit cost and internal ownership metadata must never reach the storefront.
  const { _id, cost, costUpdatedAt, ...rest } = product;
  return { id: String(_id), ...rest };
}

function serializeSellerProduct(product) {
  if (!product) return null;
  const { _id, ...rest } = product;
  return { id: String(_id), ...rest };
}

function serializeCategory(category) {
  if (!category) return null;
  const { _id, ...rest } = category;
  return { id: String(_id), ...rest };
}

function serializeStore(store) {
  if (!store) return null;
  const { _id, ownerUserId, ...rest } = store;
  return { ...rest, id: rest.id || String(_id) };
}

function serializeSellerStore(store) {
  if (!store) return null;
  const { _id, ownerUserId, ...rest } = store;
  return { ...rest, id: rest.id || String(_id), ownerUserId: ownerUserId ? String(ownerUserId) : null };
}

function serializeUser(user) {
  if (!user) return null;
  const { _id, passwordHash, ...rest } = user;
  return {
    id: String(_id),
    name: rest.name,
    email: rest.email || '',
    phone: rest.phone || '',
    role: rest.role || 'customer',
    dob: rest.dob || '',
    gender: rest.gender || '',
    addresses: Array.isArray(rest.addresses) ? rest.addresses : [],
    storeIds: Array.isArray(rest.storeIds) ? rest.storeIds : [],
    createdAt: rest.createdAt,
    updatedAt: rest.updatedAt,
  };
}

function serializeOrder(order) {
  if (!order) return null;
  const { _id, userId, ...rest } = order;
  return {
    id: String(_id),
    userId: String(userId),
    ...rest,
    items: (rest.items || []).map((item) => ({
      ...item,
      productId: String(item.productId),
      ...(item.storeId ? { storeId: String(item.storeId) } : {}),
    })),
  };
}

function serializeSellerOrder(order, ownItems, { customer = null, shopStatus = null } = {}) {
  if (!order) return null;
  const items = ownItems.map((item) => ({
    ...item,
    productId: String(item.productId),
    ...(item.storeId ? { storeId: String(item.storeId) } : {}),
  }));
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.qty, 0) * 100) / 100;
  const orderSubtotal = Number(order.subtotal) || 0;
  const discount = orderSubtotal > 0
    ? Math.round(((Number(order.discount) || 0) * (subtotal / orderSubtotal)) * 100) / 100
    : 0;

  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    userId: String(order.userId),
    placedAt: order.placedAt,
    updatedAt: order.updatedAt,
    deliveredAt: order.deliveredAt || null,
    mode: order.mode,
    slot: order.slot,
    paymentMethod: order.paymentMethod,
    status: order.status,
    shopStatus: shopStatus || order.status,
    address: order.address || null,
    customer,
    items,
    subtotal,
    discount,
    total: Math.round((subtotal - discount) * 100) / 100,
    orderSubtotal,
    orderTotal: order.total,
    storeIds: [...new Set(items.map((item) => String(item.storeId || order.storeId)))],
  };
}

function serializeNotification(notification) {
  if (!notification) return null;
  const { _id, userId, ...rest } = notification;
  return {
    id: String(_id),
    userId: String(userId),
    ...rest,
    createdAt: rest.createdAt ? new Date(rest.createdAt).toISOString() : null,
    readAt: rest.readAt ? new Date(rest.readAt).toISOString() : null,
  };
}

module.exports = {
  serializeProduct,
  serializeSellerProduct,
  serializeCategory,
  serializeStore,
  serializeSellerStore,
  serializeUser,
  serializeOrder,
  serializeSellerOrder,
  serializeNotification,
};
