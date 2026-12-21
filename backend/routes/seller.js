const express = require('express');
const config = require('../config/env');
const sellerController = require('../controllers/sellerController');
const sellerProductController = require('../controllers/sellerProductController');
const sellerOrderController = require('../controllers/sellerOrderController');
const sellerUploadController = require('../controllers/sellerUploadController');
const sellerNotificationController = require('../controllers/sellerNotificationController');
const { authenticate, requireSellerRole } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/apply', writeLimiter, authenticate, asyncHandler(sellerController.apply));
router.get('/me', authenticate, asyncHandler(sellerController.me));

router.use(authenticate, requireSellerRole);

router.post(
  '/uploads',
  writeLimiter,
  express.raw({ type: () => true, limit: config.maxUploadBytes }),
  asyncHandler(sellerUploadController.uploadImage),
);

router.get('/dashboard', asyncHandler(sellerController.dashboard));
router.get('/finance', asyncHandler(sellerController.finance));

router.get('/expenses', asyncHandler(sellerController.listExpenses));
router.post('/expenses', writeLimiter, asyncHandler(sellerController.createExpense));
router.delete('/expenses/:expenseId', writeLimiter, asyncHandler(sellerController.deleteExpense));

router.get('/products', asyncHandler(sellerProductController.listProducts));
router.post('/products', writeLimiter, asyncHandler(sellerProductController.createProduct));
router.get('/products/:idOrSlug', asyncHandler(sellerProductController.getProduct));
router.patch('/products/:idOrSlug', writeLimiter, asyncHandler(sellerProductController.updateProduct));
router.delete('/products/:idOrSlug', writeLimiter, asyncHandler(sellerProductController.archiveProduct));

router.get('/orders', asyncHandler(sellerOrderController.listOrders));
router.get('/orders/:idOrNumber', asyncHandler(sellerOrderController.getOrder));
router.patch('/orders/:idOrNumber/status', writeLimiter, asyncHandler(sellerOrderController.updateStatus));

router.patch('/shops/:storeId', writeLimiter, asyncHandler(sellerController.updateShop));

router.get('/notifications', asyncHandler(sellerNotificationController.list));
router.get('/notifications/unread-count', asyncHandler(sellerNotificationController.unreadCount));
router.patch('/notifications/:notificationId/read', writeLimiter, asyncHandler(sellerNotificationController.markRead));
router.post('/notifications/read-all', writeLimiter, asyncHandler(sellerNotificationController.markAllRead));
router.get('/notification-preferences', asyncHandler(sellerNotificationController.getPreferences));
router.patch('/notification-preferences', writeLimiter, asyncHandler(sellerNotificationController.updatePreferences));

module.exports = router;
