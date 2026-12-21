const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/shops', asyncHandler(adminController.listShops));
router.patch('/shops/:storeId/status', writeLimiter, asyncHandler(adminController.updateShopStatus));

module.exports = router;
