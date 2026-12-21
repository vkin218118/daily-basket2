const { badRequest } = require('./errors');

/**
 * Mirrors the coupons shown in the existing frontend. Prices and discounts are
 * always recalculated here on the server; client totals are never trusted.
 */
const COUPONS = Object.freeze([
  { code: 'FRESH10', label: '10% off your basket', kind: 'percent', value: 10, minOrder: 399, maxDiscount: 100, active: true },
  { code: 'BASKET50', label: '₹50 off over ₹599', kind: 'flat', value: 50, minOrder: 599, active: true },
  { code: 'FREESHIP', label: 'Free delivery', kind: 'shipping', value: 0, minOrder: 0, active: true },
]);

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 39;
const HANDLING_FEE = 5;

function findCoupon(code) {
  if (!code) return null;
  return COUPONS.find((coupon) => coupon.code === String(code).trim().toUpperCase() && coupon.active) || null;
}

function calculateTotals(subtotal, { mode = 'delivery', couponCode } = {}) {
  const coupon = findCoupon(couponCode);

  if (couponCode && !coupon) {
    throw badRequest('That coupon code is not valid');
  }
  if (coupon && subtotal < coupon.minOrder) {
    throw badRequest(`Add ₹${coupon.minOrder - subtotal} more to use ${coupon.code}`);
  }

  let discount = 0;
  if (coupon?.kind === 'percent') {
    discount = Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount ?? Infinity);
  } else if (coupon?.kind === 'flat') {
    discount = coupon.value;
  }

  let deliveryFee = mode === 'delivery' ? (subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE) : 0;
  if (coupon?.kind === 'shipping') deliveryFee = 0;

  const handlingFee = subtotal > 0 ? HANDLING_FEE : 0;
  const total = Math.max(0, subtotal - discount) + deliveryFee + handlingFee;

  return {
    subtotal,
    discount,
    deliveryFee,
    handlingFee,
    total,
    couponCode: coupon?.code,
  };
}

module.exports = { COUPONS, findCoupon, calculateTotals, FREE_DELIVERY_THRESHOLD, DELIVERY_FEE, HANDLING_FEE };
