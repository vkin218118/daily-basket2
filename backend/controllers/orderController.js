const crypto = require('crypto');
const { ObjectId } = require('mongodb');
const { getDB, withTransaction } = require('../config/db');
const cartModel = require('../models/cart');
const productModel = require('../models/product');
const orderModel = require('../models/order');
const storeModel = require('../models/store');
const notificationModel = require('../models/notification');
const { serializeOrder, serializeProduct } = require('../utils/serializers');
const { calculateTotals } = require('../utils/pricing');
const { applyOrderStatus } = require('../utils/orderStatus');
const { badRequest, conflict, forbidden, notFound } = require('../utils/errors');
const { string, oneOf, integer, pagination } = require('../utils/validate');

const ORDER_STATUSES = [
  'placed',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
];
const PAYMENT_METHODS = ['upi', 'card', 'cod', 'netbanking'];

function generateOrderNumber() {
  return `DB${String(Date.now()).slice(-9)}${crypto.randomInt(1000, 10000)}`;
}

// A duplicate key aborts the whole transaction, so run it again with a new number.
async function retryDuplicateNumber(run, attempts = 3) {
  try {
    return await run();
  } catch (error) {
    if (attempts > 1 && error?.code === 11000 && error.keyPattern?.orderNumber) {
      return retryDuplicateNumber(run, attempts - 1);
    }
    throw error;
  }
}

async function createOrder(req, res) {
  const mode = oneOf(req.body.mode, 'mode', ['delivery', 'pickup'], { required: true });
  const slot = string(req.body.slot, 'slot', { min: 1, max: 80, required: true });
  const paymentMethod = oneOf(req.body.paymentMethod, 'paymentMethod', PAYMENT_METHODS, { required: true });
  const storeId = string(req.body.storeId, 'storeId', { max: 80, required: true });
  const couponCode = string(req.body.couponCode, 'couponCode', { max: 40 });

  const store = await storeModel.findStore(storeId);
  if (!store) throw badRequest('storeId does not match an existing store');

  let address;
  if (mode === 'delivery') {
    const addressId = string(req.body.addressId, 'addressId', { max: 80, required: true });
    address = (req.user.addresses || []).find((entry) => entry.id === addressId);
    if (!address) throw badRequest('Choose a saved delivery address first');
  }

  await cartModel.getOrCreateCart(req.user._id);

  // Stock, order and cart change together or not at all. A double-submitted
  // checkout conflicts on the cart, retries, and then finds it empty.
  const { order, items, orderStoreIds } = await retryDuplicateNumber(() => withTransaction(async (session) => {
    const cart = await getDB().collection('carts')
      .findOne({ userId: new ObjectId(req.user._id) }, { session });
    if (!cart?.items.length) throw badRequest('Your cart is empty');

    const products = await productModel.findManyByIds(
      cart.items.map((item) => String(item.productId)), { session });
    const productsById = new Map(products.map((product) => [String(product._id), product]));

    // Products without a shop fall back to the selected one; all must be open.
    const ids = [...new Set([storeId, ...products.map((product) => product.storeId || storeId)])];
    const open = await getDB().collection('stores')
      .find({ id: { $in: ids }, ...storeModel.ACTIVE_STORE_FILTER }, { session }).toArray();
    if (open.length !== ids.length) {
      throw badRequest('A shop in your basket is not accepting orders right now');
    }

    const lines = [];
    let subtotal = 0;
    for (const cartItem of cart.items) {
      const product = productsById.get(String(cartItem.productId));
      if (!product || product.active === false || product.archived === true) {
        throw badRequest('One or more items are no longer available');
      }
      if (cartItem.qty > product.stock) {
        throw badRequest(`Only ${product.stock} of ${product.name} left in stock`);
      }
      if (!await productModel.decrementStock(product._id, cartItem.qty, { session })) {
        throw conflict(`Not enough stock for ${product.name}. Please refresh your cart.`);
      }
      subtotal += product.price * cartItem.qty;
      lines.push({
        productId: product._id,
        name: product.name,
        brand: product.brand,
        unit: product.unit,
        price: product.price,
        qty: cartItem.qty,
        icon: product.icon,
        tone: product.tone,
        imageUrl: product.imageUrl || '',
        storeId: product.storeId || storeId,
        storeName: product.storeName || store.name,
        fulfillmentStatus: 'placed',
      });
    }

    const totals = calculateTotals(Math.round(subtotal * 100) / 100, { mode, couponCode });
    const storeIds = [...new Set(lines.map((item) => item.storeId))];
    const now = new Date();
    const created = await orderModel.createOrder({
      orderNumber: generateOrderNumber(),
      userId: new ObjectId(req.user._id),
      placedAt: now,
      mode,
      storeId,
      storeIds,
      ...(address ? { address } : {}),
      slot,
      paymentMethod,
      items: lines,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      handlingFee: totals.handlingFee,
      total: totals.total,
      ...(totals.couponCode ? { couponCode: totals.couponCode } : {}),
      status: 'placed',
      createdAt: now,
      updatedAt: now,
    }, { session });

    await getDB().collection('carts').updateOne(
      { _id: cart._id }, { $set: { items: [], updatedAt: now } }, { session });

    return { order: created, items: lines, orderStoreIds: storeIds };
  }));

  try {
    await notificationModel.createForNewOrder(order, orderStoreIds, items, [store]);
  } catch (error) {
    // Notification delivery must never fail an order that is already persisted.
    console.error('[notifications] Could not create new-order alerts:', error.message);
  }

  return res.status(201).json({
    success: true,
    message: 'Order placed. No real payment was taken.',
    order: serializeOrder(order),
  });
}

