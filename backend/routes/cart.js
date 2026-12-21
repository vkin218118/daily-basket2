const express = require('express');
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(cartController.getCart));
router.post('/items', writeLimiter, asyncHandler(cartController.addItem));
router.patch('/items/:productId', writeLimiter, asyncHandler(cartController.updateItem));
router.delete('/items/:productId', writeLimiter, asyncHandler(cartController.removeItem));
router.delete('/', writeLimiter, asyncHandler(cartController.clearCart));

module.exports = router;
