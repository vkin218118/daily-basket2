const cartModel = require('../models/cart');
const productModel = require('../models/product');
const { serializeProduct } = require('../utils/serializers');
const { badRequest, notFound } = require('../utils/errors');
const { integer, string } = require('../utils/validate');

const round = (value) => Math.round(value * 100) / 100;

async function buildCartPayload(userId) {
  const cart = await cartModel.getOrCreateCart(userId);
  const ids = cart.items.map((item) => String(item.productId));
  const products = await productModel.findManyByIds(ids);
  const productsById = new Map(products.map((product) => [String(product._id), product]));

  const items = cart.items.flatMap((item) => {
    const product = productsById.get(String(item.productId));
    if (!product) return [];
    return [{
      productId: String(product._id),
      qty: item.qty,
      product: serializeProduct(product),
      lineTotal: round(product.price * item.qty),
    }];
  });

  const subtotal = round(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  return {
    items,
    itemCount,
    subtotal,
    updatedAt: cart.updatedAt,
    totals: {
      subtotal,
      discount: 0,
      deliveryFee: 0,
      handlingFee: 0,
      total: subtotal,
      itemCount,
    },
  };
}

async function getCart(req, res) {
  const cart = await buildCartPayload(req.user._id);
  return res.status(200).json({ success: true, cart });
}

function readProductId(value) {
  const id = string(value, 'productId', { required: true, max: 60 });
  return id;
}

async function addItem(req, res) {
  const productId = readProductId(req.body.productId);
  const qty = integer(req.body.qty ?? 1, 'qty', { min: 1, max: 99, required: true });

  const product = await productModel.findByIdOrSlug(productId);
  if (!product) throw notFound('Product not found');
  if (product.active === false || product.archived === true) throw badRequest('That item is no longer available');
  if (product.stock <= 0) throw badRequest('That item is out of stock');

  const cart = await cartModel.getOrCreateCart(req.user._id);
  const existing = cart.items.find((item) => String(item.productId) === String(product._id));
  const nextQty = (existing?.qty || 0) + qty;

  if (nextQty > product.stock) {
    throw badRequest(`Only ${product.stock} left in stock`);
  }

  const items = existing
    ? cart.items.map((item) =>
        String(item.productId) === String(product._id) ? { ...item, qty: nextQty } : item)
    : [...cart.items, { productId: product._id, qty }];

  await cartModel.saveCart(req.user._id, items);
  const payload = await buildCartPayload(req.user._id);
  return res.status(200).json({ success: true, cart: payload });
}

async function updateItem(req, res) {
  const qty = integer(req.body.qty, 'qty', { min: 0, max: 99, required: true });
  const cart = await cartModel.getOrCreateCart(req.user._id);
  const existing = cart.items.find((item) => String(item.productId) === req.params.productId);
  if (!existing) throw notFound('That item is not in your cart');

  if (qty === 0) {
    const items = cart.items.filter((item) => String(item.productId) !== req.params.productId);
    await cartModel.saveCart(req.user._id, items);
    const payload = await buildCartPayload(req.user._id);
    return res.status(200).json({ success: true, cart: payload });
  }

  const product = await productModel.findByIdOrSlug(req.params.productId);
  if (!product) throw notFound('Product not found');
  if (product.active === false || product.archived === true) throw badRequest('That item is no longer available');
  if (qty > product.stock) throw badRequest(`Only ${product.stock} left in stock`);

  const items = cart.items.map((item) =>
    String(item.productId) === req.params.productId ? { ...item, qty } : item);

  await cartModel.saveCart(req.user._id, items);
  const payload = await buildCartPayload(req.user._id);
  return res.status(200).json({ success: true, cart: payload });
}

async function removeItem(req, res) {
  const cart = await cartModel.getOrCreateCart(req.user._id);
  const exists = cart.items.some((item) => String(item.productId) === req.params.productId);
  if (!exists) throw notFound('That item is not in your cart');

  const items = cart.items.filter((item) => String(item.productId) !== req.params.productId);
  await cartModel.saveCart(req.user._id, items);
  const payload = await buildCartPayload(req.user._id);
  return res.status(200).json({ success: true, cart: payload });
}

async function clearCart(req, res) {
  await cartModel.clearCart(req.user._id);
  const payload = await buildCartPayload(req.user._id);
  return res.status(200).json({ success: true, cart: payload });
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
