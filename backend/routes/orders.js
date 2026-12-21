const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.post('/', writeLimiter, asyncHandler(orderController.createOrder));
router.get('/', asyncHandler(orderController.listOrders));
router.get('/:idOrNumber', asyncHandler(orderController.getOrder));
router.post('/:idOrNumber/cancel', writeLimiter, asyncHandler(orderController.cancelOrder));
router.post('/:idOrNumber/return', writeLimiter, asyncHandler(orderController.requestReturn));
router.patch('/:idOrNumber/status', writeLimiter, requireAdmin, asyncHandler(orderController.updateOrderStatus));

module.exports = router;
