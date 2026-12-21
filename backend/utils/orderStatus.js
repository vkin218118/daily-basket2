const productModel = require('../models/product');
const orderModel = require('../models/order');
const { conflict } = require('./errors');

const TRANSITIONS = Object.freeze({
  placed: ['packed', 'cancelled'],
  packed: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered'],
  delivered: ['return_requested'],
  cancelled: [],
  return_requested: [],
});

/** Whole-order status change. Must run inside a transaction. */
async function applyOrderStatus(order, status, session) {
  if (order.status === status) return order;
  if (!(TRANSITIONS[order.status] || []).includes(status)) {
    throw conflict(`Cannot move a ${order.status.replace(/_/g, ' ')} order to ${status.replace(/_/g, ' ')}`);
  }
  if (status === 'return_requested') {
    return orderModel.updateById(order._id, { status }, { session });
  }

  const current = (item) => item.fulfillmentStatus || order.status;
  // In a multi-shop order one shop may already be ahead of the overall status.
  if (status === 'cancelled'
    && order.items.some((item) => ['out_for_delivery', 'delivered'].includes(current(item)))) {
    throw conflict('Part of this order has already been dispatched, so it cannot be cancelled');
  }

  const rank = { placed: 0, packed: 1, out_for_delivery: 2, delivered: 3 };
  const now = new Date();
  const moved = [];
  const items = order.items.map((item) => {
    const from = current(item);
    // Cancelled items stay cancelled, and no item ever moves backwards.
    if (from === 'cancelled' || (status !== 'cancelled' && rank[from] >= rank[status])) return item;
    if (!TRANSITIONS[from].includes(status)) {
      throw conflict('Another shop in this order has not reached the previous step yet');
    }
    moved.push(item);
    return { ...item, fulfillmentStatus: status, fulfillmentUpdatedAt: now };
  });

  if (status === 'cancelled') {
    for (const item of moved) {
      // eslint-disable-next-line no-await-in-loop
      await productModel.incrementStock(item.productId, item.qty, { session });
    }
  }

  return orderModel.updateById(order._id, {
    items,
    status,
    ...(status === 'delivered' && !order.deliveredAt ? { deliveredAt: now } : {}),
  }, { session });
}

module.exports = { TRANSITIONS, applyOrderStatus };
