const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/security');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.get('/me', asyncHandler(userController.getProfile));
router.patch('/me', writeLimiter, asyncHandler(userController.updateProfile));

router.get('/me/addresses', asyncHandler(userController.listAddresses));
router.post('/me/addresses', writeLimiter, asyncHandler(userController.addAddress));
router.patch('/me/addresses/:addressId', writeLimiter, asyncHandler(userController.updateAddress));
router.delete('/me/addresses/:addressId', writeLimiter, asyncHandler(userController.deleteAddress));

module.exports = router;
