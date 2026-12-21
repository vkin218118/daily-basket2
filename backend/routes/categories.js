const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(categoryController.listCategories));
router.get('/:slug', asyncHandler(categoryController.getCategory));

router.post('/', writeLimiter, authenticate, requireAdmin, asyncHandler(categoryController.createCategory));
router.patch('/:slug', writeLimiter, authenticate, requireAdmin, asyncHandler(categoryController.updateCategory));
router.delete('/:slug', writeLimiter, authenticate, requireAdmin, asyncHandler(categoryController.deleteCategory));

module.exports = router;
