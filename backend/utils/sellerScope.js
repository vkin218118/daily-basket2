const round = (value) => Math.round(value * 100) / 100;

function storeIdsOf(order) {
  const ids = new Set();
  if (Array.isArray(order.storeIds)) order.storeIds.forEach((id) => id && ids.add(String(id)));
  if (order.storeId) ids.add(String(order.storeId));
  for (const item of order.items || []) {
    if (item.storeId) ids.add(String(item.storeId));
  }
  return [...ids];
}

function itemStoreId(item, order) {
  return String(item.storeId || order.storeId || '');
}

function filterOwnItems(order, storeIds) {
  const allowed = new Set(storeIds.map(String));
  return (order.items || []).filter((item) => allowed.has(itemStoreId(item, order)));
}

function itemStatus(item, order) {
  return item.fulfillmentStatus || order.status || 'placed';
}

function orderShopStatus(order, ownItems) {
  if (!ownItems.length) return order.status;
  const statuses = ownItems.map((item) => itemStatus(item, order));
  if (statuses.every((status) => status === 'cancelled')) return 'cancelled';
  if (statuses.every((status) => status === 'delivered' || status === 'cancelled')) return 'delivered';
  if (statuses.some((status) => status === 'out_for_delivery')) return 'out_for_delivery';
  if (statuses.some((status) => status === 'packed')) return 'packed';
  return 'placed';
}

function allocateDiscount(order, amount, ownSubtotal) {
  const orderSubtotal = Number(order.subtotal) || 0;
  if (orderSubtotal <= 0 || !amount) return 0;
  return round((Number(amount) * ownSubtotal) / orderSubtotal);
}

function ownSubtotal(items) {
  return round(items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0));
}

function recomputeOrderStatus(order) {
  if (order.status === 'return_requested') return 'return_requested';
  const items = order.items || [];
  if (!items.length) return order.status;
  const statuses = items.map((item) => item.fulfillmentStatus || order.status);
  if (statuses.every((status) => status === 'cancelled')) return 'cancelled';
  if (statuses.every((status) => status === 'delivered' || status === 'cancelled')) return 'delivered';
  if (statuses.some((status) => status === 'out_for_delivery')) return 'out_for_delivery';
  if (statuses.some((status) => status === 'packed')) return 'packed';
  return 'placed';
}

module.exports = {
  round,
  storeIdsOf,
  itemStoreId,
  filterOwnItems,
  itemStatus,
  orderShopStatus,
  allocateDiscount,
  ownSubtotal,
  recomputeOrderStatus,
};
