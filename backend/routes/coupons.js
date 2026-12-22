const express = require('express');
const couponController = require('../controllers/couponController');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(couponController.listCoupons));
router.post('/validate', writeLimiter, asyncHandler(couponController.validateCoupon));

module.exports = router;