async function listOrders(req, res) {
  const { page, limit, skip } = pagination(req.query);
  const status = oneOf(req.query.status, 'status', ORDER_STATUSES);
  const wantsAll = req.query.all === 'true';
  const isAdmin = req.user.role === 'admin';

  if (wantsAll && !isAdmin) throw forbidden('Administrator access required');

  const { items, total } = await orderModel.listOrders({
    userId: wantsAll ? undefined : req.user._id,
    status,
    skip,
    limit,
  });

  return res.status(200).json({
    success: true,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 0,
    orders: items.map(serializeOrder),
  });
}

async function getOrder(req, res) {
  const order = await orderModel.findByIdOrNumber(req.params.idOrNumber);
  if (!order) throw notFound('Order not found');

  const isOwner = String(order.userId) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) throw forbidden('You do not have access to that order');

  return res.status(200).json({ success: true, order: serializeOrder(order) });
}

// Reads, checks ownership, validates the transition and restocks in one transaction.
async function changeStatus(req, status, { ownerOnly = false } = {}) {
  return withTransaction(async (session) => {
    const order = await orderModel.findByIdOrNumber(req.params.idOrNumber, { session });
    if (!order) throw notFound('Order not found');
    if (ownerOnly && req.user.role !== 'admin' && String(order.userId) !== String(req.user._id)) {
      throw forbidden('You do not have access to that order');
    }
    if (ownerOnly && order.status === status) {
      throw conflict(`This order is already ${status.replace(/_/g, ' ')}`);
    }
    return applyOrderStatus(order, status, session);
  });
}

async function updateOrderStatus(req, res) {
  const status = oneOf(req.body.status, 'status', ORDER_STATUSES, { required: true });
  const order = await changeStatus(req, status);
  return res.status(200).json({ success: true, order: serializeOrder(order) });
}

async function cancelOrder(req, res) {
  const order = await changeStatus(req, 'cancelled', { ownerOnly: true });
  return res.status(200).json({ success: true, order: serializeOrder(order) });
}

async function requestReturn(req, res) {
  const order = await changeStatus(req, 'return_requested', { ownerOnly: true });
  return res.status(200).json({ success: true, order: serializeOrder(order) });
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  ORDER_STATUSES,
  PAYMENT_METHODS,
};
