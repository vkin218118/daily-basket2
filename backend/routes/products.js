const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(productController.listProducts));
router.get('/:idOrSlug', asyncHandler(productController.getProduct));

router.post('/', writeLimiter, authenticate, requireAdmin, asyncHandler(productController.createProduct));
router.patch('/:idOrSlug', writeLimiter, authenticate, requireAdmin, asyncHandler(productController.updateProduct));
router.delete('/:idOrSlug', writeLimiter, authenticate, requireAdmin, asyncHandler(productController.deleteProduct));

module.exports = router;
