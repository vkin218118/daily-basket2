const { COUPONS, findCoupon, calculateTotals } = require('../utils/pricing');
const { badRequest } = require('../utils/errors');
const { string, money } = require('../utils/validate');

async function listCoupons(req, res) {
  return res.status(200).json({
    success: true,
    coupons: COUPONS.filter((coupon) => coupon.active),
  });
}

async function validateCoupon(req, res) {
  const code = string(req.body.code, 'code', { max: 40, required: true });
  const subtotal = money(req.body.subtotal, 'subtotal', { required: true, min: 0 });

  const coupon = findCoupon(code);
  if (!coupon) throw badRequest('That coupon code is not valid');

  const totals = calculateTotals(subtotal, { couponCode: code });
  return res.status(200).json({
    success: true,
    coupon,
    discount: totals.discount,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
  });
}

module.exports = { listCoupons, validateCoupon };
