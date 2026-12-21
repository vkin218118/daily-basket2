const express = require('express');
const healthController = require('../controllers/healthController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/health', asyncHandler(healthController.health));
router.use('/auth', require('./auth'));
router.use('/users', require('./users'));
router.use('/products', require('./products'));
router.use('/categories', require('./categories'));
router.use('/departments', require('./departments'));
router.use('/cart', require('./cart'));
router.use('/orders', require('./orders'));
router.use('/stores', require('./stores'));
router.use('/coupons', require('./coupons'));
router.use('/seller', require('./seller'));
router.use('/admin', require('./admin'));

module.exports = router;
